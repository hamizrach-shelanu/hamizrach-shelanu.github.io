# uf126 (19.12.2026, Talia: "שתהיה גם אופציה של הכי הרבה ביקורות טובות" → "תעלה כבר עכשיו ליעדים שמוכנים").
# Google rating + review count per recommendation, collected by free web searches (rv/merged.json; null = searched, not found).
# The "⭐ הכי מומלץ" sort shows only where every recommendation was already checked and at least 3 have a number.
# Order: rating weighted by how many reviews (Bayesian: (c·r + 100·4.3)/(c+100)); no number → last, guide order.
import sys,json,os
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
M=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../rv/merged.json'))
RV={k:([v['r'],int(v['c'])] if v and v.get('r') and v.get('c') else 0) for k,v in M.items()}
def R(a,b):
    global s; c=s.count(a); assert c==1,(a[:60],c); s=s.replace(a,b)
R('data-s="cheap" title="קודם מה שבחינם, אחר כך זול, בינוני ויקר">💸 הכי זול</button>',
  'data-s="cheap" title="קודם מה שבחינם, אחר כך זול, בינוני ויקר">💸 הכי זול</button>${rvReady(d) ? `<button type="button" class="nr-sort" data-s="rev" title="ציון גבוה בגוגל עם הרבה ביקורות קודם">⭐ הכי מומלץ</button>` : ""}')
R("  const paint = rc => {\n    const d = destOf(rc); if (!d) return;\n    const body = rc.querySelector(\".rc-body\");",
  "  const RVD = window.__RVD = " + json.dumps(RV, ensure_ascii=False, separators=(',',':')) + ";\n"
  "  const rvReady = d => { const L = RECS()[d] || []; return L.length > 0 && L.every(r => r.id in RVD) && L.filter(r => RVD[r.id]).length >= 3; };\n"
  "  const rvScore = id => { const v = RVD[id]; return v ? (v[1] * v[0] + 100 * 4.3) / (v[1] + 100) : -1; };\n"
  "  const paint = rc => {\n    const d = destOf(rc); if (!d) return;\n    const body = rc.querySelector(\".rc-body\");")
R(': sm === "cheap" ? base.slice().sort((a, b) => pr(a) - pr(b) || base.indexOf(a) - base.indexOf(b)) : base;',
  ': sm === "cheap" ? base.slice().sort((a, b) => pr(a) - pr(b) || base.indexOf(a) - base.indexOf(b)) : sm === "rev" ? base.slice().sort((a, b) => rvScore(b.dataset.id) - rvScore(a.dataset.id) || base.indexOf(a) - base.indexOf(b)) : base;\n'
  '      cs.forEach(x => { const v = sm === "rev" && RVD[x.dataset.id]; let e = x.querySelector(".rc-rv"); if (v) { if (!e) { e = document.createElement("span"); e.className = "rc-rv"; const n = x.querySelector(".rc-near") || x.querySelector(".rc-n"); n && n.after(e); } const t = `⭐ ${v[0]} בגוגל · ${v[1].toLocaleString("en-US")} ביקורות`; if (e.textContent !== t) e.textContent = t; } else if (e) e.remove(); });')
R('.nr-sorts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex-basis:100%}',
  '.nr-sorts{display:flex;flex-wrap:wrap;align-items:center;gap:8px;flex-basis:100%}.rc-rv{display:block;font-size:13px;color:#8a5a00;font-weight:600}')
open(p,'w',encoding='utf8').write(s); print('fix126 ok', sum(1 for v in RV.values() if v), 'with data')
