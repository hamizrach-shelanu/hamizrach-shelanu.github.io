// נוחות בדרך (טליה, 27.12.2026): כפתורי קפיצה בתוך יעד, סרגל תחתון בטלפון, כרטיסים קצרים וסינון "פתוח עכשיו".
if (window.__way) return "way again";
window.__way = 1;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vis = el => !!el && el.getClientRects().length > 0;
const OH = __OH__;   // id: [דקות מ־UTC, 1 אם השעות בערך, [[ימים 0=ראשון, פתיחה, סגירה בדקות]]]
const MP = __MP__;   // יעדים שיש להם מפה
const st = document.createElement("style"); st.id = "wy-css";
st.textContent = `.wy-j{position:sticky;top:0;z-index:6;display:flex;gap:6px;margin:8px 0 12px;padding:7px 8px;background:#fffdf9;border:1px solid #f0cfa8;border-radius:12px;box-shadow:0 2px 8px rgba(60,30,10,.08)}
.wy-j button{flex:1 1 0;min-height:42px;padding:0 4px;border:1px solid #e6cfb4;border-radius:999px;background:#fff8ee;color:#7a2a10;font:inherit;font-size:15px;font-weight:700;cursor:pointer;white-space:nowrap}
.wy-j button:active{background:#ffe9d1}
.gd-dest:not(.open).acc>.wy-j{display:none}
.wy-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}
.wy-f button{min-height:40px;padding:0 14px;border:1px solid #d9b48a;border-radius:999px;background:#fff;color:#7a2a10;font:inherit;font-size:14.5px;cursor:pointer}
.wy-f .wy-now[aria-pressed=true]{background:#2f6b3a;border-color:#2f6b3a;color:#fff}
.wy-f p{flex-basis:100%;margin:0;font-size:13.5px;color:#5a4632}
.wy-h{font-size:13.5px;font-weight:700;color:#8a3b1c}.wy-h.on{color:#2f6b3a}
.rc-card.wy{cursor:pointer}.rc-card.wy-x{display:none}
.rc-card .wy-b{order:9;margin-inline-start:auto;border:0;background:none;color:#7a2a10;font:inherit;font-size:14px;font-weight:700;min-height:40px;padding:0 6px;cursor:pointer}
.rc-card.wy .rc-links{align-items:center}
.rc-card.wy:not(.wy-o)>img{display:none}
.rc-card.wy:not(.wy-o) .rc-in{gap:3px;padding-bottom:4px}
.rc-card.wy:not(.wy-o) .rc-in>*{display:none}
.rc-card.wy:not(.wy-o) .rc-in>:is(.rc-tag,.rc-n,.rc-m,.rc-near,.wy-h){display:block}
.rc-card.wy:not(.wy-o) .rc-in>.rc-links{display:flex;padding-top:0}
.rc-card.wy:not(.wy-o) .rc-in>:is(.wy-d,.rc-p,.wy-dd){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rc-card.wy:not(.wy-o) .rc-in>:is(.wy-m0,.nr-none){display:none}
.rc-card.wy:not(.wy-o) .rc-links>*{display:none}
.rc-card.wy:not(.wy-o) .rc-links>:is(a:first-child,.wy-b){display:inline-flex;align-items:center;min-height:40px}
.rc-card.wy.rcm-flash,.rc-card.wy.hm2-flash,.rc-card.wy.jm-flash{animation:wy-open 1ms}
@keyframes wy-open{from{outline-offset:2px}to{outline-offset:2px}}
.wy-bar{display:none}
@media (max-width:760px){
.wy-bar{position:fixed;inset:auto 0 0 0;z-index:290;display:flex;direction:rtl;background:#fffdf9;border-top:1px solid #ecd9c2;box-shadow:0 -3px 14px rgba(60,30,10,.12);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
.wy-bar button{flex:1 1 0;min-width:0;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;background:none;color:#5a3a24;font:inherit;font-size:13px;font-weight:700;border-radius:12px;cursor:pointer}
.wy-bar button:active{background:#ffe9d1}
.wy-bar svg{width:23px;height:23px;fill:none;stroke:#a5431a;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.wy-on .ai-fab{display:none!important}
.wy-on .ui-top{bottom:calc(74px + env(safe-area-inset-bottom))}
.wy-on #root{padding-bottom:calc(70px + env(safe-area-inset-bottom))}
.wy-kb .wy-bar{display:none}
.ex-toast,.pp-toast{bottom:calc(76px + env(safe-area-inset-bottom))}
}
@media print{.wy-bar,.wy-j,.wy-f{display:none!important}}
.rcm-off.wy-of{display:block;max-height:4.9em;overflow:hidden;cursor:pointer;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent)}`;
document.head.appendChild(st);

