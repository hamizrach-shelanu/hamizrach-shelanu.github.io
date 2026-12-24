// "הוספת לינה משלכם": a lodging the traveller adds, shown in the same card format as ours,
// with the site's own recommendations around it (from the pins in maps.json) and a mark on the map.
// Saved only in this browser (localStorage, so the backup module carries it too).
const TAG = "__TAG__", KEY = "gdMyLodges";
const COL = { "חוף": "#0e7490", "אטרקציה": "#b45309", "שוק": "#be185d", "סדנה": "#7c3aed", "ספא": "#0f766e", "מקום ליד": "#4d7c0f", "מסעדה": "#c2410c", "בית קפה": "#7a5230", "כושר": "#2563eb" };
const CATN = { "חוף": "חוף וטבע", "אטרקציה": "מה עושים", "שוק": "שוק", "סדנה": "סדנה", "ספא": "עיסוי וספא", "מקום ליד": "טיול יום", "מסעדה": "אוכל", "בית קפה": "בית קפה", "כושר": "כושר ויוגה" };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
const wr = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { alert("לא הצלחנו לשמור. ייתכן שהזיכרון בדפדפן מלא."); return false; } };
let MAPS = null;
// maps.json is big, so it is fetched only when needed (one shared fetch with the recommendations map)
const mapsP = () => window.__mapsP || (window.__mapsP = fetch("maps.json?v=" + TAG).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => d || {}));
const load = () => MAPS ? Promise.resolve(MAPS) : mapsP().then(d => { if (!MAPS) { MAPS = d; setTimeout(() => { try { apply(); } catch (e) { console.warn("ml", e); } }, 0); } return MAPS; });
const keyOf = (h, obj) => Object.keys(obj || {}).find(k => k.split("/").map(x => x.trim()).some(p => p && h.includes(p)));
const km = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
// walking: straight line plus 30% for the streets, at 4.5 km/h; past 20 minutes, a scooter at about 28 km/h
const how = k => { const w = k * 1.3 / 4.5 * 60; if (w <= 20) return `כ־${Math.max(2, Math.round(w))} דק׳ הליכה`; const s = Math.max(3, Math.round(k * 1.35 / 28 * 60)); return `כ־${s < 10 ? s : Math.round(s / 5) * 5} דק׳ בקטנוע`; };
const WALK = 1.2; // km in a straight line, about 20 minutes on foot
const proj = m => { const [x0, y0, x1, y1] = m.bb; return { P: (la, lo) => [(lo - x0) / (x1 - x0) * m.w, (y1 - la) / (y1 - y0) * m.h], L: (x, y) => [y1 - y / m.h * (y1 - y0), x0 + x / m.w * (x1 - x0)] }; };
const polys = d => String(d || "").split(/Z/i).map(s => (s.match(/-?[\d.]+/g) || []).map(Number)).filter(a => a.length >= 6).map(a => { const p = []; for (let i = 0; i + 1 < a.length; i += 2) p.push([a[i], a[i + 1]]); return p; });
const inside = (pt, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };

