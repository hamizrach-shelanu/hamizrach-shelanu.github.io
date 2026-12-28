// תצוגה קצרה ונוחה (28.12.2026): כרטיסי לינה קצרים, והמדינות גבוה בדף הבית.
if (window.__vwx) return "view again";
window.__vwx = 1;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const st = document.createElement("style"); st.id = "vx-css";
st.textContent = `.rc-card>.hm2-rf~.rc-in>:is(.rc-tag,.rc-n){padding-inline-end:46px}
@media screen{
.gd-lodge.gl:not(.gl-o)>*{display:none}
.gd-lodge.gl:not(.gl-o)>:is(.gd-lodge-top,.gd-lodge-meta,.gl-r){display:flex}
.gd-lodge.gl:not(.gl-o)>:is(.gd-fit,.hm2-over){display:block}
.gd-lodge.gl:not(.gl-o)>.hm2-mk:has([data-mk=bk][aria-pressed=true]){display:flex}
.gd-lodge.gl:not(.gl-o){cursor:pointer}
.gd-lodge.gl:not(.gl-o) .gd-price-pill{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
}
.gl-r{display:flex;align-items:center;gap:7px;margin-top:10px}
.gl-r>*{flex:none;min-height:44px;border-radius:999px;font:inherit;font-size:14.5px!important;font-weight:700;cursor:pointer;white-space:nowrap}
.gl-r .gl-b{display:inline-flex;align-items:center;padding:0 13px!important;margin:0!important;background:#a5431a;color:#fff;text-decoration:none}
@media (max-width:374px){.gl-r .gl-w{display:none}}
.gl-r .gl-s{width:44px;padding:0;border:1px solid #ecd9c2;background:#fff;font-size:18px;filter:grayscale(1);opacity:.85}
.gl-r .gl-s[aria-pressed=true]{filter:none;opacity:1;background:#fff3c4;border-color:#d9a21b}
.gl-r .gl-m{margin-inline-start:auto;border:0;background:none;color:#7a2a10;padding:0 2px}
.gl-r .gd-soc,.gl-o>.gl-r .gl-s,.gl-o>.gd-more>summary,.gl-o>.file-link.gl-dup{display:none}
.gd-lodge.gl.hm2-flash,.gd-lodge.gl.sr-flash{animation:gl-open 1ms}
@keyframes gl-open{from{outline-offset:2px}to{outline-offset:2px}}
html[data-view=guide] .gd-wrap>.gf-bar{grid-template-columns:repeat(3,1fr);padding:0;border:0;background:none;margin:0 0 4px}
html[data-view=guide] .gf-bar button{min-height:56px;padding:7px 4px;align-items:center;justify-content:center;text-align:center;gap:3px}
html[data-view=guide] .gf-bar :is(small,.bt-i){display:none}
html[data-view=guide] .gf-bar button b{font-size:14px;line-height:1.25}
html[data-view=guide] .gf-bar button.vx-dup,html[data-view=guide] .gd-stats.gd-strip{display:none!important}
.rq{margin:0 14px 12px}.rq input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #d9b48a;border-radius:999px;background:#fff;color:#3b2716;font:inherit;font-size:16px;padding:6px 18px}
.rq input::placeholder{color:#7b6852;opacity:1}.rq p{margin:8px 4px 0;font-size:14.5px;color:#5a4632}
.rq-on>.rc-body>:is(.rc-cats,.nr-bar,.rcm,.wy-f),.rc-card.rq-x{display:none!important}
@media print{.rq,.gl-r{display:none!important}}`;
document.head.appendChild(st);

// ---------- כרטיסי לינה ----------
const setL = (l, on) => {
  if (l.classList.contains("gl-o") === on) return;
  l.classList.toggle("gl-o", on); const m = $(":scope>.gl-r .gl-m", l); if (m) { m.textContent = on ? "פחות" : "עוד פרטים"; m.setAttribute("aria-expanded", on); }
  if (on) $$(":scope>details.gd-more", l).forEach(d => { d.open = true; });
};
const lodge = l => {
  const src = $(":scope>.file-link", l) || $(":scope>.gd-cmp a", l), nm = (($("h4", l) || {}).firstChild || {}).textContent || "";
  let r = $(":scope>.gl-r", l);
  if (!r) {
    r = document.createElement("div"); r.className = "gl-r";
    if (src) { const a = document.createElement("a"); a.className = "gl-b"; a.target = "_blank"; a.rel = src.rel || "noopener noreferrer"; const w = (/ב־(.+)$/.exec(src.textContent.trim()) || [])[1] || (src.matches(".gd-cmp a") ? src.textContent.trim() : ""); a.innerHTML = /maps/i.test(w) ? "לפתוח במפה" : w ? `להזמנה<span class="gl-w">&nbsp;ב־${esc(w)}</span>` : "לעמוד המקום"; r.appendChild(a); if (src.matches(".file-link")) src.classList.add("gl-dup"); }
    r.insertAdjacentHTML("beforeend", '<button type="button" class="gl-s">⭐</button><button type="button" class="gl-m" aria-expanded="false">עוד פרטים</button>');
    $(".gl-m", r).setAttribute("aria-label", "עוד פרטים: " + nm); l.appendChild(r); l.classList.add("gl");
  } else if (l.lastElementChild !== r) l.appendChild(r);
  const a = $(".gl-b", r); if (a && src && a.href !== src.href) a.href = src.href;
  const f = $(':scope>.hm2-mk [data-mk="fav"]', l), s = $(".gl-s", r), on = f ? f.getAttribute("aria-pressed") : "false";
  if (s.hidden !== !f) { s.hidden = !f; s.style.display = f ? "" : "none"; }
  if (s.getAttribute("aria-pressed") !== on) { s.setAttribute("aria-pressed", on); s.setAttribute("aria-label", (on === "true" ? "להסיר מהמועדפים: " : "לשמור במועדפים: ") + nm); }
};
const w0 = window.__wayOpen;
window.__wayOpen = e => e.classList.contains("gl") ? setL(e, true) : w0 && w0(e);
document.addEventListener("animationstart", e => { if (e.animationName === "gl-open") setL(e.target, true); }, true);
document.addEventListener("click", e => {
  const t = e.target, l = t.closest && t.closest(".gd-lodge.gl"); if (!l) return;
  if (t.closest(".gl-s")) { const f = $(':scope>.hm2-mk [data-mk="fav"]', l); if (f) f.click(); lodge(l); return; }
  if (t.closest(".gl-m")) { const on = !l.classList.contains("gl-o"); setL(l, on); if (!on && l.getBoundingClientRect().top < 60) l.scrollIntoView({ block: "center", behavior: "auto" }); return; }
  if (!l.classList.contains("gl-o") && !t.closest("a,button,input,select,textarea,label,summary")) setL(l, true);
});