// ---------- הסרגל התחתון ----------
const I = {
  day: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/><circle cx="12" cy="15" r="1.4"/>',
  near: '<path d="M12 21c4.5-4.8 6.8-8.3 6.8-11.2A6.8 6.8 0 0 0 5.2 9.800C5.200 12.700 7.500 16.200 12 21z"/><circle cx="12" cy="9.800" r="2.300"/>',
  find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  star: '<path d="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800L3.500 9.700l5.900-.9z"/>',
  chat: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/>'
};
const wait = (f, ms = 4000) => new Promise(res => { const t0 = Date.now(); const k = () => { const v = f(); if (v || Date.now() - t0 > ms) res(v); else setTimeout(k, 80); }; k(); });
const home = async () => { if ($("#gd-countries") || $("#mytrip")) return; const a = $('a[href="/"]'); if (a) a.click(); await wait(() => $("#gd-countries") || $("#mytrip")); };
const shut = () => { const x = $(".ai-p.on .ai-h button"); if (x) x.click(); const s = $(".sr-ov:not([hidden]) .sr-x"); if (s) s.click(); };
const N = () => window.__navA || {};
const to = (el, ms = [0, 350, 900]) => { if (!el) return; let stop = false; const off = () => { stop = true; }; addEventListener("touchstart", off, { once: true, passive: true }); addEventListener("wheel", off, { once: true, passive: true }); ms.forEach(t => setTimeout(() => { if (!stop && el.isConnected) el.scrollIntoView({ block: "start", behavior: "auto" }); }, t)); };
const ACT = {
  day: async () => { await home(); N().trip && N().trip("route"); const t = await wait(() => vis($("#my-up-today")) && $("#my-up-today")); if (t) { t.open = true; t.style.scrollMarginTop = "70px"; to(t, [200, 600]); } },
  near: () => window.__svc ? window.__svc.open() : N().near && N().near(),
  find: () => window.__srOpen && window.__srOpen("q"),
  star: async () => { await home(); N().trip && N().trip("favs"); const t = await wait(() => vis($("#my-up-hm2f")) && $("#my-up-hm2f")); if (t) { t.open = true; t.style.scrollMarginTop = "70px"; to(t, [200, 600]); } },
  chat: () => { const f = $(".ai-fab"); if (f) f.click(); }
};
const bar = document.createElement("nav"); bar.className = "wy-bar"; bar.setAttribute("aria-label", "ניווט מהיר");
bar.innerHTML = [["day", "היום"], ["near", "לידי"], ["find", "חיפוש"], ["star", "שמורים"], ["chat", "העוזר"]].map(([k, t]) => `<button type="button" data-w="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>${t}</button>`).join("");
bar.addEventListener("click", e => { const b = e.target.closest("button[data-w]"); if (!b) return; shut(); Promise.resolve(ACT[b.dataset.w]()).catch(() => {}); if (b.dataset.w === "find") { const i = $(".sr-ov input"); if (i) i.focus(); } });
document.body.appendChild(bar); document.documentElement.classList.add("wy-on");
// מקלדת פתוחה: הסרגל מתפנה כדי לא להסתיר את מה שכותבים
const typing = e => !!e && e.matches && e.matches("textarea,[contenteditable=true],input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range])");
document.addEventListener("focusin", e => document.documentElement.classList.toggle("wy-kb", typing(e.target)));
document.addEventListener("focusout", () => setTimeout(() => document.documentElement.classList.toggle("wy-kb", typing(document.activeElement)), 120));

