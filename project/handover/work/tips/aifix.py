# 22.12.2026 (Talia: "מעדיפה פחות מעברים" / "תעשה לפי התשובות שלי" got "לא הבנתי באיזה יעד מדובר").
# 1) follow-ups on the last route go to the route builder; 2) before "לא הבנתי", search the whole guide (recommendations) and answer from it.
p='ai.src.js'; s=open(p,encoding='utf-8').read()
def R(a,b):
    global s; assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
R('  if (window.__aRoute && window.__aRoute.match(q)) {',
  '  if (window.__aRoute && window.__aRoute.follow && !(window.__aRoute.match(q) && !window.__aRoute.prefs(q).pace) ) { let done = false; try { done = window.__aRoute.follow(q, out, box); } catch (e) { console.warn("afollow", e); } if (done) { box.scrollTop = box.scrollHeight; btn.disabled = false; return; } }\n  if (window.__aRoute && window.__aRoute.match(q)) {')
R('  if (!dest) return "לא הבנתי באיזה יעד מדובר.',
  '  if (!dest) { const sf = siteFind(q); if (sf) return sf; }\n  if (!dest) return "לא הבנתי באיזה יעד מדובר.')
R('// the local answer, when Claude is not available here',
  '''// search every recommendation on the site (name, description, notes, category) for the question's words
const SFSTOP = new Set("של על עם את זה זו מה איפה איך יש אני אנחנו לנו לי מקום מקומות הכי טוב טובה כדאי אפשר רוצה רוצים מחפש מחפשת בבקשה תמליץ תמליצי המלצה המלצות באתר לא כן גם או".split(" "));
const siteFind = q => { const R0 = RECS(); const w = String(q).toLowerCase().replace(/[^\\u0590-\\u05FFa-z0-9 ]/g, " ").split(/\\s+/).map(x => x.replace(/^[ובהלמש](?=[\\u0590-\\u05FF]{3})/, "")).filter(x => x.length >= 3 && !SFSTOP.has(x)); if (!w.length) return "";
  const hits = []; for (const [d, L] of Object.entries(R0 || {})) for (const r of L || []) { const t = [r.n, r.d, r.c, r.cat, r.dist].join(" ").toLowerCase(); const k = w.filter(x => t.includes(x)).length; if (k) hits.push([k + (String(r.n).toLowerCase().includes(w[0]) ? .5 : 0), d, r]); }
  if (!hits.length) return ""; hits.sort((a, b) => b[0] - a[0]); const top = hits[0][0]; if (top < Math.min(2, w.length)) return "";
  return "מצאתי במדריך:\\n" + hits.filter(h => h[0] >= top - .5).slice(0, 4).map(([, d, r]) => `• ${r.n} (${d})${r.d ? ": " + r.d : ""}${r.u ? "\\n" + r.u : ""}`).join("\\n"); };
// the local answer, when Claude is not available here''')
open(p,'w',encoding='utf-8').write(s); print('aifix ok')
# "פאייה" was read as Pai: a destination name must not be followed by another Hebrew letter (prefixes like ב/ל/מ/ו still match)
s=open(p,encoding='utf-8').read()
a='const keyOf = (h, obj) => { h = String(h || ""); const hl = h.toLowerCase(); return Object.keys(obj || {}).find(k => k.split("/").map(x => x.trim()).some(p => p && h.includes(p)))'
assert s.count(a)==1
s=s.replace(a,'const hasW = (h, p) => { let i = h.indexOf(p); while (i >= 0) { if (!/[\\u05D0-\\u05EA]/.test(h.charAt(i + p.length))) return true; i = h.indexOf(p, i + 1); } return false; };\nconst keyOf = (h, obj) => { h = String(h || ""); const hl = h.toLowerCase(); return Object.keys(obj || {}).find(k => k.split("/").map(x => x.trim()).some(p => p && hasW(h, p)))')
a='const i = t.indexOf(part); if (i >= 0) { hits.push([i, d]); break; }'
assert s.count(a)==1
s=s.replace(a,'const i = t.indexOf(part); if (i >= 0 && hasW(t, part)) { hits.push([i, d]); break; }')
a='|| Object.keys(obj || {}).find(k => h.includes(k)); };'
assert s.count(a)==1; s=s.replace(a,'|| Object.keys(obj || {}).find(k => hasW(h, k)); };')
open(p,'w',encoding='utf-8').write(s); print('aifix paella ok')
# uf140 (23.12.2026, Talia: "תוסיף כפתור של Trip.com באתר"): Trip.com search on every lodging card's price-comparison row.
# Patched here because dalat/laos4/siargao.py rebuild cmp.src.js from their backups on every build.
p='cmp.src.js'; s=open(p,encoding='utf8').read()
if 'trip.com/hotels' not in s:
    a='+ `<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent("Airbnb " + n + " " + city)}">Airbnb</a>`'
    assert s.count(a)==1
    s=s.replace(a,'+ `<a target="_blank" rel="noopener noreferrer" href="https://www.trip.com/hotels/list?keyword=${q}">Trip.com</a>`\n      '+a)
    open(p,'w',encoding='utf8').write(s)
