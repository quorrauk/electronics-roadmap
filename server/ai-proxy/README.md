# Sparkbench AI proxy

A tiny Cloudflare Worker that lets every Sparkbench user use **AI identify** without an API key in the app.

Why: anything shipped inside an app can be extracted, so an API key must never be bundled. The proxy holds the key as a secret, accepts only JPEG photos up to ~1 MB from the app's own origins, rate-limits each IP (10 per minute), and always uses the fixed tutor prompt, so it can't be used as a general chatbot.

## Deploy (when you're ready to publish)
1. Create a free Cloudflare account, then in this folder: `npm install`.
2. `npx wrangler login`
3. `npx wrangler secret put ANTHROPIC_API_KEY` and paste a key from console.anthropic.com. Set a monthly spend limit there too.
4. `npm run deploy`. Note the URL it prints.
5. Put that URL in `AI_PROXY_URL` in `app/js/core.js`, and add it to `connect-src` in the app's Content-Security-Policy (`app/index.html`).

Not yet deployed or tested against the live API. Before a big launch, add device attestation (Play Integrity on Android) so only genuine copies of the app can call it.