// ---------- קפיצה בתוך יעד ----------
const bed = d => { const e = $(":scope > .gd-lodges", d) || $(":scope > .ins-lodge", d); return e && getComputedStyle(e).display === "contents" ? [...e.children].find(vis) || e : e; };
const jump = async (d, k) => {
  if (k === "stay") { const l = bed(d); if (!vis(l)) { const m = $(".my-moreb", d); if (m) m.click(); } return to(vis(l) ? l : d); }
  if (k === "tips") { const u = $(":scope > details.ufl", d); if (u) { u.open = true; to(u); } return; }
  const r = $(":scope > details.rc", d); if (!r) return; r.open = true;
  if (k === "recs") { to(r); return; }
  const m = await wait(() => $(".rcm", r), 6000); to(m || r);
};
const jumps = () => { const nav = $(".ft-nav"); $$(".gd-dest").forEach(d => {
  const r = $(":scope > details.rc", d); if (!r) return;
  let j = $(":scope > .wy-j", d);
  if (!j) {
    const h = $(":scope > .gd-dest-head", d); if (!h) return;
    j = document.createElement("div"); j.className = "wy-j"; j.setAttribute("role", "group"); j.setAttribute("aria-label", "קפיצה בתוך היעד");
    j.addEventListener("click", e => { const b = e.target.closest("button[data-j]"); if (b) { e.stopPropagation(); jump(d, b.dataset.j); } });
    h.after(j);
  }
  const L = [["stay", "לינות", $(":scope > .gd-lodges, :scope > .ins-lodge", d)], ["recs", "המלצות", r], ["map", "מפה", MP.includes(r.dataset.k)], ["tips", "טיפים", $(":scope > details.ufl", d)]].filter(x => x[2]);
  const key = L.map(x => x[0]).join(); if (j.dataset.k !== key) { j.dataset.k = key; j.innerHTML = L.map(([k, t]) => `<button type="button" data-j="${k}">${t}</button>`).join(""); }
  const f = nav, t = f ? getComputedStyle(f).top : "0px", tp = /px$/.test(t) ? t : "0px"; if (j.style.top !== tp) { j.style.top = tp; d.style.setProperty("--wy-t", parseInt(tp) + 66 + "px"); }
}) };
st.textContent += `.gd-dest>.gd-lodges,.gd-dest>.ins-lodge>*,.gd-dest>details.rc,.gd-dest>details.ufl,.gd-dest .rcm{scroll-margin-top:var(--wy-t,66px)}`;

