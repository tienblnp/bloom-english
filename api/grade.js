// Bloom English: AI feedback for Writing and Speaking.
// Runs as a Vercel function (Node.js runtime). Keys are read from environment variables set in the
// Vercel project settings and are never sent to the browser:
//   AI_API_KEY + AI_BASE_URL  an OpenAI-compatible gateway, model Luna (see _llm.js); used first
//   ANTHROPIC_API_KEY         the Claude API, used when the gateway is not set
import Anthropic from "@anthropic-ai/sdk";
import { hasGateway, streamText } from "./_llm.js";
import { createHash, timingSafeEqual } from "node:crypto";

const MODEL = "claude-opus-5-5";
const MAX_PROMPT_CHARS = 12000;
const SYSTEM =
  "You are the feedback engine of Bloom English, a website where Vietnamese learners practise English from B2 to C1. " +
  "You only give feedback on English writing and speaking practice: levels, strengths, errors, corrections and better vocabulary. " +
  "If the request is not about assessing an English learner's text, reply in one short sentence that you can only give feedback on English practice. " +
  "Write plain text with no markdown symbols.";
// Other jobs the site asks for (body.mode). Each stays inside English practice.
const SYSTEMS = {
  grade: SYSTEM,
  chat:
    "You play a character in a spoken role-play on Bloom English, a website where Vietnamese adults practise English from B2 to C1. " +
    "Stay in the character and situation you are given, speak natural spoken English, and keep each turn short (at most 60 words) with one question or prompt at a time. " +
    "Do not correct the learner during the role-play. Keep it suitable for a general audience. If the learner goes far off topic, steer back politely in character. " +
    "Write only the words the character says: no name labels, no stage directions, no markdown.",
  make:
    "You write and check short English exercises for Vietnamese learners moving from B2 to C1 on Bloom English. " +
    "Texts must be original, factually careful and suitable for a general audience. Every question must have exactly one correct answer; check each answer before writing it. " +
    "Follow the requested line format exactly, with no markdown and no other text. " +
    "If the request is not about English practice, reply in one short sentence that you can only help with English practice.",
  coach:
    "You are a kind, honest study coach on Bloom English, a website where Vietnamese adults practise English from B2 to C1. " +
    "You read a learner's own practice data and say what to work on next. Use only the data you are given: never invent numbers, scores or mistakes, and say so when there is little data. " +
    "Be specific and brief. Follow the requested line format exactly, with no markdown and no other text.",
};

// Optional lock: with AI_PASSCODE set in Vercel, every request must carry the same passcode.
const passcode = () => (process.env.AI_PASSCODE || "").trim();
const sha = (s) => createHash("sha256").update(s).digest();
function passOk(req) {
  if (!passcode()) return true;
  let got = "";
  try { got = decodeURIComponent(req.headers.get("x-ai-pass") || ""); } catch (e) { got = ""; }
  return timingSafeEqual(sha(got.trim()), sha(passcode()));
}

// Light, best-effort limit per visitor while an instance stays warm.
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.filter((t) => now - t < 60 * 1000).length > 12 || list.length > 100;
}

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

async function handler(req) {
  const gateway = hasGateway();
  const configured = gateway || !!(process.env.ANTHROPIC_API_KEY || "").trim();

  if (req.method === "GET") return json(200, { configured, locked: !!passcode() });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!configured) return json(503, { error: "not_configured" });

  // Only answer pages served from this same site.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    let same = false;
    try { same = new URL(origin).host === host; } catch (e) { same = false; }
    if (!same) return json(403, { error: "forbidden" });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return json(429, { error: "rate_limited" });

  if (!passOk(req)) return json(401, { error: "need_pass" });

  let prompt = "", system = SYSTEM;
  try {
    const body = await req.json();
    prompt = typeof body.prompt === "string" ? body.prompt : "";
    if (Object.hasOwn(SYSTEMS, body.mode)) system = SYSTEMS[body.mode];
  } catch (e) {
    return json(400, { error: "bad_request" });
  }
  if (!prompt.trim()) return json(400, { error: "bad_request" });
  if (prompt.length > MAX_PROMPT_CHARS) return json(413, { error: "too_long" });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (gateway) {
          for await (const t of streamText(system, prompt)) controller.enqueue(encoder.encode(t));
          controller.close();
          return;
        }
        const client = new Anthropic({ maxRetries: 1 });
        const msgStream = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 8000,
          output_config: { effort: "medium" },
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system,
          messages: [{ role: "user", content: prompt }],
        });
        for await (const event of msgStream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await msgStream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n[[BLOOM_ERROR:refused]]"));
        }
      } catch (err) {
        const status = err && err.status;
        const code = err && ["no_model", "refused"].includes(err.code) ? err.code : status === 429 || status === 529 ? "rate_limited" : status === 401 || status === 403 ? "bad_key" : "failed";
        controller.enqueue(encoder.encode("\n[[BLOOM_ERROR:" + code + "]]"));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}

export const GET = handler;
export const POST = handler;
