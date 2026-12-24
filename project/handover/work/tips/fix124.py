# uf124 (19.12.2026, Talia: "ואופציה של הכי זול שבחינם מופיע ראשון"): a "cheapest first" sort next to "closest first"
# in each destination's recommendations. Order: free, cheap, mid, expensive, then no price; the guide's order inside each group.
import sys
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
def R(a,b):
    global s; c=s.count(a); assert c==1,(a[:60],c); s=s.replace(a,b)
R('<button type="button" class="nr-sort">הכי קרוב קודם</button>',
  '<span class="nr-sorts"><b>סדר:</b><button type="button" class="nr-sort" data-s="near">📍 הכי קרוב</button><button type="button" class="nr-sort" data-s="cheap" title="קודם מה שבחינם, אחר כך זול, בינוני ויקר">💸 הכי זול</button></span>')
R('bar.querySelector(".nr-sort").addEventListener("click", () => { const o = get(); o["s:" + d] = !o["s:" + d]; put(o); all(); });',
  'bar.querySelectorAll(".nr-sort").forEach(b => b.addEventListener("click", () => { const o = get(), cur = o["s:" + d] === true ? "near" : (o["s:" + d] || ""); o["s:" + d] = cur === b.dataset.s ? "" : b.dataset.s; put(o); all(); }));')
R('const st = get(), sort = !!st["s:" + d];',
  'const st = get(), sm = st["s:" + d] === true ? "near" : (st["s:" + d] || ""), sort = sm === "near";')
R('bar.querySelector(".nr-sort").classList.toggle("on", sort);',
  'bar.querySelectorAll(".nr-sort").forEach(b => { const on = b.dataset.s === sm; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });')
R('const want = sort ? cs.slice().sort((a, b) => (+a.dataset.km || 9999) - (+b.dataset.km || 9999)) : g.__nrOrder.filter(x => x.parentNode === g);',
  'const base = g.__nrOrder.filter(x => x.parentNode === g).concat(cs.filter(x => !g.__nrOrder.includes(x)));\n'
  '      const PR = { free: 0, cheap: 1, mid: 2, high: 3 }, byR = {}; (RECS()[d] || []).forEach(r => byR[r.id] = r);\n'
  '      const pr = x => { const r = byR[x.dataset.id]; const k = r && window.__pl ? window.__pl.level(r.p, r.cat, r.ctry || "") : null; return k in PR ? PR[k] : 9; };\n'
  '      const want = sort ? cs.slice().sort((a, b) => (+a.dataset.km || 9999) - (+b.dataset.km || 9999)) : sm === "cheap" ? base.slice().sort((a, b) => pr(a) - pr(b) || base.indexOf(a) - base.indexOf(b)) : base;')
R('.nr-bar button.on{background:#7a2a10;color:#fff;border-color:#7a2a10}',
  '.nr-bar button.on{background:#7a2a10;color:#fff;border-color:#7a2a10}.nr-sorts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex-basis:100%}')
open(p,'w',encoding='utf8').write(s); print('fix124 ok')