// ---------- פתוח עכשיו ----------
const hm = n => { n %= 1440; if (!n) return "חצות"; return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
const now = (o, t = Date.now()) => {
  const d = new Date(t + o[0] * 6e4), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(), y = (day + 6) % 7;
  for (const [ds, a, b] of o[2]) { if (ds.includes(day) && m >= a && m < b) return { on: true, t: b }; if (b > 1440 && ds.includes(y) && m < b - 1440) return { on: true, t: b }; }
  const nx = o[2].filter(r => r[0].includes(day) && r[1] > m).map(r => r[1]).sort((a, b) => a - b)[0];
  return { on: false, t: nx };
};
window.__wayNow = (id, t) => OH[id] ? now(OH[id], t) : null;
const badge = cd => {
  const o = OH[cd.dataset.id]; if (!o) return; let e = $(".wy-h", cd);
  if (!e) { e = document.createElement("span"); const n = $(".rc-m", cd) || $(".rc-n", cd); if (!n) return; n.after(e); }
  const s = now(o), ap = o[1] ? "בערך " : "", tx = s.on ? `פתוח עכשיו · ${ap}עד ${hm(s.t)}` : s.t != null ? `סגור עכשיו · נפתח ${ap}ב־${hm(s.t)}` : "סגור עכשיו";
  const c = "wy-h" + (s.on ? " on" : ""); if (e.className !== c) e.className = c; if (e.textContent !== tx) e.textContent = tx;
};

// ---------- כרטיסים קצרים ----------
const only = {}, wide = {};
const setO = (cd, on) => { cd.classList.toggle("wy-o", on); const b = $(".wy-b", cd); if (b) { b.textContent = on ? "פחות" : "עוד פרטים"; b.setAttribute("aria-expanded", on); } };
window.__wayOpen = cd => cd.classList.contains("wy") && setO(cd, true);
const dress = (cd, key) => {
  cd.classList.add("wy"); const inn = $(".rc-in", cd); if (!inn) return;
  const d = [...inn.children].find(x => x.tagName === "SPAN" && !x.className); if (d) d.className = "wy-d";
  const m = $(".rc-m", inn); if (m && /^לא מצאנו/.test(m.textContent)) m.classList.add("wy-m0");
  const l = $(".rc-links", inn); if (l && !$(".wy-b", l)) { const b = document.createElement("button"); b.type = "button"; b.className = "wy-b"; b.setAttribute("aria-label", "עוד פרטים: " + (($(".rc-n", inn) || {}).firstChild || {}).textContent); l.appendChild(b); }
  setO(cd, !!wide[key]); badge(cd);
};
const paint = r => {
  const g = $(".rc-grid", r), body = $(".rc-body", r); if (!g || !body) return; const key = r.dataset.k;
  $$(".rc-card[data-id]:not(.wy)", g).forEach(c => dress(c, key));
  const cs = $$(".rc-card[data-id]", g), kn = cs.filter(c => OH[c.dataset.id]), op = kn.filter(c => now(OH[c.dataset.id]).on);
  let f = $(":scope > .wy-f", body);
  if (!f) { f = document.createElement("div"); f.className = "wy-f"; f.innerHTML = '<button type="button" class="wy-now"></button><button type="button" class="wy-all"></button><p hidden></p>'; g.before(f); }
  const on = !!only[key], nb = $(".wy-now", body), ab = $(".wy-all", body), p = $("p", f);
  const set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  nb.hidden = kn.length < 3 && !on; nb.style.display = nb.hidden ? "none" : ""; set(nb, `פתוח עכשיו (${op.length})`); if (nb.getAttribute("aria-pressed") !== String(on)) nb.setAttribute("aria-pressed", on);
  set(ab, wide[key] ? "לקצר את כל הכרטיסים" : "לפתוח את כל הכרטיסים");
  p.hidden = !on; set(p, `${op.length ? "" : "אין כאן מקום שידוע שהוא פתוח כרגע. "}הסינון מראה רק מקומות עם שעות פתיחה ידועות: ${kn.length} מתוך ${cs.length}. לפי השעה ביעד, בלי חגים וסגירות מיוחדות.`);
  const ids = new Set(op.map(c => c.dataset.id));
  cs.forEach(c => { c.classList.toggle("wy-x", on && !ids.has(c.dataset.id)); badge(c); });
  const of = $(".rcm-off", r); if (of && !of.dataset.wy) { of.dataset.wy = 1; of.classList.add("wy-of"); of.title = "לחיצה מראה את הרשימה המלאה"; of.onclick = () => of.classList.toggle("wy-of"); }
  $$(".rcm .pin[data-id]", r).forEach(x => { const v = on && !ids.has(x.dataset.id) ? "none" : ""; if (x.style.display !== v) x.style.display = v; });
};
document.addEventListener("click", e => {
  const t = e.target; if (!t.closest) return;
  const r = t.closest("details.rc"); if (!r) return; const key = r.dataset.k;
  if (t.closest(".wy-now")) { only[key] = !only[key]; paint(r); return; }
  if (t.closest(".wy-all")) { wide[key] = !wide[key]; $$(".rc-card.wy", r).forEach(c => setO(c, wide[key])); paint(r); return; }
  const cd = t.closest(".rc-card.wy"); if (!cd) return;
  if (t.closest(".wy-b")) return setO(cd, !cd.classList.contains("wy-o"));
  if (!cd.classList.contains("wy-o") && !t.closest("a,button,input,select,textarea,label")) setO(cd, true);
});
// הגעה לכרטיס מהמפה, מהחיפוש או מהשמורים: הוא נפתח
document.addEventListener("animationstart", e => { if (e.animationName === "wy-open") { const c = e.target; if (only[(c.closest("details.rc") || {}).dataset?.k] && c.classList.contains("wy-x")) return; setO(c, true); } }, true);
const all = () => { jumps(); $$("details.rc").forEach(r => { if (r.open) paint(r); }); };
let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; all(); }, 90); }).observe(document.body, { subtree: true, childList: true });
document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("details.rc") && e.target.open) paint(e.target); }, true);
setInterval(() => { if (!document.hidden) $$("details.rc[open]").forEach(paint); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) all(); });
all();
return "way ok";
