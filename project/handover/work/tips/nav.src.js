// One menu for the whole site (Talia, 16.12.2026: "סרגל צף של כל האפשרויות שלא משנה איפה אתה בגלילה אפשר לחזור לתפריט ולנווט בקלות").
// A ☰ button lives in the top bar, which already stays on screen while scrolling. It opens a panel with every part of the site,
// grouped: the guide, the countries (and the parts of the open country), before the trip, your trip, on the road.
// Nothing is rebuilt: each item presses the button the site already has, or scrolls to the part (the views module opens what is folded).
if (window.__nav) return "nav again";
window.__nav = 1;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const vw = () => window.__vw;
const vis = el => !!el && el.getClientRects().length > 0;
const st = document.createElement("style"); st.id = "nv-css";
st.textContent = `.nv-btn{flex:none;display:inline-flex;align-items:center;gap:5px;min-height:38px;padding:0 12px;border-radius:999px;border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.14);color:#fff;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;margin-inline-start:6px}
.nv-btn svg{width:18px;height:18px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round}
.nv-btn[aria-expanded=true]{background:#fff;color:#a5431a;border-color:#fff}
.gd-topbar:not(:has(.vw-tabs)) .nv-btn,.nv-solo .nv-btn{border-color:#d9b48a;background:#fff;color:#a5431a}
.nv-solo{position:fixed;top:10px;left:10px;z-index:9990}.nv-solo .nv-btn{box-shadow:0 3px 10px rgba(60,30,10,.18)}
.nv-ov{position:fixed;inset:0;z-index:10000;background:rgba(40,22,10,.28);display:flex;justify-content:center;align-items:flex-start;padding:64px 10px 10px}
.nv-p{direction:rtl;width:min(560px,100%);max-height:calc(100dvh - 80px);overflow:auto;-webkit-overflow-scrolling:touch;background:#fffaf3;border:1px solid #ecd9c2;border-radius:18px;box-shadow:0 14px 40px rgba(60,30,10,.22);padding:12px 14px 14px;color:#3b2716}
.nv-hd{display:flex;align-items:center;justify-content:space-between;margin:0 0 4px}
.nv-hd b{font-size:17px;color:#a5431a}
.nv-x{border:0;background:none;font:inherit;font-size:15px;color:#6b625a;cursor:pointer;min-height:40px;padding:0 6px}
.nv-g{margin:10px 0 0}
.nv-g>h3{margin:0 0 6px;font-size:13px;font-weight:700;color:#8a6a50;letter-spacing:.01em}
.nv-c{display:flex;flex-wrap:wrap;gap:7px}
.nv-c button{min-height:40px;padding:0 13px;border-radius:999px;border:1px solid #e6cfb4;background:#fff;color:#3b2716;font:inherit;font-size:14.5px;cursor:pointer}
.nv-c button:hover{background:#fff1e2}
.nv-c button.on{background:#a5431a;border-color:#a5431a;color:#fff}
.nv-c button.sub{background:#fff6ec;border-style:dashed}
.nv-sub{margin:7px 0 0;padding:8px 10px;border-radius:12px;background:#fff3e6}
.nv-sub>p{margin:0 0 6px;font-size:13px;color:#8a6a50}
.gd-topbar .nv-btn~.pwa-btn,.gd-topbar:has(.nv-btn) .pwa-btn{display:none!important}
@media (max-width:600px){.gd-topbar .nv-btn .nv-t{display:none}.gd-topbar .nv-btn{width:38px;min-height:38px;padding:0;justify-content:center;margin-inline-start:0}}`;
document.head.appendChild(st);

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
// the open country, as the country tabs show it
const curCountry = () => ($(".gd-tabs .gd-tab.is-on") || {}).textContent || "";
let lastCs = ["תאילנד", "לאוס", "וייטנאם", "הפיליפינים", "סרי לנקה", "קמבודיה", "הודו", "יפן"];
// on the journal page there are no country tabs: keep the list from the main page
const countries = () => { const l = $$(".gd-tabs .gd-tab:not(.my-xadd)").map(b => b.textContent.trim()).filter(Boolean); if (l.length) lastCs = l; return lastCs; };
const secByTitle = re => $$("section.acc, section.gd-sec").find(s => re.test(($("h2", s) || {}).textContent || ""));
const toGuide = () => { const v = vw(); if (v && v.view !== "guide") v.setView("guide"); };
const go = el => {
  if (!el) return false;
  try { window.__accOpenEl && el.matches("section.acc,.gd-dest.acc,.ft-box.acc") && window.__accOpenEl(el); } catch (e) {}
  setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  return true;
};
const later = (f, ms = 120) => setTimeout(f, ms);
// wait for something to appear (the site draws parts later, and the journal is a page of its own)
const waitFor = (sel, ms = 4000) => new Promise(res => { const t0 = Date.now(); const k = () => { const el = $(sel); if (el || Date.now() - t0 > ms) res(el); else setTimeout(k, 80); }; k(); });
// the guide lives on the main page; from the journal page go back to it first
const isHome = () => !!$("#gd-countries") || !!$("#mytrip");
async function home() {
  if (isHome()) return;
  const a = $$('a[href="/"]')[0];
  if (a) a.click(); else { history.pushState({}, "", "/"); dispatchEvent(new PopStateEvent("popstate")); }
  await waitFor("#gd-countries, #mytrip");
}
const A = window.__navA = {
  recs: () => window.__shr && window.__shr.hub(),
  top: () => { const r = $("#root"); if (r) r.scrollTo({ top: 0, behavior: "smooth" }); scrollTo({ top: 0, behavior: "smooth" }); },
  choose: () => { toGuide(); go($("#choose")); },
  plan: () => { toGuide(); go($("#plan")); },
  map: () => { toGuide(); const h = $(".rmx-h"); if (h && h.getAttribute("aria-expanded") !== "true") h.click(); go(h || $("#gd-countries")); },
  country: n => { toGuide(); const b = $$(".gd-tabs .gd-tab").find(x => x.textContent.trim() === n); if (b && !b.classList.contains("is-on")) b.click(); later(() => go($("#gd-countries")), 80); },
  part: k => { toGuide(); const b = $$(`.ft-nav button[data-go="${k}"]`).find(vis) || $(`.ft-nav button[data-go="${k}"]`); if (b) b.click(); else go($("#gd-countries")); },
  bt: k => { toGuide(); const b = $(`#bt-hub [data-bt="${k}"]`); if (b) { if (b.getAttribute("aria-expanded") !== "true") b.click(); else go($("#bt-hub")); return; }
    // without the views (old single page): the parts themselves
    const el = k === "visa" ? $(".ft-global") : k === "pack" ? secByTitle(/^מה לארוז/) : k === "cost" ? secByTitle(/הערכה לזוג/) : secByTitle(/בריאות וביטוח/);
    const pf = $(`.pf-bar button[data-k="${k}"]`); if (pf && !pf.classList.contains("on")) pf.click(); go(el || $(".pf-bar")); },
  trip: s => { const v = vw(); if (v) { if (v.view !== "trip") v.setView("trip", true); if (v.view !== "trip") return; if (s) v.setSub(s); later(() => go($("#mytrip"))); } else go($("#mytrip")); },
  quick: q => { const v = vw(); if (v && v.view !== "trip") { v.setView("trip", true); if (v.view !== "trip") return; }
    later(() => { const b = $(`#mytrip .mt-quick [data-q="${q}"]`); if (b) { if (q !== "add" || b.getAttribute("aria-expanded") !== "true") b.click(); if (q === "add") go($("#mytrip .mt-addp")); } else go($(q === "add" ? "#my-add" : "#my-up-" + q)); }); },
  journal: async () => { if ($(".gd-jbar")) return A.top(); const a = $('a[href="/journal"]'); if (a) { a.click(); await waitFor(".gd-jbar"); A.top(); } else go(secByTitle(/לכתוב את הטיול|^יומן/)); },
  book: async () => { if (!$(".bk-btn")) { const a = $('a[href="/journal"]'); if (a) a.click(); } const b = await waitFor(".bk-btn"); if (b) b.click(); },
  expenses: () => go($("#expenses")),
  people: () => go($("#people")),
  ai: () => { const f = $(".ai-fab"); if (f) f.click(); },
  near: () => window.__near && window.__near.nearMe(),
  svc: () => window.__svc && window.__svc.open(),
  docs: () => { const v = vw(); if (v && v.view !== "trip") v.setView("trip", true); if (v && v.setSub) v.setSub("route"); later(() => window.__docs && window.__docs.open()); },
  pwa: () => { const b = $(".pwa-btn"); if (b) b.click(); },
  rec: () => window.__rfOpen && window.__rfOpen()
};
const standalone = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
const PARTS = [["when", "עונה"], ["visa", "ויזה"], ["budget", "תקציב"], ["route", "מסלול"], ["lodge", "יעדים ולינות"], ["faq", "שאלות"]];
const chip = (a, arg, t, cls = "") => `<button type="button" data-a="${a}" data-x="${arg ?? ""}"${cls ? ` class="${cls}"` : ""}>${t}</button>`;
function panelHTML() {
  const cur = curCountry().trim(), cs = countries();
  const ftHere = $$(".ft-nav button[data-go]").map(b => b.dataset.go);
  const parts = PARTS.filter(([k]) => !ftHere.length || ftHere.includes(k));
  return `<div class="nv-hd"><b>לאן הולכים?</b><button type="button" class="nv-x" data-a="close">סגירה ✕</button></div>
<div class="nv-g"><h3>המדריך</h3><div class="nv-c">${chip("top", "", "⬆ לראש העמוד")}${chip("choose", "", "איך בוחרים יעד")}${chip("plan", "", "בונים מסלול")}${$(".rmx-h") ? chip("map", "", "המסלול על המפה") : ""}${$(".pwa-btn") && !standalone() ? chip("pwa", "", "📱 להוסיף למסך הבית") : ""}${window.__rfOpen ? chip("rec", "", "💌 להמליץ על מקום") : ""}</div></div>
<div class="nv-g"><h3>מדינות ולינות</h3><div class="nv-c">${cs.map(n => chip("country", n, n, n === cur ? "on" : "")).join("")}</div>
${cur && parts.length ? `<div class="nv-sub"><p>ב${cur}:</p><div class="nv-c">${parts.map(([k, t]) => chip("part", k, t, "sub")).join("")}</div></div>` : ""}</div>
<div class="nv-g"><h3>לפני הנסיעה</h3><div class="nv-c">${chip("bt", "visa", "ויזה וטיסה")}${chip("bt", "health", "בריאות וביטוח")}${chip("bt", "cost", "כמה זה עולה")}${chip("bt", "pack", "מה לארוז")}</div></div>
<div class="nv-g"><h3>הטיול שלכם</h3><div class="nv-c">${chip("trip", "route", "המסלול וההזמנות")}${window.__docs ? chip("docs", "", "מסמכים וקבלות") : ""}${chip("trip", "favs", "שמורים ⭐")}${window.__shr ? chip("recs", "", "ההמלצות שלי ושל חברים" + (window.__shr.news() ? (window.__shr.news() === 1 ? " · אחת חדשה" : ` · ${window.__shr.news()} חדשות`) : "")) : ""}${chip("trip", "todo", "לשים לב")}${chip("trip", "tools", "כלים")}${chip("quick", "add", "➕ להוסיף הזמנה")}${chip("quick", "sos", "חירום")}${chip("quick", "conv", "מטבע")}${chip("quick", "lang", "משפטים")}</div></div>
<div class="nv-g"><h3>בדרך</h3><div class="nv-c">${window.__svc ? chip("svc", "", "📍 לידי: המלצות, כספומט, מכבסה ועוד") : window.__near ? chip("near", "", "📍 מה לידי עכשיו") : ""}${chip("journal", "", "יומן")}${chip("book", "", "📖 ספר הטיול")}${chip("expenses", "", "מי שילם מה")}${chip("people", "", "מי שהכרנו")}${$(".ai-fab") ? chip("ai", "", "שאלו את העוזר") : ""}</div></div>`;
}
let ov = null, btn = null;
function close(back) { if (!ov) return; ov.remove(); ov = null; if (btn) { btn.setAttribute("aria-expanded", "false"); if (back) btn.focus(); } }
function open() {
  if (ov) return close(true);
  ov = document.createElement("div"); ov.className = "nv-ov";
  ov.innerHTML = `<nav class="nv-p" role="dialog" aria-modal="true" aria-label="תפריט האתר">${panelHTML()}</nav>`;
  document.body.appendChild(ov);
  btn && btn.setAttribute("aria-expanded", "true");
  ov.addEventListener("click", e => {
    if (e.target === ov) return close(true);
    const b = e.target.closest("button[data-a]"); if (!b) return;
    const a = b.dataset.a, x = b.dataset.x; close(false);
    if (a !== "close") (async () => { try { if (!/^(journal|book|ai|pwa|rec)$/.test(a)) await home(); await (A[a] && A[a](x)); } catch (er) {} })();
  });
  const f = $(".nv-c button.on", ov) || $(".nv-c button", ov); f && f.focus({ preventScroll: true });
}
addEventListener("keydown", e => { if (e.key === "Escape" && ov) close(true); });
function place() {
  const top = $(".gd-topbar");
  if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.className = "nv-btn"; btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-label", "תפריט: כל חלקי האתר"); btn.innerHTML = ICON + '<span class="nv-t">תפריט</span>'; btn.onclick = open; }
  if (top) { if (btn.parentElement !== top) { const pw = $(".pwa-btn", top); pw ? pw.before(btn) : top.appendChild(btn); const s = $(".nv-solo"); s && s.remove(); } }
  else if (!btn.isConnected || !btn.parentElement.classList.contains("nv-solo")) { const w = document.createElement("div"); w.className = "nv-solo"; w.appendChild(btn); document.body.appendChild(w); }
}
place();
let t = 0; new MutationObserver(() => { if (t) return; t = requestAnimationFrame(() => { t = 0; if (!btn || !btn.isConnected || (btn.parentElement && btn.parentElement.classList.contains("nv-solo") && $(".gd-topbar"))) place(); }); }).observe(document.body, { childList: true, subtree: true });
window.__navOpen = open; window.__navA = A;
return "nav ok";
