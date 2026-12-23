// Bloom English: progress sync between devices.
// A device creates a sync code (it works like an account: no email or password). Any device that
// enters the same code shares one copy of the progress. The server only stores an opaque blob
// under sha256(code), with a revision number so two devices never overwrite each other blindly.
import { hasRedis, redis, json, sameOrigin, tooMany, sha256hex } from "./_store.js";
import { get as blobGet, put as blobPut, BlobPreconditionFailedError } from "@vercel/blob";

// Two ways to store, whichever the Vercel project has: Upstash Redis, or a private Vercel Blob store
// (Storage -> Create -> Blob -> Private, connected to this project; Vercel sets BLOB_STORE_ID and OIDC).
const hasBlob = () => !!((process.env.BLOB_STORE_ID || "").trim() || (process.env.BLOB_READ_WRITE_TOKEN || "").trim());
const backend = () => (hasRedis() ? "redis" : hasBlob() ? "blob" : "");

async function blobRead(path) {
  const r = await blobGet(path, { access: "private", useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return { rec: null, etag: null };
  const text = await new Response(r.stream).text();
  try {
    return { rec: JSON.parse(text), etag: r.blob.etag };
  } catch (e) {
    return { rec: null, etag: r.blob.etag };
  }
}
async function blobWrite(path, rec, etag) {
  const opts = { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 60 };
  if (etag) opts.ifMatch = etag;
  return blobPut(path, JSON.stringify(rec), opts);
}

const CODE = /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/;
const MAX = 3 * 1024 * 1024; // characters of stored data
const KEEP_DAYS = 400; // data is removed after 400 days without any sync

// Compare-and-set: only write when the stored revision is the one the device last saw.
const CAS = `local cur=tonumber(redis.call('HGET',KEYS[1],'rev') or '0')
if cur~=tonumber(ARGV[1]) then return {0,cur} end
redis.call('HSET',KEYS[1],'rev',cur+1,'data',ARGV[2],'at',ARGV[3])
redis.call('EXPIRE',KEYS[1],tonumber(ARGV[4]))
return {1,cur+1}`;

async function handler(req) {
  const store = backend();
  const configured = !!store;
  if (req.method === "GET") return json(200, { configured });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!configured) return json(503, { error: "not_configured" });
  if (!sameOrigin(req)) return json(403, { error: "forbidden" });
  if (tooMany(req, 40, 600)) return json(429, { error: "rate_limited" });

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return json(400, { error: "bad_request" });
  }
  const code = String(body.code || "").toUpperCase();
  if (!CODE.test(code)) return json(400, { error: "bad_code" });
  const key = "bsync:" + (await sha256hex("bloom-english|" + code));

  if (store === "blob") {
    const path = "sync/" + key.slice(6) + ".json";
    try {
      if (body.op === "get" || body.op === "rev") {
        const { rec } = await blobRead(path);
        if (body.op === "rev") return json(200, { rev: rec ? rec.rev : 0 });
        return json(200, { rev: rec ? rec.rev : 0, data: rec ? rec.data : null, at: rec ? rec.at : 0 });
      }
      if (body.op === "put") {
        const data = typeof body.data === "string" ? body.data : "";
        if (!data) return json(400, { error: "bad_request" });
        if (data.length > MAX) return json(413, { error: "too_big" });
        const ifRev = Number.isInteger(body.ifRev) && body.ifRev >= 0 ? body.ifRev : 0;
        const { rec, etag } = await blobRead(path);
        const cur = rec ? rec.rev : 0;
        if (cur !== ifRev) return json(409, { error: "conflict", rev: cur });
        try {
          await blobWrite(path, { rev: cur + 1, data, at: Date.now() }, etag);
        } catch (e) {
          if (e instanceof BlobPreconditionFailedError) return json(409, { error: "conflict", rev: cur });
          throw e;
        }
        return json(200, { rev: cur + 1 });
      }
    } catch (e) {
      return json(502, { error: "store_failed" });
    }
    return json(400, { error: "bad_request" });
  }

  try {
    if (body.op === "get") {
      const [rev, data, at] = (await redis("HMGET", key, "rev", "data", "at")) || [];
      if (data) await redis("EXPIRE", key, KEEP_DAYS * 86400);
      return json(200, { rev: Number(rev || 0), data: data || null, at: Number(at || 0) });
    }
    if (body.op === "rev") {
      const rev = await redis("HGET", key, "rev");
      return json(200, { rev: Number(rev || 0) });
    }
    if (body.op === "put") {
      const data = typeof body.data === "string" ? body.data : "";
      if (!data) return json(400, { error: "bad_request" });
      if (data.length > MAX) return json(413, { error: "too_big" });
      const ifRev = Number.isInteger(body.ifRev) && body.ifRev >= 0 ? body.ifRev : 0;
      const [ok, rev] = await redis("EVAL", CAS, 1, key, ifRev, data, Date.now(), KEEP_DAYS * 86400);
      if (!ok) return json(409, { error: "conflict", rev: Number(rev) });
      return json(200, { rev: Number(rev) });
    }
  } catch (e) {
    return json(502, { error: "store_failed" });
  }
  return json(400, { error: "bad_request" });
}

export const GET = handler;
export const POST = handler;
