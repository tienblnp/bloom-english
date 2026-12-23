// Bloom English: daily study reminder sent as a phone notification (Web Push).
// - Storage: Upstash Redis (same as api/sync.js).
// - Timing: Upstash QStash delivers one delayed call per reminder per day to this function
//   (adding "Upstash QStash" to the Vercel project sets QSTASH_TOKEN).
// - Push: standard Web Push with VAPID and no payload; the service worker shows the text.
//   The VAPID key pair is created on first use and kept in the store, so nothing else needs setting up.
// Without Upstash, the private Vercel Blob store used by api/sync.js plus the hourly cron jobs in vercel.json do
// the same work (see "Hourly mode"): the notification then arrives some time within the chosen hour.
import { createHash, createPrivateKey, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { hasRedis, redis, json, sameOrigin, tooMany } from "./_store.js";
import { get as blobGet, put as blobPut, BlobPreconditionFailedError } from "@vercel/blob";

const qstashToken = () => (process.env.QSTASH_TOKEN || "").trim();
const qstashUrl = () => ((process.env.QSTASH_URL || "").trim() || "https://qstash.upstash.io").replace(/\/+$/, "");
const configured = () => hasRedis() && !!qstashToken();
const hourly = () => !configured() && !!((process.env.BLOB_STORE_ID || "").trim() || (process.env.BLOB_READ_WRITE_TOKEN || "").trim());

const PUSH_HOSTS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)push\.apple\.com$/];
const b64u = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const idFor = (endpoint) => createHash("sha256").update("bloom-remind|" + endpoint).digest("hex").slice(0, 32);
const KEEP = 120 * 86400;

function newKeys() {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const jwk = publicKey.export({ format: "jwk" });
  const pub = b64u(Buffer.concat([Buffer.from([4]), Buffer.from(jwk.x, "base64url"), Buffer.from(jwk.y, "base64url")]));
  return { pub, priv: privateKey.export({ format: "jwk" }) };
}
async function vapid() {
  const got = await redis("GET", "bloom:vapid");
  if (got) return JSON.parse(got);
  const v = newKeys();
  await redis("SET", "bloom:vapid", JSON.stringify(v), "NX");
  return JSON.parse(await redis("GET", "bloom:vapid"));
}

