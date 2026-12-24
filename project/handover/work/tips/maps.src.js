// A map above the cards in "מה עושים כאן": every recommendation whose place we could locate gets a pin.
// Geometry and pins come from maps.json (built from Overture Maps / OpenStreetMap data). Places we could not
// locate are listed under the map, not guessed.
const TAG = "__TAG__";
const COL = { "חוף": "#0e7490", "אטרקציה": "#b45309", "שוק": "#be185d", "סדנה": "#7c3aed", "ספא": "#0f766e", "מקום ליד": "#4d7c0f", "מסעדה": "#c2410c", "בית קפה": "#7a5230", "כושר": "#2563eb" };
const LBL = { "חוף": "חופים, שקיעות וטבע", "אטרקציה": "מה עושים", "שוק": "שווקים", "סדנה": "סדנאות", "ספא": "עיסוי וספא", "מקום ליד": "יום טיול בסביבה", "מסעדה": "איפה אוכלים", "בית קפה": "בתי קפה", "כושר": "כושר ויוגה" };
const col = c => COL[c] || "#7a2a10";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const S = window.__rcm || (window.__rcm = { v: {}, sel: {} });
if (!document.getElementById("rcm-css")) {
  const s = document.createElement("style"); s.id = "rcm-css";
  s.textContent = `
.rcm{margin:0 0 14px;border:1px solid #ecd9c2;border-radius:14px;overflow:hidden;background:#f4efe2}
.rcm-box{position:relative}
.rcm svg{display:block;width:100%;height:auto;max-height:62vh;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.rcm.zoomed svg{touch-action:none}
.rcm-zb{position:absolute;top:8px;left:8px;display:flex;flex-direction:column;gap:6px}
.rcm-zb button{width:40px;height:40px;border-radius:10px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;font:700 20px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 3px #0002}
.rcm-pop{background:#fff;border-top:1px solid #ecd9c2;padding:10px 12px;font-size:14px;line-height:1.5;display:flex;flex-direction:column;gap:4px}
.rcm-pop b{font-size:15px;color:#3b2716}
.rcm-pop .t{font-size:12px;font-weight:600}
.rcm-pop .a{display:flex;flex-wrap:wrap;gap:14px;margin-top:2px}
.rcm-pop .a a,.rcm-pop .a button{color:#a5431a;font:inherit;font-weight:600;background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:underline}
.rcm-hint{background:#fff;border-top:1px solid #ecd9c2;padding:8px 12px;font-size:13px;color:#5a4632}
.rcm-off{background:#fffdf8;border-top:1px solid #ecd9c2;padding:8px 12px;font-size:13px;color:#5a4632;line-height:1.5}
.rcm .alb{cursor:pointer}
.rcm .alb text{font:700 13px system-ui,sans-serif;fill:#7a2a10}
.rcm-pop ul{margin:4px 0 0;padding:0 18px 0 0;display:flex;flex-direction:column;gap:3px}
.rcm-pop .nt{font-size:12px;color:#8a7760;margin-top:4px}
.rcm-src{background:#fffdf8;padding:0 12px 8px;font-size:11px;color:#8a7760}
.rc-card.rcm-flash{outline:3px solid #c2410c;outline-offset:2px;transition:outline-color 1.2s}
.rc-cats button[data-c]:not([data-c=""])::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--dot,transparent);margin-inline-end:6px;vertical-align:1px}
@media (prefers-reduced-motion:reduce){.rc-card.rcm-flash{transition:none}}`;
  document.head.appendChild(s);
}
let DATA = null, loading = null;
const load = () => loading || (loading = (window.__mapsP || (window.__mapsP = fetch("maps.json?v=" + TAG).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => d || {}))).then(d => (DATA = d)));
window.__rcMap = (box, key, cur) => { load().then(() => { try { draw(box, key, cur); } catch (e) { console.warn("rcm", e); } }); };
// colour dots on the category buttons
const dots = box => box.querySelectorAll(".rc-cats button[data-c]").forEach(b => b.dataset.c && b.style.setProperty("--dot", col(b.dataset.c)));

