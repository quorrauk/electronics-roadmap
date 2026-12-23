# Shared helpers for exact-build pages. Each page script builds one standalone HTML file.
import html, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')

def src(name):
    return html.escape(open(os.path.join(HERE, 'code', name)).read().rstrip())

def code(label, name, open_=True):
    o = ' open' if open_ else ''
    return f'<details class="g-code"{o}><summary>{label}</summary><button type="button" class="copy">Copy</button><pre><code>{src(name)}</code></pre></details>'

class Steps:
    def __init__(self): self.n = 0
    def step(self, title, body):
        self.n += 1; i = self.n
        return f'<li class="g-step" data-n="{i}"><label class="tick"><input type="checkbox" data-step="{i}"> <strong>{title}</strong></label><div class="sc-body">{body}</div></li>'

def whys(items, intro=''):
    out = intro
    for t, snip, why in items:
        sn = f'<pre class="snip"><code>{html.escape(snip)}</code></pre>' if snip else ''
        out += f'<details class="sc-why"><summary>{t}</summary>{sn}<p>{why}</p></details>'
    return out

def parts(items, intro=''):
    from partnotes import notes
    out = intro
    for t, what, why in items:
        guess_what, guess_why = notes(t)
        what = (what or '').strip() or guess_what
        why = (why or '').strip() or guess_why
        out += f'<details class="sc-why"><summary>{t}</summary><p><strong>What it is:</strong> {what}</p><p><strong>Why it\'s here:</strong> {why}</p></details>'
    return out

def table(head, rows):
    h = ''.join(f'<th>{x}</th>' for x in head)
    r = ''.join('<tr>' + ''.join(f'<td>{x}</td>' for x in row) + '</tr>' for row in rows)
    return f'<table class="sc-table"><tr>{h}</tr>{r}</table>'

def page(out, title, back_href, back_label, meta, lede, howto, sections, extra, key, scripts=''):
    body = ''
    start = 1
    for h, note, steps in sections:
        body += f'<h2>{h}</h2>' + (f'<p class="muted">{note}</p>' if note else '') + f'<ol class="sc-steps" start="{start}">{"".join(steps)}</ol>'
        start += len(steps)
    doc = f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · Electronics Roadmap</title>
  <meta name="theme-color" content="#0b0f17">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="assets/icons/icon-192.png">
  <link rel="apple-touch-icon" href="assets/icons/icon-192.png">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body class="guide-page">
  <header class="guide-head">
    <a class="back" href="{back_href}">← {back_label}</a>
    <div class="meta"><span class="tag">{meta}</span></div>
    <h1>{title}</h1>
    <p class="lede-left">{lede}</p>
    <div class="progress-wrap left" aria-live="polite"><div class="progress-bar"><div id="g-fill"></div></div><span id="g-progress"></span></div>
  </header>
  <main class="guide-main">
    <section class="card howto">{howto}</section>
    {body}
    {extra}
    <nav class="g-nav"><a class="btn ghost" href="{back_href}">← {back_label}</a><a class="btn" href="index.html#side-quests">More side quests →</a></nav>
  </main>
  <script>
  (function () {{
    var KEY = "electronics-roadmap-steps-{key}";
    var done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
    var boxes = document.querySelectorAll("input[data-step]");
    function upd() {{
      document.getElementById("g-fill").style.width = (100 * done.size / boxes.length) + "%";
      document.getElementById("g-progress").textContent = done.size + " of " + boxes.length + " steps done";
    }}
    boxes.forEach(function (b) {{
      b.checked = done.has(b.dataset.step);
      b.closest("li").classList.toggle("done", b.checked);
      b.addEventListener("change", function () {{
        b.checked ? done.add(b.dataset.step) : done.delete(b.dataset.step);
        b.closest("li").classList.toggle("done", b.checked);
        localStorage.setItem(KEY, JSON.stringify(Array.from(done)));
        upd();
      }});
    }});
    upd();
    document.addEventListener("click", function (e) {{
      var c = e.target.closest(".copy");
      if (!c) return;
      navigator.clipboard.writeText(c.parentElement.querySelector("code").textContent).then(function () {{
        c.textContent = "Copied!"; setTimeout(function () {{ c.textContent = "Copy"; }}, 1500);
      }});
    }});
  }})();
  </script>
  <script src="assets/game.js"></script>{scripts}
</body>
</html>
'''
    open(os.path.join(ROOT, out), 'w').write(doc)

def snip(label, text, open_=True):
    o = ' open' if open_ else ''
    return f'<details class="g-code"{o}><summary>{label}</summary><button type="button" class="copy">Copy</button><pre><code>{html.escape(text.strip())}</code></pre></details>'

def explain(rows):
    """rows: list of (piece, meaning). Renders a 'what each bit means' table."""
    r = ''.join(f'<tr><td><code>{html.escape(a)}</code></td><td>{b}</td></tr>' for a, b in rows)
    return f'<table class="sc-table"><tr><th>This bit</th><th>Means</th></tr>{r}</table>'