// what is around a point, from the site's recommendations that have a pin
function near(key, la, lo) {
  const m = MAPS && MAPS[key]; const recs = (window.__RECS || {})[key] || [];
  if (!m || !m.pins) return null;
  const L = recs.filter(x => m.pins[x.id]).map(x => ({ x, k: km(la, lo, m.pins[x.id][0], m.pins[x.id][1]) })).sort((a, b) => a.k - b.k);
  let area = "", inA = false;
  if (m.areas && m.areas.length) {
    const pt = proj(m).P(la, lo);
    const a = m.areas.find(a => polys(a.d).some(p => inside(pt, p)));
    if (a) { area = a.n; inA = true; }
    else { let best = null, bd = 1e9; for (const a of m.areas) { if (a.b) continue; for (const p of polys(a.d)) { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length, dd = Math.hypot(cx - pt[0], cy - pt[1]); if (dd < bd) { bd = dd; best = a; } } } if (best) area = best.n; }
  }
  return { L, walk: L.filter(o => o.k <= WALK), area, inA };
}
// the same kind of line as on our cards, worked out from how much of the site is within walking distance
function fit(n) {
  if (!n || !n.L.length) return null;
  const w = n.walk.length, first = n.L[0].k, at = n.area ? (n.inA ? ` באזור ${n.area}` : ` ליד ${n.area}`) : "";
  const cnt = {}; n.walk.forEach(o => { const c = CATN[o.x.cat] || o.x.cat; cnt[c] = (cnt[c] || 0) + 1; });
  const what = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, k]) => k > 1 ? `${c} (${k})` : c).join(", ");
  if (w >= 8) return ["במרכז העניינים", `למי שרוצה הכול ברגל${at}: ${w} מההמלצות באתר במרחק הליכה של עד 20 דקות, בהן ${what}.`];
  if (w >= 4) return ["קרוב להמלצות", `למי שרוצה מקום${at} עם כמה המלצות בהליכה (${w}: ${what}). לשאר נוסעים.`];
  if (w >= 1) return ["מעט המלצות בהליכה", `${at ? "המקום" + at + "." : ""} בהליכה יש ${w === 1 ? "המלצה אחת" : w + " המלצות"} מהאתר (${what}), לשאר צריך קטנוע או מונית.`.trim()];
  if (first <= 4) return ["מחוץ לאזור ההמלצות", `למי שלא אכפת לו לנסוע${at}: אין המלצות מהאתר בהליכה, הקרובה ביותר ${how(first)}. כנראה שקט יותר.`];
  return ["רחוק", `למי שמחפש שקט${at}. רחוק מההמלצות באתר: כל יציאה היא נסיעה.`];
}
const plat = u => { const h = (() => { try { return new URL(u).hostname; } catch (e) { return ""; } })(); return /booking\./.test(h) ? "Booking" : /airbnb\./.test(h) ? "Airbnb" : /agoda\./.test(h) ? "Agoda" : /hostelworld/.test(h) ? "Hostelworld" : /google\.|goo\.gl/.test(h) ? "Google Maps" : h ? h.replace(/^www\./, "") : ""; };
const okUrl = u => /^https?:\/\/[^\s"'<>]+$/.test(String(u || "").trim()) ? String(u).trim() : "";
// a Google Maps link or plain coordinates; short links (maps.app.goo.gl) do not carry the place, so they return null
const parseLoc = s => { s = String(s || ""); const R = [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /[?&](?:q|query|ll|center|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)\s*$/]; for (const r of R) { const m = s.match(r); if (m) return [+m[1], +m[2]]; } return null; };

if (!document.getElementById("ml-css")) { const s = document.createElement("style"); s.id = "ml-css"; s.textContent = `
.ml-wrap{display:flex;flex-direction:column;gap:12px;margin:4px 0 14px}
.ml-add{align-self:stretch;border:1.5px dashed #c98a5a;background:#fffaf3;color:#a5431a;border-radius:14px;padding:12px;font:700 15px/1.3 inherit;cursor:pointer;text-align:center}
.ml-add small{display:block;font-weight:400;font-size:12.5px;color:#7a6a58;margin-top:4px}
.ml-tag{display:inline-block;font-size:11.5px;font-weight:700;background:#3b2716;color:#fff;border-radius:99px;padding:1px 8px;margin-inline-start:6px;vertical-align:middle}
.ml-near{background:#fffdf8;border:1px solid #f0e2cf;border-radius:12px;padding:10px 12px;font-size:14px}
.ml-near>b{display:block;color:#3b2716;margin-bottom:6px}
.ml-near ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.ml-near li{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.ml-near li button{background:none;border:0;padding:2px 0;font:inherit;color:#3b2716;text-align:start;cursor:pointer;text-decoration:underline;text-decoration-color:#d9b48a}
.ml-near li i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:6px;vertical-align:1px}
.ml-near li span{color:#6b5a48;font-size:13px;white-space:nowrap}
.ml-near .nt,.ml-f .nt{font-size:12px;color:#8a7760;margin-top:6px;line-height:1.45}
.ml-more{background:none;border:0;color:#a5431a;font:600 13.5px inherit;padding:6px 0 0;cursor:pointer;text-decoration:underline}
.ml-act{display:flex;flex-wrap:wrap;gap:16px;align-items:center}
.ml-act a,.ml-act button{color:#a5431a;font:600 14px inherit;background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:underline}
.ml-f{border:1px solid #ecd9c2;background:#fff;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px;font-size:14px}
.ml-f h4{margin:0;font-size:16px;color:#3b2716}
.ml-f label{display:flex;flex-direction:column;gap:4px;font-weight:600;color:#3b2716}
.ml-f input,.ml-f textarea{font:16px/1.4 inherit;border:1px solid #d9b48a;border-radius:10px;padding:9px 10px;background:#fffdf8;color:#3b2716;font-weight:400}
.ml-f textarea{min-height:60px;resize:vertical}
.ml-pk{position:relative;border:1px solid #ecd9c2;border-radius:12px;overflow:hidden;background:#f4efe2}
.ml-pk svg{display:block;width:100%;height:auto;max-height:52vh;touch-action:pan-y;cursor:crosshair;user-select:none;-webkit-user-select:none}
.ml-pk.zoomed svg{touch-action:none}
.ml-pk .zb{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:6px}
.ml-pk .zb button{width:38px;height:38px;border-radius:10px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;font:700 19px/1 system-ui,sans-serif;cursor:pointer}
.ml-st{font-size:13px;color:#5a4632}.ml-st.err{color:#b42318}.ml-st.ok{color:#2e7d4f}
.ml-btns{display:flex;gap:10px;flex-wrap:wrap}
.ml-btns button{border-radius:10px;padding:10px 16px;font:700 15px inherit;cursor:pointer;border:1px solid #a5431a}
.ml-btns .p{background:#a5431a;color:#fff}.ml-btns .s{background:#fff;color:#a5431a}
.rcm .mlp text{pointer-events:none}`; document.head.appendChild(s); }

// a small map to tap the place on (same drawing as the recommendations map)
function picker(host, m, pos, onPick) {
  const W = m.w, H = m.h, pr = proj(m), v = { s: 1, cx: W / 2, cy: H / 2 };
  host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="מפה לסימון המיקום"><rect width="${W}" height="${H}" fill="${m.sea ? "#bfe0ea" : "#f4efe2"}"/>${m.land ? `<path d="${m.land}" fill="#f4efe2" fill-rule="evenodd"/>` : ""}<path d="${m.water}" fill="#bfe0ea" fill-rule="evenodd"/><path d="${m.river}" fill="none" stroke="#a9d6e5" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="${m.rmin}" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="${m.rmaj}" fill="none" stroke="#e8c27a" stroke-width="3.5" vector-effect="non-scaling-stroke"/>${(m.areas || []).map(a => `<path d="${a.d}" fill="#a5431a" fill-opacity=".06" stroke="#a5431a" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`).join("")}<g class="rp">${Object.values(m.pins || {}).map(([la, lo]) => { const [x, y] = pr.P(la, lo); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#a5431a" fill-opacity=".45" vector-effect="non-scaling-stroke"/>`; }).join("")}</g><g class="me"></g></svg><div class="zb"><button type="button" data-z="in" aria-label="להגדיל">+</button><button type="button" data-z="out" aria-label="להקטין">−</button></div>`;
  const svg = host.querySelector("svg"), me = svg.querySelector("g.me");
  const apply = () => { v.s = Math.min(Math.max(v.s, 1), 14); const vw = W / v.s, vh = H / v.s; v.cx = Math.min(Math.max(v.cx, vw / 2), W - vw / 2); v.cy = Math.min(Math.max(v.cy, vh / 2), H - vh / 2); svg.setAttribute("viewBox", `${(v.cx - vw / 2).toFixed(1)} ${(v.cy - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`); host.classList.toggle("zoomed", v.s > 1.01); mark(); };
  let cur = pos;
  const mark = () => { if (!cur) { me.innerHTML = ""; return; } const [x, y] = pr.P(cur[0], cur[1]); const k = (W / (svg.clientWidth || W)) / v.s; me.innerHTML = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(4)})"><circle r="13" fill="#3b2716" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" font-size="14">🏠</text></g>`; };
  const toSvg = (cx, cy) => { const r = svg.getBoundingClientRect(), vw = W / v.s, vh = H / v.s; return [v.cx - vw / 2 + (cx - r.left) / r.width * vw, v.cy - vh / 2 + (cy - r.top) / r.height * vh]; };
  let st = null;
  svg.addEventListener("pointerdown", e => { st = { x: e.clientX, y: e.clientY, cx: v.cx, cy: v.cy, mv: false }; if (v.s > 1.01) try { svg.setPointerCapture(e.pointerId); } catch (_) {} });
  svg.addEventListener("pointermove", e => { if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y; if (Math.hypot(dx, dy) > 6) st.mv = true; if (st.mv && v.s > 1.01) { const k = (W / v.s) / svg.getBoundingClientRect().width; v.cx = st.cx - dx * k; v.cy = st.cy - dy * k; apply(); } });
  svg.addEventListener("pointerup", e => { if (st && !st.mv) { const [x, y] = toSvg(e.clientX, e.clientY); cur = pr.L(x, y); mark(); onPick(cur); } st = null; });
  svg.addEventListener("pointercancel", () => { st = null; });
  host.querySelector(".zb").addEventListener("click", e => { const z = e.target.closest("button")?.dataset.z; if (!z) return; if (cur && z === "in") { const [x, y] = pr.P(cur[0], cur[1]); v.cx = x; v.cy = y; } v.s *= z === "in" ? 1.8 : 1 / 1.8; apply(); });
  new ResizeObserver(mark).observe(svg); apply();
  return { set: p => { cur = p; if (p) { const [x, y] = pr.P(p[0], p[1]); v.cx = x; v.cy = y; v.s = Math.max(v.s, 2.5); } apply(); } };
}

