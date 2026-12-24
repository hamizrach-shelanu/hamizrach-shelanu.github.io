# uf122 (18.12.2026, Talia: "השמות כתובים הפוך" on the island map, iPhone Safari).
# The other map labels were fixed in uf107c with pure-Hebrew text + direction="rtl" (works on her iPhone).
# The area labels mixed Hebrew + emoji in one RTL <text> and inherit page letter-spacing (WebKit bug 275313).
# Fix: name alone in its own RTL <text> with letter-spacing 0; the 🛵 emoji in a separate <text>.
import sys
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
def R(a,b):
    global s; c=s.count(a); assert c==1,(a[:50],c); s=s.replace(a,b)
R('<text x="0" y="-8.5" text-anchor="middle" direction="rtl">${esc(a.n)} 🛵</text>',
  '<text class="nm" x="9" y="-8.5" text-anchor="middle" direction="rtl" style="letter-spacing:0;word-spacing:0">${esc(a.n)}</text><text class="em" x="-30" y="-8" text-anchor="middle" style="letter-spacing:0">🛵</text>')
R('let w = 80; try { w = g.querySelector("text").getComputedTextLength() + 22; } catch (_) {} g.dataset.w = w;',
  'let w = 80; try { w = g.querySelector("text.nm").getComputedTextLength() + 40; } catch (_) {} g.dataset.w = w; const em = g.querySelector("text.em"); if (em) em.setAttribute("x", (-w / 2 + 13).toFixed(1));')
R('.rcm .alb text{font:700 13px system-ui,sans-serif;fill:#7a2a10}',
  '.rcm .alb text{font:700 13px system-ui,sans-serif;fill:#7a2a10;letter-spacing:0!important;word-spacing:0!important}.rcm .alb text.em{font-size:12px}')
# "בונים מסלול" showed a blank screen: the price pill CSS ".pl{display:inline-flex}" also hit <section id="plan" class="pl">,
# laying the whole route builder out sideways (off-screen on phones). The pill is always a <span>, so scope it.
R('.pl{display:inline-flex;align-items:center;gap:5px;','span.pl{display:inline-flex;align-items:center;gap:5px;')
R(".pl::before{content:'';","span.pl::before{content:'';")
open(p,'w',encoding='utf8').write(s); print('fix122 ok')