function draw(box, key, cur) {
  const m = DATA && DATA[key], body = box.querySelector(".rc-body");
  if (!m || !body) return;
  body.querySelector(".rcm")?.remove();
  const all = (window.__RECS || {})[key] || [];
  const inCat = x => !cur || x.cat === cur;
  const on = all.filter(x => m.pins[x.id] && inCat(x)), off = all.filter(x => !m.pins[x.id] && inCat(x));
  if (!all.some(x => m.pins[x.id])) return;
  dots(box);
  const [x0, y0, x1, y1] = m.bb, W = m.w, H = m.h;
  const P = id => { const [la, lo] = m.pins[id]; return [(lo - x0) / (x1 - x0) * W, (y1 - la) / (y1 - y0) * H]; };
  const v = S.v[key] || (S.v[key] = { s: 1, cx: W / 2, cy: H / 2 });
  const AR = m.areas || [];
  const ar = AR.length ? `<g class="ar" pointer-events="none">${AR.map(a => `<path d="${a.d}" fill="#a5431a" fill-opacity=".07" stroke="#a5431a" stroke-opacity=".75" stroke-width="1.6" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`).join("")}</g>` : "";
  const als = AR.map((a, i) => `<g class="alb" data-a="${i}" data-x="${a.lx}" data-y="${a.ly}" transform="translate(${a.lx} ${a.ly})"><rect class="bg" x="-40" y="-23" width="80" height="20" rx="10" fill="#fff" fill-opacity=".92" stroke="#a5431a" stroke-opacity=".45"/><text x="0" y="-8.5" text-anchor="middle" direction="rtl">${esc(a.n)} 🛵</text><rect class="hit" x="-40" y="-30" width="80" height="34" fill="transparent"/></g>`).join("");
  const wrap = document.createElement("div"); wrap.className = "rcm";
  const pins = on.map(x => { const [px, py] = P(x.id); return `<g class="pin" data-id="${esc(x.id)}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" style="cursor:pointer"><circle r="22" fill="transparent"/><circle class="d" r="9" fill="${col(x.cat)}" stroke="#fff" stroke-width="3"/></g>`; }).join("");
  wrap.innerHTML = `<div class="rcm-box"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="מפת ההמלצות">
<rect width="${W}" height="${H}" fill="${m.sea ? "#bfe0ea" : "#f4efe2"}"/>
${m.land ? `<path d="${m.land}" fill="#f4efe2" fill-rule="evenodd"/>` : ""}<path d="${m.water}" fill="#bfe0ea" fill-rule="evenodd"/>
<path d="${m.river}" fill="none" stroke="#a9d6e5" stroke-width="2" vector-effect="non-scaling-stroke"/>
<path d="${m.rmin}" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
<path d="${m.rmaj}" fill="none" stroke="#e8c27a" stroke-width="3.5" vector-effect="non-scaling-stroke" stroke-linecap="round"/>
${ar}<g class="sel"></g><g class="pins">${pins}</g><g class="als">${als}</g></svg>
<div class="rcm-zb"><button type="button" data-z="in" aria-label="להגדיל">+</button><button type="button" data-z="out" aria-label="להקטין">−</button><button type="button" data-z="reset" aria-label="לחזור למפה המלאה">⟲</button></div></div>
<div class="rcm-pop" hidden></div><div class="rcm-hint">לחיצה על נקודה מראה מה זה. אפשר להגדיל עם + או עם שתי אצבעות.${AR.length ? " לחיצה על שם של אזור מראה כמה זמן נוסעים ממנו בקטנוע.<span class=\"alh\" hidden> בהגדלה יופיעו עוד שמות של אזורים.</span>" : ""}</div>
${off.length ? `<div class="rcm-off"><b>לא על המפה (${off.length}):</b> ${off.map(x => `<bdi>${esc(x.n)}</bdi>`).join(" · ")}. את המיקום שלהם לא הצלחנו לאמת, אז לא סימנו אותם. בכרטיס של כל אחד יש קישור למפה.</div>` : ""}
<div class="rcm-src">מפה: © OpenStreetMap contributors, Overture Maps Foundation</div>`;
  const cats = body.querySelector(".rc-cats");
  if (cats) cats.after(wrap); else body.prepend(wrap);
  const svg = wrap.querySelector("svg"), pop = wrap.querySelector(".rcm-pop"), hint = wrap.querySelector(".rcm-hint"), gp = wrap.querySelector("g.pins");

  const apply = () => {
    v.s = Math.min(Math.max(v.s, 1), 12);
    const vw = W / v.s, vh = H / v.s;
    v.cx = Math.min(Math.max(v.cx, vw / 2), W - vw / 2); v.cy = Math.min(Math.max(v.cy, vh / 2), H - vh / 2);
    svg.setAttribute("viewBox", `${(v.cx - vw / 2).toFixed(1)} ${(v.cy - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    wrap.classList.toggle("zoomed", v.s > 1.01);
  };
  // pins keep the same size on screen at every zoom (r=9 is about 7px)
  const fix = () => { const k = (W / (svg.clientWidth || W)) / v.s * 0.8; gp.querySelectorAll("g.pin").forEach(g => { const t = g.getAttribute("transform").replace(/ scale\([^)]*\)/, ""); g.setAttribute("transform", `${t} scale(${k.toFixed(4)})`); });
    place(k * 1.05); };
  // labels that would cover another label or the zoom buttons wait for a closer zoom
  const place = sc => {
    const ls = [...wrap.querySelectorAll("g.alb")]; if (!ls.length) return;
    const zb = wrap.querySelector(".rcm-zb").getBoundingClientRect(), sv = svg.getBoundingClientRect(), R = [];
    const ov = (a, b, g) => !(a.right + g < b.left || a.left - g > b.right || a.bottom + g < b.top || a.top - g > b.bottom);
    let hid = 0;
    ls.sort((a, b) => (AR[b.dataset.a].p || 0) - (AR[a.dataset.a].p || 0)).forEach(g => {
      g.style.display = "";
      const x = +g.dataset.x, y = +g.dataset.y, hw = (+g.dataset.w || 80) / 2 + 10;
      // above the area first, then beside it, then below
      const C = [[0, 0], [hw, 16], [-hw, 16], [0, 40], [hw, -12], [-hw, -12], [hw, 44], [-hw, 44], [hw + 24, 16], [hw + 24, -12], [hw + 24, 44], [hw + 50, 16]];
      let r = null, okc = false;
      for (const [dx, dy] of C) {
        g.setAttribute("transform", `translate(${(x + dx * sc).toFixed(1)} ${(y + dy * sc).toFixed(1)}) scale(${sc.toFixed(4)})`);
        r = g.querySelector("rect.bg").getBoundingClientRect();
        if (!ov(r, sv, 0)) { okc = true; r = null; break; }
        if (!R.some(q => ov(r, q, 3)) && !ov(r, zb, 1) && r.left >= sv.left && r.right <= sv.right && r.top >= sv.top) { okc = true; break; }
      }
      if (!okc) { g.setAttribute("transform", `translate(${x} ${y}) scale(${sc.toFixed(4)})`); g.style.display = "none"; hid++; } else if (r) R.push(r);
    });
    const h = wrap.querySelector(".alh"); if (h) h.hidden = !hid;
  };
  wrap.querySelectorAll("g.alb").forEach(g => { let w = 80; try { w = g.querySelector("text").getComputedTextLength() + 22; } catch (_) {} g.dataset.w = w; g.querySelectorAll("rect").forEach(r => { r.setAttribute("x", (-w / 2).toFixed(1)); r.setAttribute("width", w.toFixed(1)); }); });
  const upd = () => { apply(); fix(); };
  const ro = new ResizeObserver(upd); ro.observe(svg);
  upd();

  const select = id => {
    S.sel[key] = id;
    gp.querySelectorAll("g.pin").forEach(g => { const c = g.querySelector(".d"); const on2 = g.dataset.id === id; c.setAttribute("r", on2 ? 13 : 9); c.setAttribute("stroke", on2 ? "#3b2716" : "#fff"); if (on2) gp.appendChild(g); });
    const x = on.find(y => y.id === id);
    if (!x) { pop.hidden = true; hint.hidden = false; return; }
    pop.hidden = false; hint.hidden = true;
    pop.innerHTML = `<span class="t" style="color:${col(x.cat)}">${esc(LBL[x.cat] || x.cat)}</span><b>${esc(x.n)}</b>${x.d ? `<span>${esc(x.d)}</span>` : ""}
<span class="a"><button type="button" data-go="${esc(x.id)}">לכרטיס המלא</button>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">לפתוח ב־Google Maps</a>` : ""}</span>`;
  };
  // under 10 minutes to the minute, then to 5 minutes, and hours past 90
  const mn = t => { const r = t < 10 ? Math.max(3, Math.round(t)) : Math.round(t / 5) * 5; if (r < 90) return r + " דק׳"; const h = Math.floor(r / 60), q = r - h * 60; return h + (q >= 45 ? "¾" : q >= 25 ? "½" : q >= 10 ? "¼" : "") + " שעות"; };
  const area = i => {
    const a = AR[i]; if (!a) return;
    select(null); pop.hidden = false; hint.hidden = true;
    if (a.b) { pop.innerHTML = `<span class="t" style="color:#7a2a10">איך מגיעים</span><b>${esc(a.n)}</b><span>לכאן מגיעים בסירה, בסיור איים או בסירת מונית. אין דרך בקטנוע.</span>`; return; }
    const rows = AR.map((b, j) => j === i ? "" : b.b ? `<li><bdi>${esc(b.n)}</bdi> · רק בסירה</li>` : a.t && a.t[j] ? `<li><bdi>${esc(b.n)}</bdi> · כ־${mn(a.t[j][1])} (${a.t[j][0]} ק״מ)</li>` : "").join("");
    pop.innerHTML = `<span class="t" style="color:#7a2a10">🛵 בקטנוע מכאן</span><b>${esc(a.n)}</b><ul>${rows}</ul><span class="nt">הערכה לפי מסלול הכבישים במפה ומהירות ממוצעת, בלי פקקים ועצירות. בערים הגדולות כדאי לנסוע ב־Grab Bike.</span>`;
  };
  if (S.sel[key] && on.some(x => x.id === S.sel[key])) select(S.sel[key]);

  // pointer: drag to pan, two fingers to zoom, tap a pin to select
  const pts = new Map(); let start = null, moved = false;
  const toSvg = (cx, cy) => { const r = svg.getBoundingClientRect(); const vw = W / v.s, vh = H / v.s; return [v.cx - vw / 2 + (cx - r.left) / r.width * vw, v.cy - vh / 2 + (cy - r.top) / r.height * vh]; };
  svg.addEventListener("pointerdown", e => {
    pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
    start = { v: { ...v }, pts: new Map(pts) };
    if (v.s > 1.01 || pts.size > 1) { try { svg.setPointerCapture(e.pointerId); } catch (_) {} }
  });
  svg.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId) || !start) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    const r = svg.getBoundingClientRect(), k = (W / start.v.s) / r.width;
    if (pts.size === 1 && start.pts.size === 1) {
      const [a] = start.pts.values(), [b] = pts.values();
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 6) moved = true;
      if (v.s > 1.01 && moved) { v.cx = start.v.cx - (b[0] - a[0]) * k; v.cy = start.v.cy - (b[1] - a[1]) * k; upd(); }
    } else if (pts.size === 2 && start.pts.size === 2) {
      const [a1, a2] = start.pts.values(), [b1, b2] = pts.values();
      const d0 = Math.hypot(a2[0] - a1[0], a2[1] - a1[1]) || 1, d1 = Math.hypot(b2[0] - b1[0], b2[1] - b1[1]);
      moved = true; e.preventDefault();
      v.s = start.v.s * d1 / d0;
      const mx = (a1[0] + a2[0]) / 2, my = (a1[1] + a2[1]) / 2, nx = (b1[0] + b2[0]) / 2, ny = (b1[1] + b2[1]) / 2;
      const fx = start.v.cx - W / start.v.s / 2 + (mx - r.left) * k, fy = start.v.cy - H / start.v.s / 2 + (my - r.top) * (H / start.v.s) / r.height;
      const s = Math.min(Math.max(v.s, 1), 12), vw = W / s, vh = H / s;
      v.cx = fx - (nx - r.left) / r.width * vw + vw / 2; v.cy = fy - (ny - r.top) / r.height * vh + vh / 2; upd();
    }
  });
  const end = e => {
    const wasTap = pts.size === 1 && !moved;
    pts.delete(e.pointerId);
    if (pts.size) { start = { v: { ...v }, pts: new Map(pts) }; return; }
    start = null;
    if (wasTap && e.type === "pointerup") {
      const al = e.target.closest && e.target.closest("g.alb");
      if (al) { area(+al.dataset.a); return; }
      const g = e.target.closest && e.target.closest("g.pin");
      select(g ? g.dataset.id : null);
    }
  };
  svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
  svg.addEventListener("wheel", e => {
    if (!e.ctrlKey && v.s <= 1.01 && e.deltaY > 0) return;
    e.preventDefault();
    const [fx, fy] = toSvg(e.clientX, e.clientY), s0 = v.s;
    v.s = Math.min(Math.max(v.s * (e.deltaY < 0 ? 1.25 : 0.8), 1), 12);
    v.cx = fx + (v.cx - fx) * s0 / v.s; v.cy = fy + (v.cy - fy) * s0 / v.s; upd();
  }, { passive: false });
  wrap.querySelector(".rcm-zb").addEventListener("click", e => {
    const z = e.target.closest("button")?.dataset.z; if (!z) return;
    if (z === "reset") { v.s = 1; v.cx = W / 2; v.cy = H / 2; }
    else {
      // zoom towards the selected pin if there is one
      const sel = S.sel[key] && m.pins[S.sel[key]] && on.some(x => x.id === S.sel[key]) ? P(S.sel[key]) : null;
      const s0 = v.s; v.s *= z === "in" ? 1.6 : 1 / 1.6;
      if (sel && z === "in") { v.cx = sel[0]; v.cy = sel[1]; } else { v.s = Math.min(Math.max(v.s, 1), 12); }
    }
    upd();
  });
  pop.addEventListener("click", e => {
    const id = e.target.closest("[data-go]")?.dataset.go; if (!id) return;
    const card = body.querySelector(`.rc-card[data-id="${CSS.escape(id)}"]`); if (!card) return;
    card.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    card.classList.add("rcm-flash"); setTimeout(() => card.classList.remove("rcm-flash"), 1600);
  });
}
// boxes that are already open when this loads
document.querySelectorAll("details.rc[open]").forEach(b => b.dataset.k && b.querySelector(".rc-grid") && window.__rcMap(b, b.dataset.k, (window.__rc && window.__rc.cat[b.dataset.k]) || ""));
return "rcm ok";