async function sendPush(sub, site, keys) {
  const v = keys || (await vapid());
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

/* ---------- Hourly mode: one private blob holds the key pair and every reminder ---------- */
const FILE = "remind/all.json", MAX_SUBS = 300;
async function readAll() {
  const r = await blobGet(FILE, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return { all: { subs: {} }, etag: null };
  return { all: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag };
}
// Read, change, write; if another request wrote in between, start again. fn returns false to skip the write.
async function change(fn) {
  for (let i = 0; i < 4; i++) {
    const { all, etag } = await readAll();
    const out = await fn(all);
    if (out === false) return all;
    const opts = { access: "private", addRandomSuffix: false, allowOverwrite: !!etag, contentType: "application/json", cacheControlMaxAge: 60 };
    if (etag) opts.ifMatch = etag;
    try {
      await blobPut(FILE, JSON.stringify(all), opts);
      return all;
    } catch (e) {
      if (etag && !(e instanceof BlobPreconditionFailedError)) throw e;
      if (i === 3) throw e;
    }
  }
}
async function hourlyKeys() {
  const { all } = await readAll();
  if (all.vapid) return all.vapid;
  return (await change((a) => (a.vapid ? false : ((a.vapid = newKeys()), true)))).vapid;
}
const localMinutes = (tz, ms) => (((Math.floor(ms / 60000) + tzOffset(tz, ms)) % 1440) + 1440) % 1440;
// Due from the start of the chosen hour, for three hours (in case one run is missed), once a day.
export function isDue(rec, ms) {
  if (rec.sent === localDate(rec.tz, ms)) return false;
  const late = localMinutes(rec.tz, ms) - Number(rec.time.slice(0, 2)) * 60;
  return late >= 0 && late < 180;
}
async function runHour(site) {
  const now = Date.now();
  const { all } = await readAll();
  const done = {}, gone = [];
  let sent = 0;
  for (const [id, rec] of Object.entries(all.subs || {})) {
    if (!isDue(rec, now)) continue;
    const today = localDate(rec.tz, now);
    if (!(rec.skip && rec.studied === today)) {
      const status = await sendPush(rec.sub, site, all.vapid).catch(() => 0);
      if (status === 404 || status === 410) { gone.push(id); continue; }
      if (status < 200 || status >= 300) continue; // try again at the next run
      sent++;
    }
    done[id] = today;
  }
  if (gone.length || Object.keys(done).length)
    await change((a) => {
      gone.forEach((id) => delete a.subs[id]);
      for (const id in done) if (a.subs[id]) a.subs[id].sent = done[id];
    });
  return sent;
}
async function hourlyOp(body, id, site) {
  if (body.op === "set") {
    if (!validSub(body.sub)) return json(400, { error: "bad_subscription" });
    const time = String(body.time || ""), tz = String(body.tz || "Asia/Ho_Chi_Minh");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || !validTz(tz)) return json(400, { error: "bad_time" });
    let full = false;
    await change((a) => {
      a.subs = a.subs || {};
      if (!a.vapid) a.vapid = newKeys();
      const old = a.subs[id];
      if (!old && Object.keys(a.subs).length >= MAX_SUBS) { full = true; return false; }
      // Set after today's hour has started: begin tomorrow.
      const late = localMinutes(tz, Date.now()) >= Number(time.slice(0, 2)) * 60;
      a.subs[id] = { sub: { endpoint: body.sub.endpoint }, time, tz, skip: body.skip !== false, studied: old ? old.studied : "", sent: late ? localDate(tz, Date.now()) : "" };
    });
    return full ? json(503, { error: "full" }) : json(200, { ok: true });
  }
  if (body.op === "off") {
    await change((a) => (a.subs && a.subs[id] ? (delete a.subs[id], true) : false));
    return json(200, { ok: true });
  }
  if (body.op === "studied") {
    const d = String(body.date || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return json(400, { error: "bad_request" });
    const a = await change((x) => { const r = x.subs && x.subs[id]; if (!r || r.studied === d) return false; r.studied = d; });
    return a.subs && a.subs[id] ? json(200, { ok: true }) : json(404, { error: "not_found" });
  }
  if (body.op === "test") {
    const { all } = await readAll();
    if (!all.subs || !all.subs[id]) return json(404, { error: "not_found" });
    const status = await sendPush(all.subs[id].sub, site, all.vapid);
    return json(200, { ok: status >= 200 && status < 300, status });
  }
  return json(400, { error: "bad_request" });
}

async function handler(req) {
  const url = new URL(req.url);
  const site = "https://" + (req.headers.get("x-forwarded-host") || req.headers.get("host") || url.host);

  if (req.method === "GET" && hourly()) {
    try {
      // Called by the cron jobs. Harmless if someone else opens it: a reminder goes out only when due, once a day.
      if (url.searchParams.has("cron")) return json(200, { ok: true, sent: await runHour(site) });
      return json(200, { configured: true, hourly: true, key: (await hourlyKeys()).pub });
    } catch (e) {
      console.error("remind", e && e.message);
      return json(200, { configured: false, store: true, error: "store_failed" });
    }
  }
  if (req.method === "GET") {
    if (!configured()) return json(200, { configured: false, store: hasRedis() });
    try {
      return json(200, { configured: true, key: (await vapid()).pub });
    } catch (e) {
      return json(200, { configured: false, store: true, error: "store_failed" });
    }
  }
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!configured() && !hourly()) return json(503, { error: "not_configured" });

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return json(400, { error: "bad_request" });
  }

  // Daily call from QStash.
  const fire = typeof body.fire === "string" ? body.fire : "";
  if (fire && !hourly()) {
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
  if (hourly()) {
    try {
      return await hourlyOp(body, id, site);
    } catch (e) {
      console.error("remind", e && e.message);
      return json(502, { error: "failed" });
    }
  }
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
