# uf123 (19.12.2026, Talia: in the trip view's favourites, "לכרטיס הלינה" / "להמלצה" do nothing).
# goLodge/goRecFav look for the destination in the guide view but never switch to it (goDest does). Switch first.
import sys
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
sw='  if (window.__vw && window.__vw.view !== "guide") window.__vw.setView("guide");   // the destinations live in the guide view\n'
for fn in ['function goLodge(c, d, n) {\n','function goRecFav(c, d, id) {\n']:
    assert s.count(fn)==1,fn; s=s.replace(fn,fn+sw)
# the card's name was hidden under the sticky top bar + country tabs: leave room for whatever is pinned above
a='const sc = () => l.scrollIntoView({ block: "start", behavior: "auto" }); sc(); setTimeout(sc, 400);'
b='const sc = () => { l.scrollIntoView({ block: "start", behavior: "auto" }); const r = l.getBoundingClientRect(); let cover = 0; for (const x of [innerWidth * 0.3, innerWidth * 0.5, innerWidth * 0.7]) { let e = document.elementFromPoint(x, Math.max(1, r.top + 4)); if (!e || l.contains(e)) continue; while (e && e !== document.body && e.id !== "root") { const cs = getComputedStyle(e); if (cs.position === "sticky" || cs.position === "fixed") { cover = Math.max(cover, e.getBoundingClientRect().bottom); break; } e = e.parentElement; } } if (cover > r.top) { const sr = document.getElementById("root"); const by = -(cover - r.top + 12); if (sr && sr.scrollHeight > sr.clientHeight) sr.scrollBy(0, by); else scrollBy(0, by); } }; sc(); setTimeout(sc, 400);'
assert s.count(a)==1,s.count(a); s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s); print('fix123 ok')
