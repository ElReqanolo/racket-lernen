"""Seitenrahmen (Kopfzeile, Navigation, Fußzeile) und kleine Helfer für build.py."""
import re, json, html, os, subprocess, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))       # src/
SRC = os.path.join(HERE, "inhalt")                       # Inhalte (Texte, Aufgaben, Tipps)
OUT = os.path.join(os.path.dirname(HERE), "docs")       # docs/ = veröffentlichte Website (GitHub Pages)
NAV = [("index.html", "Start"), ("lernen.html", "Lernübersicht"), ("befehle.html", "Befehle"),
       ("glossar.html", "Glossar"), ("fehler.html", "Fehler"), ("uebungen.html", "Übungen"), ("playground.html", "Playground")]


def slug(s):
    s = re.sub(r"<[^>]+>", "", html.unescape(s)).lower()
    s = s.replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "x"


def strip_head(s):
    s = re.sub(r"<h1[^>]*>.*?</h1>\s*", "", s, count=1, flags=re.S)
    s = re.sub(r"<p><time[^>]*>.*?</p>\s*", "", s, count=1, flags=re.S)
    return s


def render_latex(s):
    pat = r'<pre><code class="language-latex">(.*?)</code></pre>'
    lat = re.findall(pat, s, re.S)
    if not lat:
        return s
    r = subprocess.run(["node", os.path.join(HERE, "katex_render.js")], input=json.dumps([html.unescape(x) for x in lat]),
                       capture_output=True, text=True, check=True)
    it = iter(json.loads(r.stdout))
    return re.sub(pat, lambda m: next(it), s, flags=re.S)


def tidy_inline(s):
    """Doppelte Leerzeichen und Zeilenumbrüche an Bindestrichen aus dem PDF-Import entfernen."""
    s = re.sub(r"<code>(.*?)</code>", lambda m: "<code>" + re.sub(r"(\w)- (\w)", r"\1-\2", m.group(1)) + "</code>", s)
    s = re.sub(r"\s+([,.;:)!?])", r"\1", s)
    s = re.sub(r"(\()\s+", r"\1", s)
    s = re.sub(r"  +", " ", s)
    s = s.replace(" – ", " – ")
    return s.strip()


def kap_nums(cell):
    return [int(x) for x in re.findall(r"\d+", re.sub(r"<[^>]+>", "", cell))]


def badges(nums):
    return " ".join(f'<span class="kapbadge">{n}</span>' for n in nums) or "–"


def page(fname, title, body, katex=False, desc=""):
    nav = "".join(f'<a href="{h}"{" class=active" if h == fname else ""}>{t}</a>' for h, t in NAV)
    kx = '<link rel="stylesheet" href="assets/katex/katex.min.css">' if katex else ""
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Racket lernen</title>
<meta name="description" content="{html.escape(desc or 'Racket lernen mit „Schreibe Dein Programm!“: Erklärungen, Befehle, Glossar, Fehlermeldungen und Übungen.')}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/style.css">{kx}
<script>window.sdpApply=function(){{try{{var d=document.documentElement,g=function(k){{return localStorage.getItem(k)}},t=g('sdp-design'),a=g('sdp-accent'),f=g('sdp-font');d.setAttribute('data-theme',t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));if(a){{d.setAttribute('data-acc','');d.style.setProperty('--acc',a)}}else d.removeAttribute('data-acc');d.style.setProperty('--fs',f||1);if(g('sdp-pg-layout')==='stack')d.setAttribute('data-pg','stack');else d.removeAttribute('data-pg');if(g('sdp-motion')==='off')d.setAttribute('data-motion','off');else d.removeAttribute('data-motion')}}catch(e){{}}}};sdpApply();try{{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',sdpApply)}}catch(e){{}}</script>
</head>
<body>
<header class="top"><div class="inner">
<a class="brand" href="index.html"><span class="lam">λ</span><span>Racket lernen</span></a>
<nav class="main">{nav}</nav>
<a class="setbtn{" active" if fname == "einstellungen.html" else ""}" href="einstellungen.html" title="Einstellungen" aria-label="Einstellungen">⚙</a>
</div></header>
<main>
{body}
</main>
<footer>Lernhilfe zum Buch „Schreibe Dein Programm!“ von Michael Sperber und Herbert Klaeren · kein offizielles Material · Beispiele bitte selbst in DrRacket ausprobieren</footer>
<script src="assets/js/app.js"></script>
</body>
</html>
"""
