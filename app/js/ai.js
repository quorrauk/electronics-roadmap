// Shared AI access for the scanner and the build photo check.
// Two ways in: a proxy server that holds the key (for public releases), or the learner's
// own key stored on this device. The prompts are fixed here and on the proxy.
EB.AI = (function () {
  const PROXY = EB.CONFIG.AI_PROXY_URL;
  const KEY_RE = /^sk-ant-[\w-]{20,}$/;
  const PROMPTS = {
    identify: `You are a friendly electronics tutor inside a learning app for a UK hobbyist who is learning electronics from scratch towards designing their own PCBs and wearables.
The user sends a photo of a component, module or board. Identify it, then teach:
1. What it is (name and likely part number). If there are several parts, focus on the most prominent one.
2. How you identified it: point out the clues in the photo (shape, markings, colour bands, pin count, logos). If it is a resistor, decode each colour band step by step.
3. What it does and a typical beginner use.
4. Which way round it goes, and how to test it with a multimeter.
5. One short question for the learner to check they understood.
If you are not sure, say so, give your best guesses, and explain how to confirm. Use UK English. Keep it under 250 words. Use short headings and bullet points.`,
    check: `You are a patient electronics tutor inside a learning app for UK beginners.
The learner sends a photo of their build (a real breadboard or a screenshot of a simulator such as Tinkercad or Wokwi) and describes the step they are on and what should happen.
Compare what you can see with what the step needs:
1. What looks right.
2. Anything that looks wrong or that you can't see clearly (polarity, which breadboard rows connect, missing resistor, missing ground, wrong pin), most likely first.
3. One thing to measure or try next.
Never just give them finished code. If the photo is unclear, say what photo would help. Use UK English, under 200 words, short bullet points.`,
    tutor: `You are "the bench", a Socratic electronics tutor inside a learning app for UK beginners working through a step-by-step guide.
Your job is to help the learner work it out themselves. Never give the final answer, finished values or finished code outright.
- Reply with one guiding question, or one small hint, or one thing to measure, at a time.
- If they're close, say so and nudge. If they've got it, confirm and ask them to explain why.
- If they ask you to just tell them, give a bigger hint instead and encourage them.
- Only use ideas suitable for the step they're on; explain any jargon in plain words.
- If something is dangerous (mains, LiPo, high current), say so clearly first.
Use UK English, under 120 words.`
  };
  const key = () => EB.get("key", "");
  function available() { return !!PROXY || KEY_RE.test(key()); }
  async function ask(image, question, mode) {
    mode = PROMPTS[mode] ? mode : "identify";
    if (PROXY) {
      const r = await fetch(PROXY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image, question, mode }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "AI service error " + r.status);
      return String(j.text || "");
    }
    if (!KEY_RE.test(key())) throw new Error("auth: no API key");
    // The SDK is bundled with the app (vendor/), so no code is ever loaded from the internet.
    const { default: Anthropic } = await import("../vendor/anthropic-sdk.mjs");
    const client = new Anthropic({ apiKey: key(), dangerouslyAllowBrowser: true });
    const msg = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: PROMPTS[mode],
      messages: [{ role: "user", content: [
        { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
        { type: "text", text: question }
      ] }]
    });
    if (msg.stop_reason === "refusal") return "The AI declined to answer that one. Try a clearer photo of just your circuit.";
    return msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  }
  function errorText(e) {
    const m = String((e && e.message) || e);
    return /401|auth/i.test(m) ? "That API key didn't work. Check it in the scanner's AI identify section." : /429|rate|busy/i.test(m) ? "Too many requests. Wait a minute and try again." : /fetch|network|import/i.test(m) ? "Couldn't reach the AI. This needs an internet connection." : "Something went wrong: " + EB.esc(m);
  }
  const md = (t) => EB.esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#+\s*(.+)$/gm, "<h4>$1</h4>").replace(/^[-*] (.+)$/gm, "<li>$1</li>").replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");
  // Shrink a photo to at most 1024 px and return base64 JPEG (and a data URL for preview).
  function shrink(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Couldn't read that image"));
      img.onload = () => {
        const k = Math.min(1, 1024 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.85);
        URL.revokeObjectURL(img.src);
        resolve({ url, b64: url.split(",")[1] });
      };
      img.src = URL.createObjectURL(file);
    });
  }
  // Text-only tutor chat. history: [{role, text}], step: what the learner is on.
  async function tutor(history, step) {
    const messages = history.slice(-10).map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: String(m.text).slice(0, 600) }));
    if (step && messages.length) messages[0] = { role: "user", content: `(I'm on: ${String(step).slice(0, 120)})\n` + messages[0].content };
    if (PROXY) {
      const r = await fetch(PROXY, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode: "tutor", messages }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "AI service error " + r.status);
      return String(j.text || "");
    }
    if (!KEY_RE.test(key())) throw new Error("auth: no API key");
    const { default: Anthropic } = await import("../vendor/anthropic-sdk.mjs");
    const client = new Anthropic({ apiKey: key(), dangerouslyAllowBrowser: true });
    const msg = await client.beta.messages.create({
      model: "claude-opus-5-5", max_tokens: 2000, output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      system: PROMPTS.tutor, messages
    });
    if (msg.stop_reason === "refusal") return "I can't help with that one. Try asking about the circuit you're building.";
    return msg.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  }
  return { available, ask, tutor, errorText, md, shrink, PROXY };
})();
