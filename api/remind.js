// Bloom English: daily study reminder sent as a phone notification (Web Push).
// - Storage: Upstash Redis (same as api/sync.js).
// - Timing: Upstash QStash delivers one delayed call per reminder per day to this function
//   (adding "Upstash QStash" to the Vercel project sets QSTASH_TOKEN).
// - Push: standard Web Push with VAPID and no payload; the service worker shows the text.
//   The VAPID key pair is created on first use and kept in Redis, so nothing else needs setting up.
import { createHash, createPrivateKey, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { hasRedis, redis, json, sameOrigin, tooMany } from "./_store.js";

const qstashToken = () => (process.env.QSTASH_TOKEN || "").trim();
const qstashUrl = () => ((process.env.QSTASH_URL || "").trim() || "https://qstash.upstash.io").replace(/\/+$/, "");
const configured = () => hasRedis() && !!qstashToken();

const PUSH_HOSTS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)push\.apple\.com$/];
const b64u = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const idFor = (endpoint) => createHash("sha256").update("bloom-remind|" + endpoint).digest("hex").slice(0, 32);
const KEEP = 120 * 86400;

async function vapid() {
  const got = await redis("GET", "bloom:vapid");
  if (got) return JSON.parse(got);
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const jwk = publicKey.export({ format: "jwk" });
  const pub = b64u(Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, "base64url"), Buffer.from(jwk.y, "base64url")]));
  const v = { pub, priv: privateKey.export({ format: "jwk" }) };
  await redis("SET", "bloom:vapid", JSON.stringify(v), "NX");
  return JSON.parse(await redis("GET", "bloom:vapid"));
}

async function sendPush(sub, site) {
  const v = await vapid();
  const aud = new URL(sub.endpoint).origin;
  const head = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const claims = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: site }));
  const key = createPrivateKey({ key: v.priv, format: "jwk" });
  const sig = sign("sha256", Buffer.from(head + "." + claims), { key, dsaEncoding: "ieee-p1363" });
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { authorization: `vapid t=${head}.${claims}.${b64u(sig)}, k=${v.pub}`, ttl: "7200", urgency: "normal", "content-length": "0" },
  });
  return r.status;
}

// Offset of a time zone at a moment, in minutes (e.g. +420 for Asia/Ho_Chi_Minh).
function tzOffset(tz, ms) {
  const s = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" }).formatToParts(new Date(ms)).find((p) => p.type === "timeZoneName").value;
  const m = s.match(/GMT([+-])(\d{2}):?(\d{2})?/);
  return m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0)) : 0;
}
function localDate(tz, ms) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
}
function nextAt(time, tz) {
  const [H, M] = time.split(":").map(Number);
  const now = Date.now();
  for (let add = 0; add < 3; add++) {
    const [y, mo, d] = localDate(tz, now + add * 86400000).split("-").map(Number);
    const guess = Date.UTC(y, mo - 1, d, H, M);
    const at = guess - tzOffset(tz, guess) * 60000;
    if (at > now + 60000) return at;
  }
  return now + 86400000;
}

async function schedule(id, rec, site) {
  const at = nextAt(rec.time, rec.tz);
  const r = await fetch(`${qstashUrl()}/v2/publish/${site}/api/remind`, {
    method: "POST",
    headers: { authorization: "Bearer " + qstashToken(), "upstash-not-before": String(Math.floor(at / 1000)), "upstash-retries": "2", "content-type": "application/json" },
    body: JSON.stringify({ fire: id, v: rec.v, t: rec.tok }),
  });
  if (!r.ok) throw new Error("qstash " + r.status);
  return at;
}

const validTz = (tz) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch (e) {
    return false;
  }
};
function validSub(sub) {
  if (!sub || typeof sub.endpoint !== "string" || sub.endpoint.length > 1000) return false;
  try {
    const u = new URL(sub.endpoint);
    return u.protocol === "https:" && PUSH_HOSTS.some((re) => re.test(u.hostname));
  } catch (e) {
    return false;
  }
}

async function handler(req) {
  const url = new URL(req.url);
  const site = "https://" + (req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host);

  if (req.method === "GET") {
    if (!configured()) return json(200, { configured: false, store: hasRedis() });
    try {
      return json(200, { configured: true, key: (await vapid()).pub });
    } catch (e) {
      return json(200, { configured: false, store: true, error: "store_failed" });
    }
  }
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!configured()) return json(503, { error: "not_configured" });

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return json(400, { error: "bad_request" });
  }

  // Daily call from QStash.
  const fire = typeof body.fire === "string" ? body.fire : "";
  if (fire) {
    const raw = /^[a-f0-9]{32}$/.test(fire) ? await redis("GET", "rem:" + fire) : null;
    if (!raw) return json(200, { ok: false, gone: true });
    const rec = JSON.parse(raw);
    if (rec.tok !== body.t || rec.v !== body.v || !rec.on) return json(200, { ok: false, stale: true });
    const today = localDate(rec.tz, Date.now());
    let status = 0;
    if (rec.sent !== today && !(rec.skip && rec.studied === today)) {
      status = await sendPush(rec.sub, site).catch(() => 0);
      if (status === 404 || status === 410) {
        await redis("DEL", "rem:" + fire);
        return json(200, { ok: false, expired: true });
      }
      rec.sent = today;
    }
    // A repeated delivery must not start a second daily chain.
    if (!rec.nextAt || rec.nextAt <= Date.now() + 120000) rec.nextAt = await schedule(fire, rec, site);
    await redis("SET", "rem:" + fire, JSON.stringify(rec), "EX", KEEP);
    return json(200, { ok: true, status });
  }

  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  if (tooMany(req, 20, 200)) return json(429, { error: "rate_limited" });
  const endpoint = body.sub ? body.sub.endpoint : body.endpoint;
  if (typeof endpoint !== "string" || !endpoint) return json(400, { error: "bad_request" });
  const id = idFor(endpoint);
  const old = await redis("GET", "rem:" + id).then((r) => (r ? JSON.parse(r) : null));

  try {
    if (body.op === "set") {
      if (!validSub(body.sub) || !body.sub.keys) return json(400, { error: "bad_subscription" });
      const time = String(body.time || "");
      const tz = String(body.tz || "Asia/Ho_Chi_Minh");
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !validTz(tz)) return json(400, { error: "bad_time" });
      const rec = { sub: { endpoint: body.sub.endpoint, keys: body.sub.keys }, time, tz, on: true, skip: body.skip !== false, v: (old ? old.v : 0) + 1, tok: b64u(randomBytes(12)), studied: old ? old.studied : "", sent: old ? old.sent : "" };
      const at = await schedule(id, rec, site);
      rec.nextAt = at;
      await redis("SET", "rem:" + id, JSON.stringify(rec), "EX", KEEP);
      return json(200, { ok: true, next: at });
    }
    if (body.op === "off") {
      await redis("DEL", "rem:" + id);
      return json(200, { ok: true });
    }
    if (!old) return json(404, { error: "not_found" });
    if (body.op === "studied") {
      const d = String(body.date || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return json(400, { error: "bad_request" });
      old.studied = d;
      await redis("SET", "rem:" + id, JSON.stringify(old), "EX", KEEP);
      return json(200, { ok: true });
    }
    if (body.op === "test") {
      const status = await sendPush(old.sub, site);
      return json(200, { ok: status >= 200 && status < 300, status });
    }
  } catch (e) {
    return json(502, { error: "failed" });
  }
  return json(400, { error: "bad_request" });
}

export const GET = handler;
export const POST = handler;
