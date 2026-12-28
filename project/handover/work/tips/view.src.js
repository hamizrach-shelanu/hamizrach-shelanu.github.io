// תצוגה קצרה ונוחה (28.12.2026): כרטיסי לינה קצרים, מסננים בשורה אחת, "הכי שווה כאן", והמדינות גבוה בדף הבית.
if (window.__vwx) return "view again";
window.__vwx = 1;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PK = __PK__;   // יעד: המלצות מובילות. בסיס: ציון וכמות ביקורות, מתחומים שונים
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
.rc-body>.rc-cats,.vf{display:flex;flex-wrap:nowrap;align-items:center;gap:7px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -14px 12px;padding:2px 14px}
.vf::-webkit-scrollbar,.rc-cats::-webkit-scrollbar{display:none}
.vf .rc-cats,.vf .nr-bar,.vf .nr-sorts{display:contents}
.vf :is(button,select){flex:none;min-height:42px;padding:0 14px;white-space:nowrap;border:1px solid #d9b48a;border-radius:999px;font:inherit;font-size:14.5px;cursor:pointer}
.vf button:not(.on):not([aria-pressed=true]){background:#fff;color:#7a2a10}
.vf .wy-now[aria-pressed=true]{background:#2f6b3a;border-color:#2f6b3a;color:#fff}
.vf select{max-width:210px;background:#fff;color:#3b2716}
.vf b,.vf .nr-msg{flex:none;font-size:14px;color:#7a2a10;white-space:nowrap}.vf .nr-msg:empty{display:none}
.rc-body>.nr-bar,.rc-body>.wy-f>button{display:none}.wy-f:not(:has(>p:not([hidden]))){display:none}
.tp{margin:0 0 14px}.gd-dest:not(.open).acc>.tp{display:none}
.tp h4{margin:0 0 8px;font-size:17px;color:#7a2a10}
.tp div{display:flex;gap:9px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;scroll-snap-type:x proximity;padding:2px 0 4px}
.tp div::-webkit-scrollbar{display:none}
.tp button{flex:0 0 172px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:start;padding:11px 12px;border:1px solid #ecd9c2;border-radius:14px;background:#fffdf8;color:#3b2716;font:inherit;cursor:pointer}
.tp button:active{background:#ffe9d1}
.tp small{font-size:12.5px;color:#8a5a3a}.tp b{font-size:15.5px;line-height:1.3;overflow-wrap:anywhere}
.tp i{font-style:normal;font-size:13px;font-weight:700;color:#7a4f00!important}
.tp span{font-size:13px;line-height:1.4;color:#5a4632;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
html[data-view=guide] .gd-wrap>.gf-bar{grid-template-columns:repeat(3,1fr);padding:0;border:0;background:none;margin:0 0 4px}
html[data-view=guide] .gf-bar button{min-height:56px;padding:7px 4px;align-items:center;justify-content:center;text-align:center;gap:3px}
html[data-view=guide] .gf-bar :is(small,.bt-i){display:none}
html[data-view=guide] .gf-bar button b{font-size:14px;line-height:1.25}
html[data-view=guide] .gf-bar button.vx-dup,html[data-view=guide] .gd-stats.gd-strip{display:none!important}
@media print{.gl-r,.tp,.vf{display:none!important}}`;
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

// ---------- מסננים בשורה אחת ----------
const pos = {};
const row = r => {
  const b = $(":scope>.rc-body", r), g = b && $(":scope>.rc-grid", b); if (!g) return; const k = r.dataset.k;
  let v = $(":scope>.vf", b);
  const cats = $(":scope>.rc-cats", b), nr = $(":scope>.nr-bar", b), nw = $(":scope>.wy-f>.wy-now", b), al = $(":scope>.wy-f>.wy-all", b);
  if (!v) {
    if (!cats && !nr && !nw) return;
    v = document.createElement("div"); v.className = "vf"; v.setAttribute("role", "group"); v.setAttribute("aria-label", "סינון וסדר");
    b.prepend(v); v.addEventListener("scroll", () => { pos[k] = v.scrollLeft; }, { passive: true });
  }
  if (cats) v.append(cats); if (nr) v.append(nr); if (nw) v.prepend(nw); if (al) v.append(al);
  // הסדר הקבוע: פתוח עכשיו, סוגים, סדר ומרחק, פתיחת כל הכרטיסים
  const want = [".wy-now", ".rc-cats", ".nr-bar", ".wy-all"].map(s => $(":scope>" + s, v)).filter(Boolean); if (want.some((x, i) => v.children[i] !== x)) want.forEach(x => v.appendChild(x));
  if (cats && pos[k]) v.scrollLeft = pos[k];
};

// ---------- הכי שווה כאן ----------
const CN = { "חוף": "חוף וטבע", "אטרקציה": "מה עושים", "מקום ליד": "יום טיול", "מסעדה": "אוכל", "ספא": "עיסוי וספא", "כושר": "כושר ויוגה" };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rate = r => { const v = (window.__RVD || {})[r.id]; if (v) return `⭐ ${v[0]} · ${v[1].toLocaleString("en-US")} ביקורות`; const m = /(\d\.\d)\D{1,4}([\d,]+)/.exec(r.m || ""); return m ? `⭐ ${m[1]} · ${m[2]} ביקורות` : ""; };
const top = d => {
  const r = $(":scope>details.rc", d), j = $(":scope>.wy-j", d); if (!r || !j) return;
  const k = r.dataset.k; let t = $(":scope>.tp", d); if (t && t.dataset.k === k) { if (j.nextElementSibling !== t) j.after(t); return; } if (t) t.remove();
  const L = (PK[k] || []).map(id => ((window.__RECS || {})[k] || []).find(x => x.id === id)).filter(Boolean); if (L.length < 2) return;
  t = document.createElement("section"); t.className = "tp"; t.dataset.k = k;
  t.innerHTML = `<h4>הכי שווה כאן</h4><div>${L.map(x => `<button type="button" data-id="${esc(x.id)}"><small>${esc(CN[x.cat] || x.cat)}</small><b><bdi>${esc(x.n)}</bdi></b><i>${rate(x)}</i><span>${esc(x.d)}</span></button>`).join("")}</div>`;
  j.after(t);
};
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest(".tp button"); if (!b) return; e.stopPropagation();
  const r = $(":scope>details.rc", b.closest(".gd-dest")); if (!r) return;
  if (window.__rcFill) window.__rcFill(r); r.open = true;
  const t0 = Date.now(); let c; while (Date.now() - t0 < 5000 && !((c = $(`.rc-card[data-id="${CSS.escape(b.dataset.id)}"]`, r)) && c.classList.contains("wy") && !$(".sm-h", r) && !r.closest(".sm-h"))) await new Promise(s => window.setTimeout(s, 60));
  if (!c) return; window.__wayOpen(c); let stop = false; const off = () => { stop = true; }; ["touchstart", "wheel"].forEach(n => addEventListener(n, off, { once: true, passive: true }));
  [0, 350, 900].forEach(ms => window.setTimeout(() => { if (!stop && c.isConnected) c.scrollIntoView({ block: "center", behavior: "auto" }); }, ms));
  c.classList.add("hm2-flash"); window.setTimeout(() => c.classList.remove("hm2-flash"), 1800);
});

// ---------- דף הבית: הכלים בשורה אחת, והמדינות מיד אחריהם ----------
const homeRow = () => {
  const g = $(".gf-bar");
  if (g) $$("button", g).forEach(b => { if (/^בוחרים לינות/.test(($("b", b) || b).textContent.trim()) && !b.classList.contains("vx-dup")) b.classList.add("vx-dup"); });
};
const all = () => { homeRow(); $$(".gd-lodge:not(.ml-card)").forEach(lodge); $$(".gd-dest").forEach(top); $$("details.rc[open]").forEach(row); };
let t = 0; new MutationObserver(() => { if (!t) t = setTimeout(() => { t = 0; all(); }, 90); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed", "href"] });
all();
return "view ok";