function form(wrap, dest, key, ed) {
  const m = MAPS[key]; wrap.querySelector(".ml-f")?.remove();
  const f = document.createElement("div"); f.className = "ml-f";
  f.innerHTML = `<h4>${ed ? "עריכת הלינה" : "לינה משלכם"}</h4>
<label>שם הלינה *<input name="n" maxlength="80" autocomplete="off"></label>
${m ? `<div><b style="color:#3b2716">איפה זה? *</b><div class="nt">לחצו על המקום במפה (אפשר להגדיל עם +). הנקודות הכתומות הן ההמלצות שבאתר.</div></div><div class="ml-pk"></div>` : `<div class="nt">ליעד הזה עוד אין מפה, אז לא נוכל להראות מה יש בסביבה. אפשר לשמור את הלינה בכל זאת.</div>`}
<label>או קישור מ־Google Maps / קואורדינטות<input name="loc" dir="ltr" inputmode="url" placeholder="https://www.google.com/maps/...  או  9.757, 99.961"></label>
<div class="ml-st" aria-live="polite"></div>
<label>מחיר ללילה בשקלים<input name="p" inputmode="numeric" maxlength="6" placeholder="לדוגמה 140"></label>
<label>קישור להזמנה (Booking, Agoda, Airbnb…)<input name="u" dir="ltr" inputmode="url" placeholder="https://"></label>
<label>הערות<textarea name="t" maxlength="600" placeholder="מה חשוב לזכור: חדר, ביטול חינם, תאריכים…"></textarea></label>
<div class="ml-btns"><button type="button" class="p" data-a="save">שמירה</button><button type="button" class="s" data-a="cancel">ביטול</button></div>
<div class="nt">נשמר רק בדפדפן הזה, אצלכם. אף אחד אחר לא רואה את זה.</div>`;
  wrap.insertBefore(f, wrap.querySelector(".ml-add"));
  const q = n => f.querySelector(`[name="${n}"]`), stt = f.querySelector(".ml-st");
  let pos = ed && ed.la != null ? [ed.la, ed.lo] : null;
  const say = (t, c) => { stt.textContent = t; stt.className = "ml-st" + (c ? " " + c : ""); };
  const inBB = p => { if (!m) return true; const [x0, y0, x1, y1] = m.bb, mx = (x1 - x0) * .15, my = (y1 - y0) * .15; return p[1] >= x0 - mx && p[1] <= x1 + mx && p[0] >= y0 - my && p[0] <= y1 + my; };
  const pk = m ? picker(f.querySelector(".ml-pk"), m, pos, p => { pos = p; q("loc").value = ""; say("סומן על המפה ✓", "ok"); }) : null;
  if (ed) { q("n").value = ed.n || ""; q("p").value = ed.p || ""; q("u").value = ed.u || ""; q("t").value = ed.t || ""; if (pos) say("המיקום השמור מסומן במפה.", "ok"); if (pk && pos) pk.set(pos); }
  q("loc").addEventListener("input", () => { const v = q("loc").value.trim(); if (!v) return; const p = parseLoc(v); if (p && inBB(p)) { pos = p; pk && pk.set(p); say("המיקום מהקישור סומן במפה ✓", "ok"); } else if (p) say("המקום בקישור לא נמצא באזור של היעד הזה. בדקו שזה הקישור הנכון.", "err"); else say(/goo\.gl|app\.goo/.test(v) ? "בקישור מקוצר של גוגל אין מיקום. פתחו אותו בדפדפן והעתיקו את הכתובת המלאה, או פשוט לחצו על המקום במפה." : /booking|airbnb|agoda/i.test(v) ? "בקישור של אתר הזמנות אין מיקום. את הקישור הזה שימו בשדה \"קישור להזמנה\", ואת המיקום סמנו במפה." : "לא מצאנו מיקום בטקסט הזה. אפשר ללחוץ על המקום במפה.", "err"); });
  f.addEventListener("click", e => {
    const a = e.target.closest("[data-a]")?.dataset.a; if (!a) return;
    if (a === "cancel") { f.remove(); wrap.querySelector(".ml-add").hidden = false; return; }
    const n = q("n").value.trim(); if (!n) { say("חסר שם ללינה.", "err"); q("n").focus(); return; }
    if (m && !pos) { say("סמנו את המקום במפה, או הדביקו קישור עם מיקום.", "err"); return; }
    const p = q("p").value.replace(/[^\d]/g, "").slice(0, 6), u = okUrl(q("u").value);
    if (q("u").value.trim() && !u) { say("הקישור להזמנה צריך להתחיל ב־https://", "err"); return; }
    const all = rd(), L = all[dest] || (all[dest] = []), id = ed ? ed.id : "m" + Date.now().toString(36);
    const rec = { id, n, la: pos ? +pos[0].toFixed(6) : null, lo: pos ? +pos[1].toFixed(6) : null, p, u, t: q("t").value.trim().slice(0, 600), k: key || "" };
    const i = L.findIndex(x => x.id === id); if (i >= 0) L[i] = rec; else L.push(rec);
    if (!wr(all)) return;
    f.remove(); render(wrap, dest, key);
    const c = wrap.querySelector(`[data-mid="${id}"]`); c && c.scrollIntoView({ block: "center" });
    deco();
  });
  wrap.querySelector(".ml-add").hidden = true; q("n").focus({ preventScroll: true }); f.scrollIntoView({ block: "start", behavior: "auto" });
}