print('aifix trip ok')
# uf141 (23.12.2026, Talia: "תוסיף גם את שאר הכפתורים הרלוונטיים"): Expedia search beside Trip.com (Travelpayouts program, 7-day cookie).
p='cmp.src.js'; s=open(p,encoding='utf8').read()
if 'expedia.com/Hotel-Search' not in s:
    a='href="https://www.trip.com/hotels/list?keyword=${q}">Trip.com</a>`'
    assert s.count(a)==1
    s=s.replace(a,a+'\n      + `<a target="_blank" rel="noopener noreferrer" href="https://www.expedia.com/Hotel-Search?destination=${q}">Expedia</a>`')
    open(p,'w',encoding='utf8').write(s)
print('aifix expedia ok')
# uf141 (23.12.2026, Talia: "Tripadvisor Experience כן תוסיף"): a "סיורים" link on attraction/tour/workshop cards,
# opening a Tripadvisor search for the place (tours and tickets there). Appended to cmp.src.js (patched here every build).
p='cmp.src.js'; s=open(p,encoding='utf8').read()
if '/* ta-x */' not in s:
    R='return "cmp ok";'; assert s.count(R)==1
    s=s.replace(R,'''/* ta-x */ (() => {
  const CATS = new Set(["אטרקציה", "סיור", "סדנה"]);
  const idx = () => { if (window.__taIdx) return window.__taIdx; const m = {}; for (const L of Object.values(window.__RECS || {})) for (const r of L) m[r.id] = r; return (window.__taIdx = m); };
  const qOf = r => { try { const u = new URL(r.u || ""); const q = u.searchParams.get("query"); if (q) return q; } catch (e) {} return r.n || ""; };
  const paint = () => document.querySelectorAll(".rc-card[data-id]:not([data-ta])").forEach(cd => {
    cd.dataset.ta = "1"; const r = idx()[cd.dataset.id]; if (!r || !CATS.has(r.cat)) return;
    const L = cd.querySelector(".rc-links"); if (!L) return;
    const a = document.createElement("a"); a.className = "ta-x"; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.href = "https://www.tripadvisor.com/Search?q=" + encodeURIComponent(qOf(r)); a.textContent = "סיורים וכרטיסים";
    a.title = "סיורים, כרטיסים והזמנה מראש ב־Tripadvisor";
    const m = L.querySelector("a"); m ? m.after(a) : L.prepend(a);
  });
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(paint, 200); }).observe(document.body, { subtree: true, childList: true });
  paint();
})();
'''+R)
    open(p,'w',encoding='utf8').write(s)
print('aifix ta ok')
