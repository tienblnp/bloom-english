// Bloom English: small helpers shared by api/sync.js and api/remind.js.
// Files starting with "_" are not turned into routes by Vercel.
// Storage is Upstash Redis over its REST API (no extra packages). Adding "Upstash for Redis"
// to the Vercel project sets KV_REST_API_URL and KV_REST_API_TOKEN automatically.

const env = (...names) => {
  for (const n of names) {
    const v = (process.env[n] || "").trim();
    if (v) return v;
  }
  return "";
};

export const redisUrl = () => env("KV_REST_API_URL", "UPSTASH_REDIS_REST_URL").replace(/\/+$/, "");
const redisToken = () => env("KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN");
export const hasRedis = () => !!(redisUrl() && redisToken());

export async function redis(...cmd) {
  const r = await fetch(redisUrl(), {
    method: "POST",
    headers: { authorization: "Bearer " + redisToken(), "content-type": "application/json" },
    body: JSON.stringify(cmd.map((x) => (typeof x === "number" ? String(x) : x))),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error("redis: " + (j.error || r.status));
  return j.result;
}

export const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

// Only answer pages served from this same site.
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch (e) {
    return false;
  }
}

// Light, best-effort limit per visitor while an instance stays warm.
const hits = new Map();
export function tooMany(req, perMinute, perHour) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.filter((t) => now - t < 60000).length > perMinute || list.length > perHour;
}

export async function sha256hex(s) {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(s).digest("hex");
}