function cardHtml(x, key) {
  const n = x.la != null && key ? near(key, x.la, x.lo) : null, ft = fit(n);
  const top = n ? n.L.slice(0, 12) : [], show = top.filter((o, i) => i < 6 || o.k <= WALK);
  const li = o => `<li><button type="button" data-go="${esc(o.x.n)}"><i style="background:${COL[o.x.cat] || "#7a2a10"}"></i><bdi>${esc(o.x.n)}</bdi></button><span>${how(o.k)}</span></li>`;
  const pl = x.u ? plat(x.u) : "";
  return `<div class="gd-lodge ml-card" data-mid="${esc(x.id)}"><div class="gd-lodge-top"><h4><bdi>${esc(x.n)}</bdi><span class="ml-tag">הלינה שלכם</span></h4>${x.p ? `<span class="gd-price-pill">כ־${esc(x.p)} ₪ ללילה</span>` : ""}</div>
${ft ? `<div class="gd-fit"><b>${esc(ft[0])}</b><span>${/^למי/.test(ft[1]) ? "מתאים " : ""}${esc(ft[1])}</span></div>` : ""}
<div class="gd-lodge-meta">${pl ? `<span class="gd-plat">${esc(pl)}</span>` : ""}<span>הוספתם בעצמכם · אין לנו ציון ביקורות עליה</span></div>
${x.t ? `<div class="gd-comp"><b>ההערות שלכם</b><span>${esc(x.t)}</span></div>` : ""}
${n && top.length ? `<div class="ml-near"><b>מה יש בסביבה, מההמלצות שבאתר</b><ul>${show.map(li).join("")}</ul>${top.length > show.length ? `<button type="button" class="ml-more" data-more="1">עוד ${top.length - show.length} קרובות</button><ul hidden>${top.slice(show.length).map(li).join("")}</ul>` : ""}<div class="nt">מרחק בקו אוויר עם תוספת לדרך, הערכה בלבד. לחיצה על שם פותחת את הכרטיס שלו. במפה של "מה עושים כאן" הלינה מסומנת ב־🏠, עם עיגול של כ־20 דק׳ הליכה.</div></div>` : x.la == null ? `<div class="nt" style="font-size:12.5px;color:#8a7760">בלי מיקום אי אפשר להראות מה יש בסביבה. אפשר להוסיף מיקום בעריכה.</div>` : ""}
<div class="ml-act">${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">לעמוד הלינה${pl ? " ב־" + esc(pl) : ""}</a>` : ""}${x.la != null ? `<a href="https://www.google.com/maps/search/?api=1&query=${x.la},${x.lo}" target="_blank" rel="noopener noreferrer">במפה</a>` : ""}${x.la != null && key && MAPS && MAPS[key] ? `<button type="button" data-show="${esc(x.id)}">🏠 על מפת ההמלצות</button>` : ""}<button type="button" data-e="${esc(x.id)}">עריכה</button><button type="button" data-d="${esc(x.id)}">מחיקה</button></div></div>`;
}
function render(wrap, dest, key) {
  const L = rd()[dest] || [];
  wrap.querySelectorAll(".ml-card").forEach(c => c.remove());
  const add = wrap.querySelector(".ml-add");
  add.insertAdjacentHTML("beforebegin", L.map(x => cardHtml(x, key)).join(""));
  wrap.dataset.sig = JSON.stringify(L) + "|" + key;
}
// open the recommendations box and show the card
function goRec(d, name) {
  const box = d.querySelector(":scope > details.rc"); if (!box) return;
  const find = () => [...box.querySelectorAll(".rc-card")].find(c => (c.querySelector(".rc-n")?.textContent || "").trim() === name);
  if (!box.open) box.open = true;
  const show = () => { let c = find(); if (!c) { const all = box.querySelector('.rc-cats button[data-c=""]'); if (all) { all.click(); c = find(); } } if (!c) return false; c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" }); c.classList.add("rcm-flash"); setTimeout(() => c.classList.remove("rcm-flash"), 1600); return true; };
  let n = 0; const t = () => { if (!show() && ++n < 20) setTimeout(t, 100); }; setTimeout(t, 60);
}

// open the recommendations map zoomed in on the lodging
function showOnMap(d, x) {
  const box = d.querySelector(":scope > details.rc"), key = box?.dataset.k, m = key && MAPS[key]; if (!m) return;
  const [px, py] = proj(m).P(x.la, x.lo), S = window.__rcm || (window.__rcm = { v: {}, sel: {} });
  S.v[key] = { s: 3, cx: px, cy: py };
  const go = () => { window.__rcMap && window.__rcMap(box, key, (window.__rc && window.__rc.cat && window.__rc.cat[key]) || ""); let n = 0; const t = () => { const r = box.querySelector(".rcm"); if (r && r.querySelector("g.pins")) { deco(); r.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } else if (++n < 30) setTimeout(t, 100); }; setTimeout(t, 80); };
  if (!box.open) { box.open = true; setTimeout(go, 200); } else go();
}
// the 🏠 on the recommendations map, with a circle of about 20 minutes on foot
function deco() {
  if (!MAPS) return; const all = rd();
  document.querySelectorAll("details.rc .rcm").forEach(r => {
    const box = r.closest("details.rc"), key = box?.dataset.k, m = key && MAPS[key]; if (!m) return;
    const d = box.closest(".gd-dest"), h = d?.querySelector("h3")?.textContent || "";
    const L = Object.entries(all).filter(([dk]) => dk === h || keyOf(h, { [dk]: 1 })).flatMap(([, v]) => v).filter(x => x.la != null && (x.k === key || !x.k));
    const sig = JSON.stringify(L); const svg = r.querySelector("svg"), gp = svg && svg.querySelector("g.pins"); if (!gp) return;
    if (svg.dataset.mls === sig) return; svg.dataset.mls = sig;
    svg.querySelectorAll(".mlc,.mlp").forEach(e => e.remove());
    const pr = proj(m), sel = svg.querySelector("g.sel");
    const any = gp.querySelector("g.pin"), sc = (any && (any.getAttribute("transform").match(/scale\(([\d.]+)\)/) || [])[1]) || ((m.w / (svg.clientWidth || m.w)) * 0.8).toFixed(4);
    L.forEach(x => {
      const [px, py] = pr.P(x.la, x.lo), [x0, y0, x1, y1] = m.bb, rx = WALK / (111.32 * Math.cos(x.la * Math.PI / 180)) / (x1 - x0) * m.w, ry = WALK / 110.57 / (y1 - y0) * m.h;
      sel.insertAdjacentHTML("beforebegin", `<ellipse class="mlc" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#3b2716" fill-opacity=".06" stroke="#3b2716" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="2 4" vector-effect="non-scaling-stroke" pointer-events="none"/>`);
      gp.insertAdjacentHTML("beforeend", `<g class="pin mlp" data-id="ml:${esc(x.id)}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc})" style="cursor:pointer"><circle r="22" fill="transparent"/><circle class="d" r="13" fill="#3b2716" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" font-size="14">🏠</text></g>`);
    });
    const hint = r.querySelector(".rcm-hint"); if (hint && L.length && !hint.querySelector(".mlh")) hint.insertAdjacentHTML("beforeend", `<span class="mlh"> 🏠 היא הלינה שהוספתם, והעיגול סביבה הוא בערך 20 דקות הליכה.</span>`);
    if (!svg.dataset.mlEv) { svg.dataset.mlEv = "1"; svg.addEventListener("pointerup", e => { const g = e.target.closest && e.target.closest("g.mlp"); if (!g) return; const id = g.dataset.id.slice(3), x = Object.values(rd()).flat().find(y => y.id === id); if (!x) return; const pop = r.querySelector(".rcm-pop"), hn = r.querySelector(".rcm-hint"); setTimeout(() => { const n = near(key, x.la, x.lo); pop.hidden = false; if (hn) hn.hidden = true; pop.innerHTML = `<span class="t" style="color:#3b2716">🏠 הלינה שלכם</span><b>${esc(x.n)}</b>${n && n.walk.length ? `<span>בהליכה של עד 20 דקות: ${n.walk.length} המלצות מהאתר.</span>` : `<span>אין המלצות מהאתר בהליכה מכאן.</span>`}`; }, 0); }); }
  });
}