// ---------- חיפוש בהמלצות של היעד ----------
const Q = {}, SY = { "חוף": "חוף וטבע חופים", "אטרקציה": "מה עושים בר ברים הופעות", "מקום ליד": "יום טיול בסביבה", "מסעדה": "אוכל איפה אוכלים מסעדות", "בית קפה": "בתי קפה קפה", "ספא": "עיסוי וספא מסאז׳ סאונה", "כושר": "כושר יוגה חדר כושר", "שוק": "שווקים", "סדנה": "סדנאות" };
const nrm = s => String(s || "").toLowerCase().replace(/[׳״'"’`]/g, "");
const find = r => {
  const k = r.dataset.k, w = nrm(Q[k]).split(/\s+/).filter(Boolean), on = !!w.length, p = $(":scope>.rq p", r); r.classList.toggle("rq-on", on);
  const T = {}; if (on) ((window.__RECS || {})[k] || []).forEach(x => { T[x.id] = nrm([x.n, x.cat, SY[x.cat], x.d, x.c, x.dist].join(" ")); });
  let n = 0; $$(".rc-grid .rc-card[data-id]", r).forEach(c => { const ok = !on || w.every(y => (T[c.dataset.id] || nrm(c.textContent)).includes(y)); c.classList.toggle("rq-x", !ok); if (on && ok && !c.classList.contains("wy-x")) n++; });
  const t = !on ? "" : n === 1 ? "תוצאה אחת" : n ? n + " תוצאות" : "לא מצאנו כאן. אפשר לנסות מילה אחרת."; if (p.textContent !== t) p.textContent = t; if (p.hidden === on) p.hidden = !on;
};
const srch = r => {
  const b = $(":scope>.rc-body", r), k = r.dataset.k; if (!b || !k) return; let q = $(":scope>.rq", r);
  if (!q) {
    q = document.createElement("div"); q.className = "rq"; q.innerHTML = `<input type="search" enterkeyhint="search" autocomplete="off" placeholder="חיפוש: קפה, שקיעה, עיסוי" aria-label="חיפוש בהמלצות של ${esc(k)}"><p role="status" hidden></p>`; b.before(q);
    const i = $("input", q); i.value = Q[k] || "";
    i.addEventListener("input", () => { Q[k] = i.value; const a = $('.rc-cats button[data-c=""]', r); if (i.value.trim() && a && !a.classList.contains("on")) a.click(); find(r); });
    i.addEventListener("keydown", e => { if (e.key === "Enter") i.blur(); });
  }
  if (Q[k]) find(r);
};
const clr = r => { const k = r.dataset.k; if (!Q[k]) return; Q[k] = ""; const i = $(":scope>.rq input", r); if (i) i.value = ""; find(r); };
window.__rqClr = clr;
// מעבר למקום אחר באתר מנקה את החיפוש, כדי שהכרטיס שמגיעים אליו לא יהיה מוסתר
document.addEventListener("click", e => { if (!e.target.closest || !e.target.closest("button,a")) return; $$("details.rc.rq-on").forEach(r => { if (!r.contains(e.target)) clr(r); }); }, true);

// ---------- דף הבית: הכלים בשורה אחת, והמדינות מיד אחריהם ----------
const homeRow = () => {
  const g = $(".gf-bar");
  if (g) $$("button", g).forEach(b => { if (/^בוחרים לינות/.test(($("b", b) || b).textContent.trim()) && !b.classList.contains("vx-dup")) b.classList.add("vx-dup"); });
};
const all = () => { homeRow(); $$(".gd-lodge:not(.ml-card)").forEach(lodge); $$("details.rc").forEach(srch); };
let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; all(); }, 90); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed", "href"] });
all();
return "view ok";
