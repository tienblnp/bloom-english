// Bloom English: streaming client for an OpenAI-compatible gateway.
// Vercel environment variables:
//   AI_API_KEY   the gateway key (never sent to the browser, never written in this repo)
//   AI_BASE_URL  the gateway address ending in /v1
//   AI_MODEL     optional exact model id. Without it, the newest-listed model with "luna" in its name is used.
const env = (n) => (process.env[n] || "").trim();
const base = () => env("AI_BASE_URL").replace(/\/+$/, "").replace(/\/models$/, "");
export const hasGateway = () => !!(env("AI_API_KEY") && /^https:\/\//.test(base()));

const fail = (status, code) => Object.assign(new Error(code || "gateway " + status), { status, code });
const headers = () => ({ authorization: "Bearer " + env("AI_API_KEY"), "content-type": "application/json" });

let found = "";
async function model() {
  if (env("AI_MODEL")) return env("AI_MODEL");
  if (found) return found;
  const r = await fetch(base() + "/models", { headers: headers(), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw fail(r.status);
  const j = await r.json();
  const ids = (j.data || j.models || []).map((m) => (typeof m === "string" ? m : m.id || m.name || ""));
  found = ids.find((id) => /luna/i.test(id)) || "";
  if (!found) throw fail(0, "no_model");
  return found;
}

// Gateways differ in which API they offer, so try the usual shapes in order and remember the one that works.
const chatUser = (p, i) => (i ? [{ type: "text", text: p }, { type: "image_url", image_url: { url: i } }] : p);
const SHAPES = [
  ["/chat/completions", (m, s, p, i) => ({ model: m, stream: true, max_completion_tokens: 8000, messages: [{ role: "system", content: s }, { role: "user", content: chatUser(p, i) }] })],
  ["/responses", (m, s, p, i) => ({ model: m, stream: true, store: false, instructions: s, input: [{ role: "user", content: [...(i ? [{ type: "input_image", image_url: i }] : []), { type: "input_text", text: p }] }] })],
  ["/chat/completions", (m, s, p, i) => ({ model: m, stream: true, messages: [{ role: "system", content: s }, { role: "user", content: chatUser(p, i) }] })],
];
let shape = -1;

async function open(system, prompt, signal, image) {
  const m = await model();
  const all = SHAPES.map((_, i) => i);
  const order = shape >= 0 ? [shape, ...all.filter((i) => i !== shape)] : all;
  let last = 0;
  for (const i of order) {
    const [path, body] = SHAPES[i];
    const r = await fetch(base() + path, { method: "POST", headers: headers(), body: JSON.stringify(body(m, system, prompt, image)), signal });
    if (r.ok) { shape = i; return r; }
    last = r.status;
    // The log shows the reason to the site owner only; it holds no learner text.
    console.error("gateway", path, r.status, (await r.text().catch(() => "")).slice(0, 300));
    if (![400, 404, 405, 422, 501].includes(r.status)) break;
  }
  // A picture that every shape rejects usually means the model reads text only; keep the shape that works for text.
  if (image && [400, 404, 415, 422].includes(last)) throw fail(0, "no_vision");
  shape = -1;
  throw fail(last);
}

const whole = (j) =>
  j.output_text ||
  (j.output || []).flatMap((o) => o.content || []).map((c) => c.text || "").join("") ||
  (((j.choices || [])[0] || {}).message || {}).content || "";

// Yields pieces of text. Throws with .status or .code when the gateway fails.
export async function* streamText(system, prompt, image) {
  const r = await open(system, prompt, AbortSignal.timeout(120000), image);
  if (/application\/json/i.test(r.headers.get("content-type") || "")) {
    const t = whole(await r.json());
    if (!t) throw fail(0, "failed");
    yield t;
    return;
  }
  const dec = new TextDecoder();
  let buf = "", any = false;
  const read = (line) => {
    if (!line.startsWith("data:")) return "";
    const d = line.slice(5).trim();
    if (!d || d === "[DONE]") return "";
    let j;
    try { j = JSON.parse(d); } catch (e) { return ""; }
    if (j.error || j.type === "error" || j.type === "response.failed") throw fail(0, "failed");
    if (j.type === "response.output_text.delta") return j.delta || "";
    if (j.type === "response.refusal.delta") throw fail(0, "refused");
    const c = (j.choices || [])[0];
    if (!c) return "";
    if (c.finish_reason === "content_filter") throw fail(0, "refused");
    return (c.delta && c.delta.content) || "";
  };
  for await (const chunk of r.body) {
    buf += dec.decode(chunk, { stream: true });
    const lines = buf.split(/\r?\n/);
    buf = lines.pop();
    for (const l of lines) { const t = read(l); if (t) { any = true; yield t; } }
  }
  const t = read(buf);
  if (t) { any = true; yield t; }
  if (!any) throw fail(0, "failed");
}