function apply() {
  if (!MAPS && window.__mapsP) load();
  document.querySelectorAll(".gd-dest").forEach(d => {
    const h = d.querySelector("h3")?.textContent || ""; if (!h) return;
    const dest = h.trim(), key = keyOf(h, MAPS) || keyOf(h, window.__RECS) || "";
    let wrap = d.querySelector(".ml-wrap");
    const lodges = [...d.querySelectorAll(".gd-lodge:not(.ml-card)")], ins = d.querySelector(".ins-lodge");
    const anchor = ins && (!lodges.length || lodges[lodges.length - 1].closest(".ins-lodge")) ? ins : lodges[lodges.length - 1] || d.querySelector(".gd-empty");
    if (!anchor) return;
    if (!wrap) {
      wrap = document.createElement("div"); wrap.className = "ml-wrap";
      wrap.innerHTML = `<button type="button" class="ml-add">➕ הוספת לינה משלכם<small>לינה שלא באתר? הוסיפו אותה, ונראה לכם מה יש לידה מתוך ההמלצות.</small></button>`;
      wrap.addEventListener("click", e => {
        const t = e.target;
        if (t.closest(".ml-add")) { load().then(() => form(wrap, dest, keyOf(h, MAPS) || "", null)); return; }
        const ed = t.closest("[data-e]")?.dataset.e; if (ed) { const x = (rd()[dest] || []).find(y => y.id === ed); x && load().then(() => form(wrap, dest, keyOf(h, MAPS) || "", x)); return; }
        const del = t.closest("[data-d]")?.dataset.d; if (del) { const all = rd(), x = (all[dest] || []).find(y => y.id === del); if (x && confirm(`למחוק את "${x.n}"?`)) { all[dest] = all[dest].filter(y => y.id !== del); if (!all[dest].length) delete all[dest]; wr(all); render(wrap, dest, key); deco(); } return; }
        const mo = t.closest("[data-more]"); if (mo) { mo.nextElementSibling.hidden = false; mo.remove(); return; }
        const go = t.closest("[data-go]")?.dataset.go; if (go) goRec(d, go);
        const sh = t.closest("[data-show]")?.dataset.show; if (sh) { const x = (rd()[dest] || []).find(y => y.id === sh); if (x) showOnMap(d, x); }
      });
    }
    if (wrap.previousElementSibling !== anchor) anchor.after(wrap);
    const sig = JSON.stringify(rd()[dest] || []) + "|" + key;
    if (wrap.dataset.sig !== sig && !wrap.querySelector(".ml-f")) render(wrap, dest, key);
  });
  deco();
}
window.__mlApply = apply;
apply();
// only travellers who added their own lodging need the map data at startup
if (Object.keys(rd()).length) load();
// at most every 200 ms: other parts of the page keep changing it, so waiting for quiet could wait for ever
if (!window.__mlObs) { let t = 0; window.__mlObs = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; try { apply(); } catch (e) { console.warn("ml", e); } }, 200); }); window.__mlObs.observe(document.body, { childList: true, subtree: true }); }
window.addEventListener("storage", e => { if (e.key === KEY) apply(); });
return "mylodge ok";
