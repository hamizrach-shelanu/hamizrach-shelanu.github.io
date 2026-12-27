// ---------- smooth.js: הכול מופיע בבת אחת, בלי קפיצות ----------
// setTimeout ו־MutationObserver כאן הם רק של הקובץ הזה: אחרי טעינה או לחיצה המשקיפים לא מחכים 150–350 אלפיות זה לזה.
let __smU = Infinity, __smIn = 0, __smLast = performance.now();
const __smHot = () => performance.now() < __smU;
const __smST = window.setTimeout.bind(window), __smMO = window.MutationObserver;
const __smCT = window.clearTimeout.bind(window), __smP = new Set();   // עבודות שהמשקיפים עוד לא סיימו
const setTimeout = (f, ms, ...a) => {
  if (!(__smIn && ms <= 350 && __smHot())) return __smST(f, ms, ...a);
  const id = __smST(() => { __smP.delete(id); __smIn++; try { f(...a); } finally { __smIn--; } }, 0); __smP.add(id); return id;
};
const clearTimeout = id => { __smP.delete(id); __smCT(id); };
const MutationObserver = class extends __smMO { constructor(f) { super(function (m, o) { __smIn++; try { return f.call(this, m, o); } finally { __smIn--; } }); } };
window.__smBusy = () => __smP.size > 0 || performance.now() - __smLast < 30;
// מתי נוספו לאחרונה חלקים לדף
new __smMO(m => { if (m.some(x => x.addedNodes.length && x.target.nodeType === 1 && x.target.closest("#root"))) __smLast = performance.now(); }).observe(document.documentElement, { subtree: true, childList: true });
const __smQuiet = (q, max) => new Promise(res => { const t0 = performance.now(); const k = () => { const n = performance.now(); if (n - t0 >= max || (n - t0 >= q && n - __smLast >= q && !__smP.size)) res(); else __smST(k, 25); }; k(); });
const __smReady = async () => {
  try { window.__u2Place && window.__u2Place(); } catch (e) {}
  await Promise.all([__smQuiet(140, 1800), Promise.race([window.__verP, new Promise(r => __smST(r, 1500))])]);
  __smU = performance.now() + 1500;
};
{ const st = document.createElement("style"); st.id = "sm-css";
  st.textContent = `.sm-h{opacity:0!important}.sm-s{animation:sm-in .16s ease-out}@keyframes sm-in{from{opacity:0}}
[data-smh]>:not([data-smk]){content-visibility:hidden;opacity:0!important}[data-sms]>:not([data-smk]){animation:sm-in .16s ease-out}
.sm-ph{min-height:380px;margin:0 0 12px;border:1px solid #ecd9c2;border-radius:14px;background:#f4efe2}
@media (prefers-reduced-motion:reduce){.sm-s,[data-sms]>*{animation:none!important}}`; document.head.appendChild(st); }
const __smHold = async (els, q, max, until) => {
  const L = els().filter(Boolean); L.forEach(e => e.classList.add("sm-h"));
  const t0 = performance.now(); await __smQuiet(q, max);
  while (until && !until() && performance.now() - t0 < max) await new Promise(r => __smST(r, 30));
  const now = els().filter(Boolean); L.forEach(e => e.classList.remove("sm-h")); now.forEach(e => { e.classList.add("sm-s"); __smST(() => e.classList.remove("sm-s"), 260); });
};
document.addEventListener("click", e => {
  __smU = performance.now() + 2800; const t = e.target; if (!t.closest || !document.documentElement.classList.contains("gd-ready")) return;
  const tab = t.closest(".gd-tab:not(.is-on):not(.my-xadd)");
  if (tab) {
    const y0 = tab.getBoundingClientRect().top;   // לפני שמשהו מוסתר
    const sec = tab.closest("section") || document.getElementById("gd-countries"); let a = tab.parentElement; if (!sec || !sec.contains(a) || a === sec) return;
    while (a.parentElement !== sec) a = a.parentElement;
    for (let n = a; n; n = n.previousElementSibling) n.dataset.smk = "1";   // הכפתורים ומה שמעליהם נשארים
    sec.style.minHeight = sec.offsetHeight + "px"; sec.dataset.smh = "1"; const my = (window.__smTab = {});
    // שורת המדינות נשארת בדיוק מתחת לאצבע גם אם משהו מעליה השתנה. גלילה של המשתמש עוצרת את זה
    const nm = tab.textContent.trim(); let box = sec.parentElement; while (box && !(box.scrollHeight > box.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    box = box || document.scrollingElement; let mv = false; const stop = () => { mv = true; };
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(k => addEventListener(k, stop, { passive: true, once: true }));
    const fix = () => { if (mv || window.__smTab !== my) return; const el = tab.isConnected ? tab : [...document.querySelectorAll(".gd-tab")].find(x => x.textContent.trim() === nm);
      if (el) { const d = el.getBoundingClientRect().top - y0; if (Math.abs(d) > 1) box.scrollBy({ top: d, behavior: "instant" }); } };
    // ResizeObserver רץ אחרי חישוב הפריסה ולפני הציור, כך שהתיקון נכנס באותו פריים
    const ro = window.ResizeObserver ? new ResizeObserver(fix) : null; if (ro) { for (let e = sec; e && e !== box; e = e.parentElement) { ro.observe(e); for (const k of e.children) ro.observe(k); } }
    let end = performance.now() + 300; box.style.overflowAnchor = "none";
    const pin = () => { fix(); if (sec.dataset.smh) end = performance.now() + 300; if (!mv && window.__smTab === my && performance.now() < end) requestAnimationFrame(pin); else { ro && ro.disconnect(); if (window.__smTab === my) box.style.overflowAnchor = ""; } }; requestAnimationFrame(pin);
    __smQuiet(60, 2600).then(() => { if (window.__smTab !== my) return; delete sec.dataset.smh; sec.style.minHeight = ""; sec.dataset.sms = "1"; __smST(() => delete sec.dataset.sms, 260); });
    return; }
  if (t.closest(".gd-dest-head") && window.__rcMapLoad) window.__rcMapLoad();
}, true);
// פתיחת ההמלצות: הרשימה, המרחקים והמפה מופיעים יחד. אם המפה עוד יורדת, שמור לה מקום
document.addEventListener("toggle", e => {
  const r = e.target; if (!r.matches || !r.matches("details.rc") || !r.open || !document.documentElement.classList.contains("gd-ready")) return;
  __smU = performance.now() + 2800; const b = r.querySelector(".rc-body"); if (!b) return;
  let ok = false; const p = window.__rcMapLoad ? Promise.resolve(window.__rcMapLoad()).then(d => { ok = true; return d; }) : null; if (!p) ok = true;
  __smHold(() => [b], 60, 1500, () => ok).then(async () => {
    if (ok || b.querySelector(".rcm")) return;
    const h = document.createElement("div"); h.className = "sm-ph"; (b.querySelector(".nr-bar") || b.querySelector(".rc-cats") || b.firstChild)?.after(h); await p; __smST(() => h.remove(), 0);
  });
}, true);
