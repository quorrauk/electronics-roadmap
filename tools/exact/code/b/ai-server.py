#!/usr/bin/env python3
"""A small home server that lets your gadgets ask Claude about a photo.

Your glasses or desk companion POST a JPEG to http://<this computer>:8000/ask?mode=describe
and get back a short answer as plain text. The API key stays on this computer, never on the gadget.

Setup:  pip install anthropic
        ant auth login        (or set ANTHROPIC_API_KEY)
Run:    python ai-server.py
"""
import base64
import http.server
import urllib.parse

import anthropic

client = anthropic.Anthropic()        # finds your sign-in or ANTHROPIC_API_KEY by itself
MODEL = "claude-opus-5-5"

# What to ask for each mode. Short answers: they have to fit on a tiny screen.
PROMPTS = {
    "describe": "Describe what is in front of me in one short sentence (under 20 words).",
    "objects": "List up to 4 main objects you can see, as a comma-separated list of 1-2 word names. Nothing else.",
    "read": "Read out any text you can see, as briefly as possible. If there is none, say 'No text'.",
    "help": "I'm looking at this. Give one short, practical tip about it (under 25 words).",
    "companion": ("You are a cheerful little desk robot looking at your maker's desk. Make one short, kind, "
                  "specific comment or suggestion about what you see (under 15 words)."),
}
SYSTEM = ("You answer for a small head-up display worn by a hobbyist maker. "
          "Plain text only, no markdown, as short as possible.")


def ask(jpeg: bytes, mode: str, question: str | None) -> str:
    prompt = question or PROMPTS.get(mode, PROMPTS["describe"])
    response = client.beta.messages.create(
        model=MODEL,
        max_tokens=1024,
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",                  # if a request is declined, retry on a suitable fallback model
        output_config={"effort": "low"},       # quick answers for a gadget
        system=SYSTEM,
        messages=[{
            "role": "user",
            "content": [
                {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg",
                                             "data": base64.standard_b64encode(jpeg).decode()}},
                {"type": "text", "text": prompt},
            ],
        }],
    )
    if response.stop_reason == "refusal":
        return "Sorry, I can't help with that one."
    for block in response.content:           # the answer is the first text block (thinking may come first)
        if block.type == "text":
            return block.text.strip()
    return "No answer."


class Handler(http.server.BaseHTTPRequestHandler):
    def do_POST(self):
        url = urllib.parse.urlparse(self.path)
        if url.path != "/ask":
            self.send_error(404)
            return
        query = urllib.parse.parse_qs(url.query)
        length = int(self.headers.get("Content-Length", 0))
        if not 0 < length < 5_000_000:        # refuse empty or silly-sized uploads
            self.send_error(400, "Send a JPEG")
            return
        jpeg = self.rfile.read(length)
        try:
            answer = ask(jpeg, query.get("mode", ["describe"])[0], query.get("q", [None])[0])
        except anthropic.APIConnectionError:
            answer = "No internet connection."
        except anthropic.RateLimitError:
            answer = "Too many questions: wait a moment."
        except anthropic.APIStatusError as e:
            answer = f"AI error {e.status_code}."
        print(f"{self.client_address[0]} -> {answer}")
        body = answer.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    print("AI server on port 8000. Test: curl --data-binary @photo.jpg http://localhost:8000/ask?mode=describe")
    http.server.ThreadingHTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
