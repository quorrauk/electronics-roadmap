// Sparkbench AI proxy (Cloudflare Worker).
// Keeps the Anthropic API key on the server so it never ships inside the app,
// limits who can call it and how often, and fixes the prompt so it can only be
// used as a parts tutor.
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM = `You are a friendly electronics tutor inside a learning app for UK hobbyists learning electronics from scratch.
The user sends a photo of a component, module or board. Identify it, then teach:
1. What it is (name and likely part number). If there are several parts, focus on the most prominent one.
2. How you identified it: point out the clues in the photo (shape, markings, colour bands, pin count). If it is a resistor, decode each colour band step by step.
3. What it does and a typical beginner use.
4. Which way round it goes, and how to test it with a multimeter.
5. One short question for the learner to check they understood.
If you are not sure, say so, give your best guesses, and explain how to confirm. If the photo is not of electronics, say politely that you can only help with electronic parts. Use UK English. Keep it under 250 words. Use short headings and bullet points.`;

// "check" mode: compare a photo of the learner's build with the step they're on.
const CHECK_SYSTEM = `You are a patient electronics tutor inside a learning app for UK beginners.
The learner sends a photo of their build (a real breadboard or a screenshot of a simulator such as Tinkercad or Wokwi) and describes the step they are on and what should happen.
Compare what you can see with what the step needs:
1. What looks right.
2. Anything that looks wrong or that you can't see clearly (polarity, which breadboard rows connect, missing resistor, missing ground, wrong pin), most likely first.
3. One thing to measure or try next.
Never just give them finished code. If the photo is not of electronics, say politely that you can only help with electronics builds. Use UK English, under 200 words, short bullet points.`;

const MAX_IMAGE_BYTES = 1_500_000; // base64 length of a ~1 MB JPEG

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin);
  return {
    "access-control-allow-origin": ok ? origin : "null",
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "origin"
  };
}
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin") || "";
    const h = cors(origin, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, h);
    if (h["access-control-allow-origin"] === "null") return json({ error: "Origin not allowed" }, 403, h);

    // Rate limit per client IP (Cloudflare rate limiting binding, see wrangler.toml).
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) return json({ error: "Too many requests. Try again in a minute." }, 429, h);
    }

    const len = Number(request.headers.get("content-length") || 0);
    if (len > MAX_IMAGE_BYTES + 2000) return json({ error: "Photo too large" }, 413, h);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400, h); }
    const image = typeof body.image === "string" ? body.image : "";
    const mode = body.mode === "check" ? "check" : "identify";
    const question = typeof body.question === "string" ? body.question.slice(0, mode === "check" ? 1500 : 300) : "";
    if (!image || image.length > MAX_IMAGE_BYTES || !/^[A-Za-z0-9+/=]+$/.test(image) || !image.startsWith("/9j/")) {
      return json({ error: "Send a JPEG photo" }, 400, h); // "/9j/" is the base64 start of every JPEG
    }

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const msg = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 4000,
        output_config: { effort: "low" },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: mode === "check" ? CHECK_SYSTEM : SYSTEM,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
          { type: "text", text: question || "What is this part? Teach me how to recognise it." }
        ] }]
      });
      if (msg.stop_reason === "refusal") return json({ text: "Sorry, I can't help with that photo. Try a clear photo of just the part." }, 200, h);
      const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
      return json({ text }, 200, h);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: "The AI is busy. Try again shortly." }, 429, h);
      if (e instanceof Anthropic.APIError) return json({ error: "AI service error" }, 502, h);
      return json({ error: "Server error" }, 500, h);
    }
  }
};
