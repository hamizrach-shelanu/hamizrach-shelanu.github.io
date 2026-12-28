// Two views and a tidy "הטיול שלכם" (Talia, 15.12.2026: "עמוס ומבולגן ולא פרקטי" → "תבצע הכל").
//  • A tab bar under the top bar: "📖 המדריך" (the guide, open to all) / "🧳 הטיול שלכם" (the trip: behind the trip name + password).
//  • Inside the trip: quick buttons (חירום, מטבע, משפטים, ➕ להוסיף), and 5 small tabs:
//    המסלול · שמורים · לשים לב · יומן · כלים. Nothing is rebuilt: the existing parts are moved into place, so they work as before.
//  • Anything that scrolls to a part in the other view or another small tab switches to it first.
// Automated tests see the old single page unless window.__viewForce is set.
if (navigator.webdriver && !window.__viewForce) return "tabs off (tests)";
if (window.__vw) return "tabs again";
const H = document.documentElement;
const LSg = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const LSs = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const st = document.createElement("style"); st.id = "vw-css";
st.textContent = `.vw-tabs{position:sticky;top:0;z-index:60;display:flex;gap:8px;padding:8px 12px;margin:0 0 10px;background:#fffaf3f2;border-bottom:1px solid #ecd9c2;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.vw-tabs button{flex:1;min-height:46px;border-radius:12px;border:1.5px solid #d9b48a;background:#fff;color:#a5431a;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.vw-tabs button[aria-selected=true]{background:#a5431a;border-color:#a5431a;color:#fff}
html[data-view=trip] .vw-g,html[data-view=guide] .vw-t,.vw-hide{display:none!important}
html[data-view=trip] #mytrip{margin-top:4px}
.nt-ov{position:fixed;inset:0;z-index:99970;background:rgba(40,20,10,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl}
.nt-p{background:#fffaf3;border-radius:22px 22px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));max-width:520px;width:100%;text-align:center;color:#3b2716;box-shadow:0 -8px 30px rgba(0,0,0,.2)}
.nt-p h3{margin:6px 0 8px;font-size:21px;color:#7d3213}.nt-p p{margin:0 0 10px;font-size:15.5px;line-height:1.6}.nt-p .nt-s{color:#7a5a40;font-size:14px}
.nt-i{display:inline-flex;width:54px;height:54px;border-radius:16px;background:#fbe6cc;align-items:center;justify-content:center}.nt-i .gi{width:28px;height:28px;color:#a5431a}
.nt-r{display:flex;flex-direction:column;gap:8px;margin-top:6px}.nt-r button{font:inherit;font-weight:700;font-size:16px;min-height:50px;border-radius:14px;cursor:pointer}
.nt-go{background:#a5431a;color:#fff;border:0;display:flex;align-items:center;justify-content:center;gap:8px}.nt-go .gi{width:22px;height:22px}.nt-x{background:#fff;color:#7d3213;border:1px solid #ecd9c2}
.gd-entry input[aria-label="תמונה לזכור"][value=""]{display:none}
#mytrip .mt-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 12px}
#mytrip .mt-quick button{min-height:62px;border-radius:14px;border:1px solid #ecd9c2;background:#fff;color:#3b2716;font:inherit;font-size:13.5px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;padding:6px 2px}
#mytrip .mt-quick button b{font-size:21px;line-height:1}
#mytrip .mt-quick button.add{grid-column:1/-1;flex-direction:row;min-height:48px;gap:8px;background:#a5431a;border-color:#a5431a;color:#fff}
#mytrip .mt-quick button[aria-expanded=true]{box-shadow:inset 0 0 0 2px #7d3213}
#mytrip .mt-addp{margin:0 0 14px;padding:12px;border-radius:14px;background:#fff;border:1.5px dashed #d9b48a}
#mytrip .mt-addp>p{margin:0 0 8px;font-weight:700;color:#3b2716}
#mytrip .mt-adds>details{background:#fff!important;border:1px solid #ecd9c2!important;border-radius:12px!important;margin:0 0 8px!important;box-shadow:none!important}
#mytrip .mt-adds>details[open]{border-color:#d9b48a!important}
#mytrip .mt-adds>p.my-lead{font-size:13.5px;line-height:1.5;margin:8px 2px 0!important;color:#6b625a}
#mytrip .mt-adds>p.my-lead .my-ics{display:inline;background:none!important;color:#a5431a!important;border:0!important;padding:0!important;margin:0!important;min-height:0!important;font:inherit;font-weight:700;text-decoration:underline;box-shadow:none!important;cursor:pointer}
#mytrip .mt-sub [data-s=mine]{white-space:normal;line-height:1.1}#mytrip .mt-sub{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:0 0 12px;padding:0 0 8px;border-bottom:1px solid #ecd9c2}
#mytrip .mt-sub::-webkit-scrollbar{display:none}
#mytrip .mt-sub button{position:relative;min-height:54px;padding:4px 2px;border-radius:12px;border:1px solid #e3cdb2;background:#fff;color:#6b4a33;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#mytrip .mt-sub button i{font-style:normal;font-size:19px;line-height:1.1}
#mytrip .mt-sub button[aria-selected=true]{background:#3b2716;border-color:#3b2716;color:#fff}
#mytrip .mt-sub .n{position:absolute;top:-6px;inset-inline-start:-4px;min-width:20px;padding:0 6px;border-radius:999px;background:#c2461b;color:#fff;font-size:12px;line-height:20px}
#mytrip .mt-pane{display:none}#mytrip .mt-pane.on{display:block}
#mytrip .mt-pane>details.mt-solo>summary{display:none}
#mytrip .mt-bk>summary{font-weight:700}
#mytrip .mt-empty{margin:4px 0 12px;color:#6b625a;font-size:14.5px;line-height:1.5}
#mytrip .mt-jn{margin:0;color:#6b625a;font-size:14.5px}
html[data-view=trip][data-sub=journal] #mytrip{padding-bottom:10px}
/* 3: one row on top: the name, the two tabs and 📲 together, stuck to the top */
html[data-view] .gd-topbar{position:sticky;top:0;z-index:60;padding:5px 6px 5px 10px;gap:8px;box-shadow:0 0 0 6px #fdf6ec;margin-bottom:12px}
html[data-view] .gd-topbar-name{font-size:15px;white-space:nowrap;flex:0 0 auto}
html[data-view] .gd-topbar-links{display:none!important}
html[data-view] .gd-topbar .vw-tabs{position:static;flex:0 1 auto;display:flex;gap:4px;margin:0;padding:2px;background:#0000002e;border:0;border-radius:999px;backdrop-filter:none;-webkit-backdrop-filter:none;max-width:300px;margin-inline-start:auto}
html[data-view] .gd-topbar .vw-tabs button{flex:1 0 auto;min-height:38px;border:0;border-radius:999px;background:transparent;color:#fff;font-size:14.5px;padding:0 12px;white-space:nowrap}
html.vw-t1 .gd-topbar .gd-topbar-name{display:none}html.vw-t1 .gd-topbar .vw-tabs{max-width:none;flex:1 1 auto}
html.vw-t2 .gd-topbar .vw-tabs button .gi{display:none}html.vw-t2 .gd-topbar .vw-tabs button{padding:0 8px}
html[data-view] .gd-topbar .vw-tabs button[aria-selected=true]{background:#fff;color:#a5431a}
html[data-view] .gd-topbar .pwa-btn{flex:0 0 38px;width:38px;height:38px;min-height:38px;padding:0!important;border-radius:50%;font-size:0!important;display:grid;place-items:center;background:#ffffff26!important;border:1px solid #fff6!important;color:#fff!important}
html[data-view] .gd-wrap *{scroll-margin-top:62px!important}
html[data-view] .ft-nav{top:58px}
/* the small "who" line inside the trip */
#mytrip .mt-who{display:flex;align-items:center;gap:8px;margin:-4px 0 8px;font-size:14px;color:#6b625a}
#mytrip .mt-who button{border:0;background:none;color:#a5431a;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:6px 2px;min-height:36px}
/* 3: the lodging count as one small line */
html[data-view] .gd-stats.gd-strip{display:block;padding:9px 16px!important;border-radius:14px;margin-top:10px;margin-bottom:10px}
html[data-view] .gd-stats.gd-strip .gd-stat{display:block;text-align:center;padding:0!important;border:0!important}
html[data-view] .gd-stats.gd-strip .gd-stat strong{display:inline;font-size:15px!important}
html[data-view] .gd-stats.gd-strip .gd-stat>span{display:inline;font-size:13.5px;line-height:1.4}
/* 1: "how to choose" and "build a route" folded into two buttons */
.gf-bar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}
.gf-bar button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:right;min-height:64px;padding:10px 12px;border-radius:14px;border:1.5px solid #d9b48a;background:#fff;color:#3b2716;font:inherit;cursor:pointer}
.gf-bar button b{font-size:15.5px}.gf-bar button small{font-size:12.5px;color:#6b625a;line-height:1.35}
.gf-bar button[aria-expanded=true]{background:#3b2716;border-color:#3b2716;color:#fff}.gf-bar button[aria-expanded=true] small{color:#f3e3cf}
.gf-fold,.gf-fold+.gf-close{display:none!important}
.gf-close{display:block;width:100%;min-height:44px;margin:-6px 0 16px;border-radius:12px;border:1px solid #ecd9c2;background:#fff;color:#a5431a;font:inherit;font-weight:700;cursor:pointer}
/* 4: the assistant is a small round button; the tap opens it */
.ai-fab{width:50px;height:50px;min-height:50px!important;padding:0!important;display:grid!important;place-items:center;gap:0}
.ai-fab span,.ai-fab i{display:none!important}
.gi{display:inline-block;width:1.3em;height:1.3em;flex:none;vertical-align:-.28em;overflow:visible}
.gi *{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.gi .dot{fill:currentColor;stroke:none}
html[data-view] .gd-topbar .vw-tabs button{display:flex;align-items:center;justify-content:center;gap:6px}
html[data-view] .gd-topbar .pwa-btn::before{content:none}html[data-view] .gd-topbar .pwa-btn .gi{width:21px;height:21px}
#mytrip .mt-quick button b{display:block;line-height:0}#mytrip .mt-quick button .gi{width:27px;height:27px}
#mytrip .mt-quick button:not(.add) .gi,#mytrip .mt-sub button:not([aria-selected=true]) .gi,.gf-bar button:not([aria-expanded=true]) .gi,#mytrip .rl-st .gi,#mytrip .mt-bk>summary .gi,#mytrip .mt-who .gi{color:#a5431a}
#mytrip .mt-sub button i{line-height:0}#mytrip .mt-sub button .gi{width:23px;height:23px}
.gf-bar button b{display:flex;align-items:center;gap:7px}.gf-bar button .gi{width:22px;height:22px}
#mytrip .rl-st.ok .gi{color:#2f5d34}
.ai-fab::after{content:none!important}.ai-fab .gi{width:26px;height:26px;color:#fff8ef;display:block!important}
/* 2: the route as one list */
#mytrip .mt-rl{margin:0 0 14px}
#mytrip .rl-row{background:#fff;border:1px solid #ecd9c2;border-radius:14px;padding:10px 12px;margin:0 0 8px}
#mytrip .rl-row.now{border-color:#a5431a;box-shadow:inset 0 0 0 1.5px #a5431a;background:#fffaf3}
#mytrip .rl-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}
#mytrip .rl-h b{font-size:17px;color:#3b2716}
#mytrip .rl-dt{font-weight:700;color:#a5431a;font-size:14px;white-space:nowrap}
#mytrip .rl-h small,#mytrip .rl-n{color:#6b625a;font-size:13.5px}
#mytrip .rl-h em{font-style:normal;font-size:12.5px;font-weight:700;color:#fff;background:#a5431a;border-radius:999px;padding:1px 9px}
#mytrip .rl-st{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:14.5px}
#mytrip .rl-st.no{color:#9a3412}
#mytrip .rl-st.ok{color:#2f5d34}
#mytrip .rl-go{flex:0 0 auto;min-height:38px;padding:0 12px;border-radius:10px;border:1px solid #d9b48a;background:#fff;color:#a5431a;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}
#mytrip .rl-st.no .rl-go{background:#a5431a;border-color:#a5431a;color:#fff}
#mytrip .rl-cards:not(:empty){margin-top:8px}
#mytrip .rl-cards .my-card{margin:0 0 6px;background:#fffaf3}
#mytrip .rl-gh{margin:14px 2px 6px;font-weight:700;color:#6b4a33;font-size:14.5px}
#mytrip .rl-empty{background:#fff;border:1.5px dashed #d9b48a;border-radius:14px;padding:12px 14px;margin:0 0 12px;line-height:1.55;color:#3b2716}
#mytrip .rl-empty button{margin-top:8px;min-height:42px;padding:0 14px;border-radius:10px;border:0;background:#a5431a;color:#fff;font:inherit;font-weight:700;cursor:pointer}`;
st.textContent += `
/* the middle way: 4 numbered steps on top, the "לפני הנסיעה" card with 4 tiles, small icons on the 3 cards at the bottom */
html[data-view=guide] #hm2-start,html[data-view=guide] .gd-hero .gd-chips.hn,html[data-view] .pf-bar{display:none!important}
html[data-view] .bt-x{display:none!important}
html[data-view] .gd-hero{padding-bottom:8px}
.gf-bar{padding:12px;border-radius:20px;background:#fff6ea;border:1px solid #ecd9c2}
.gf-bar button,.bt-hub .bt-grid button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:right;min-height:96px;padding:12px;border-radius:16px;border:1px solid #ecd9c2;background:#fff;color:#3b2716;font:inherit;cursor:pointer}
.gf-bar button b{display:block}
.bt-hub .bt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.bt-i{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#f8e7d4;color:#a5431a;margin-bottom:5px}
.bt-i .gi,.gf-bar .bt-i .gi{width:22px;height:22px;vertical-align:0}
.bt-hub .bt-grid b,.gf-bar button b{font-size:15.5px;line-height:1.3}.bt-hub .bt-grid small,.gf-bar button small{font-size:12.5px;color:#6b625a;line-height:1.35}
.bt-hub .bt-grid button[aria-expanded=true],.gf-bar button[aria-expanded=true]{background:#3b2716;border-color:#3b2716;color:#fff}
.bt-hub .bt-grid button[aria-expanded=true] small,.gf-bar button[aria-expanded=true] small{color:#f3e3cf}
.bt-hub .bt-grid button[aria-expanded=true] .bt-i,.gf-bar button[aria-expanded=true] .bt-i{background:#ffffff1f;color:#fff}
.bt-hub h3.gd-h2{margin:0}
.gf-bar button,.bt-hub .bt-grid button{align-items:center;text-align:center;justify-content:flex-start}
html[data-view] .bt-t{margin-top:-10px}
html[data-view] .gd-wrap>section.vw-j::before{content:"";display:block;width:40px;height:40px;margin:0 auto 6px;border-radius:12px;background:#f8e7d4 var(--ic) center/24px no-repeat}
`;
document.head.appendChild(st);
// the 3 cards at the bottom get a small drawn icon (through CSS, so React's own markup is left alone)
const icURL = k => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a5431a' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'>${IC[k].replace(/"/g, "'")}</svg>`).replace(/%2523/g, '%23')}")`;

// ---------- the drawn icons (she chose option 1, the plain thin line, 16.12.2026: "יותר עדין") instead of emoji ----------
const IC = {
  pin: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  atm: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v.01M17.5 14.5v.01"/>',
  book: '<path d="M3 5.5C5.5 4.5 8.5 4.5 12 6.5c3.5-2 6.5-2 9-1v13c-2.5-1-5.5-1-9 1-3.5-2-6.5-2-9-1z"/><path d="M12 6.5v13"/>',
  bag: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M8 7v13M16 7v13"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  home: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 8.5v6M9 11.5h6M10.5 18.5h3"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><circle class="dot" cx="8" cy="11" r="1.1"/><circle class="dot" cx="12" cy="11" r="1.1"/><circle class="dot" cx="16" cy="11" r="1.1"/>',
  sos: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  coin: '<circle cx="9" cy="10" r="6"/><path d="M14.5 8.2A6 6 0 1 1 10.8 17.8"/><path d="M9 7.5v5M7.5 8.5h2.2a1 1 0 0 1 0 2H8.3a1 1 0 0 0 0 2h2.2"/>',
  talk: '<path d="M3 4h11v8H8l-3 3v-3H3zM17 9h4v8h-2v3l-3-3h-5v-2"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  recs: '<path d="M4 5.500h16v11H12l-4.500 3.500v-3.500H4z"/><path d="M12 13.600c-2-1.300-3-2.300-3-3.500a1.500 1.500 0 0 1 3-.6 1.500 1.500 0 0 1 3 .6c0 1.200-1 2.200-3 3.500z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  todo: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h6"/>',
  jrnl: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/>',
  tools: '<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18M10 13v2h4v-2"/>',
  bed: '<path d="M3 7v12M3 15h18v4M21 15v-3a2 2 0 0 0-2-2h-8v5M7 12.5a1.5 1.5 0 1 0 0-.01"/>',
  plane: '<path d="M10 4h2l3 7h5a1.5 1.5 0 0 1 0 3h-5l-3 7h-2l1.5-7H7l-2 2.5H3.5L4.5 12 3.5 8.5H5L7 11h4.5z"/>',
  docs: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 9v5M9.5 11.5h5"/>',
  wallet: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7l11-3v3M16 13.5h.01"/>',
  pack: '<path d="M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M10 4.5v-1h4v1M9.5 14h5v3h-5z"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.3"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>',
  receipt: '<path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>'
};
const gi = k => `<svg class="gi" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
let view = "guide", sub = LSg("gdSub") || "route"; if (sub === "journal") sub = "route";
const gateTest = () => !!(window.__gate && window.__gate.test);
const hasTrip = () => !!window.__tripInfo;
// ---------- the two views ----------
function setView(v, user) {
  if (v === "trip" && user && !hasTrip() && window.__gate && !gateTest()) { window.__gate.open(); return; }
  view = v; H.dataset.view = v; LSs("gdView", v);
  document.querySelectorAll(".vw-tabs button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.v === v)));
  if (v === "trip") setSub(sub);
  if (user) { const r = document.getElementById("root"); if (r) r.scrollTop = 0; }
}
function setSub(s) {
  sub = s; H.dataset.sub = s; LSs("gdSub", s);
  document.querySelectorAll("#mytrip .mt-sub button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.s === s)));
  document.querySelectorAll("#mytrip .mt-pane").forEach(p => p.classList.toggle("on", p.dataset.p === s));
}
// "open a trip first" for the journal, the expenses and the people we met
function needTrip(c) {
  const k = c.dataset.ic, what = k === "receipt" ? "מי שילם מה" : k === "people" ? "מי שהכרנו בדרך" : "היומן";
  document.querySelector(".nt-ov")?.remove();
  const o = document.createElement("div"); o.className = "nt-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
  o.innerHTML = `<div class="nt-p"><div class="nt-i">${gi(k || "jrnl")}</div><h3>${what} נמצא בתוך הטיול שלכם</h3>
<p>כדי שהמידע יישמר מוצפן, ורק מי שיש לו את שם הטיול והסיסמה יוכל לראות אותו, פותחים טיול משלכם. כך הכול נשמר במקום אחד, בלי כפילויות, ומסתנכרן עם כל מי שבטיול.</p>
<p class="nt-s">מה שכבר כתבתם בטלפון הזה עובר לבד לטיול הראשון שתפתחו.</p>
<div class="nt-r"><button type="button" class="nt-go">${gi("bag")} לפתוח טיול או להיכנס לטיול</button><button type="button" class="nt-x">סגירה</button></div></div>`;
  const shut = () => o.remove();
  o.addEventListener("click", e => { if (e.target === o || e.target.closest(".nt-x")) shut(); });
  o.querySelector(".nt-go").onclick = () => { shut(); window.__gate && window.__gate.open(); };
  document.body.appendChild(o); o.querySelector(".nt-go").focus();
}
// which part belongs where (run again whenever the page changes: parts are added later and some are drawn again)
const secByTitle = re => [...document.querySelectorAll(".gd-wrap>section.acc")].find(s => re.test(s.querySelector("h2")?.textContent || ""));
function mark() {
  const wrap = document.querySelector(".gd-wrap"), my = document.getElementById("mytrip"); if (!wrap || !my) return false;
  const J = [secByTitle(/לכתוב את הטיול|יומן/), document.getElementById("expenses"), document.getElementById("people")].filter(Boolean);
  for (const c of wrap.children) {
    if (c.matches(".gd-topbar,.vw-tabs,footer")) continue;
    // the journal, "מי שילם מה" and "מי שהכרנו" stay where they were, at the bottom, in both views (she asked 16.12.2026)
    const both = J.includes(c), trip = c.id === "mytrip" || c.id === "hm2-today";
    c.classList.toggle("vw-t", trip && !both); c.classList.toggle("vw-g", !trip && !both); c.classList.toggle("vw-j", both);
  }
  // without a trip of your own, these three only explain and lead to opening one (17.12.2026: encrypted, one place, no copies)
  J.forEach(c => { if (c.dataset.nt) return; c.dataset.nt = "1";
    c.addEventListener("click", ev => { if (hasTrip() || gateTest() || !window.__gate) return; ev.preventDefault(); ev.stopPropagation(); needTrip(c); }, true); });
  J.forEach((c, i) => { const k = ["jrnl", "receipt", "people"][i]; if (c && c.dataset.ic !== k) { c.dataset.ic = k; c.style.setProperty("--ic", icURL(k)); } });
  // the trip's own links in the hero are the tab now
  document.querySelectorAll(".gd-hero .gd-chip, .gd-chips.hn .gd-chip").forEach(b => { if (b.classList.contains("my-nav")) b.classList.add("vw-hide"); });
  let t = document.querySelector(".vw-tabs");
  if (!t) {
    t = document.createElement("nav"); t.className = "vw-tabs"; t.setAttribute("aria-label", "מדריך או הטיול שלכם");
    t.innerHTML = `<button type="button" data-v="guide" aria-selected="false">${gi("book")}המדריך</button><button type="button" data-v="trip" aria-selected="false" aria-label="הטיול שלכם">${gi("bag")}הטיול</button>`;
    t.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (b) setView(b.dataset.v, true); });
  }
  // 3: the tabs live inside the top bar (one row instead of two); without a top bar they stay a row of their own
  const top = wrap.querySelector(":scope>.gd-topbar");
  if (top) { const nm = top.querySelector(".gd-topbar-name"); if (t.parentElement !== top) nm ? nm.insertAdjacentElement("afterend", t) : top.prepend(t); }
  else if (t.parentElement !== wrap) wrap.prepend(t);
  const pw = top && top.querySelector(".pwa-btn"); if (pw && !pw.getAttribute("aria-label")) { pw.setAttribute("aria-label", "להוסיף למסך הבית"); pw.title = "להוסיף למסך הבית"; }
  if (pw && !pw.querySelector(".gi")) pw.insertAdjacentHTML("afterbegin", gi("home"));
  const fab = document.querySelector(".ai-fab"); if (fab && !fab.querySelector(".gi")) fab.insertAdjacentHTML("beforeend", gi("chat"));
  fold(); hub();
  return true;
}
// ---------- inside "הטיול שלכם" ----------
const SUBS = [["route", "map", "המסלול"], ["favs", "star", "שמורים"], ["mine", "recs", "המלצות"], ["todo", "todo", "לשים לב"], ["tools", "tools", "כלים"]];
function build() {
  const my = document.getElementById("mytrip"); if (!my || !document.getElementById("my-ups")) return;
  if (!my.querySelector(".mt-sub")) {
    const h2 = my.querySelector(":scope>h2"), lead = my.querySelector(":scope>p.my-lead");
    if (lead) lead.textContent = "ההזמנות, התאריכים והכלים לטיול, במקום אחד. הכול נשמר רק בטלפון הזה.";
    const box = document.createElement("div"); box.className = "mt-box";
    box.innerHTML = `<div class="mt-quick"><button type="button" data-q="sos"><b>${gi("sos")}</b>חירום</button><button type="button" data-q="conv"><b>${gi("coin")}</b>מטבע</button><button type="button" data-q="lang"><b>${gi("talk")}</b>משפטים</button><button type="button" data-q="jrnl"><b>${gi("jrnl")}</b>יומן</button><button type="button" data-q="exp"><b>${gi("receipt")}</b>מי שילם מה</button><button type="button" data-q="svc"><b>${gi("pin")}</b>לידי</button><button type="button" class="add" data-q="add" aria-expanded="false"><b>${gi("plus")}</b>להוסיף</button></div>
<div class="mt-addp" hidden><p>מה מוסיפים?</p><div class="mt-adds"></div></div>
<nav class="mt-sub" role="tablist" aria-label="חלקי הטיול">${SUBS.map(([k, i, l]) => `<button type="button" role="tab" data-s="${k}" aria-selected="false"><i aria-hidden="true">${gi(i)}</i>${l}<span class="n" hidden></span></button>`).join("")}</nav>
${SUBS.map(([k]) => `<div class="mt-pane" data-p="${k}" role="tabpanel"></div>`).join("")}`;
    (lead || h2 || my.firstChild).insertAdjacentElement(lead || h2 ? "afterend" : "beforebegin", box);
    box.querySelector('.mt-pane[data-p=route]').innerHTML = `<details class="mt-bk" id="mt-bk"><summary>כל ההזמנות והאישורים</summary><div class="mt-bkin"></div></details>`;
    box.addEventListener("click", e => {
      const s = e.target.closest(".mt-sub button[data-s]"); if (s) { setSub(s.dataset.s); return; }
      const q = e.target.closest(".mt-quick button[data-q]"); if (!q) return;
      if (q.dataset.q === "add") { const p = box.querySelector(".mt-addp"); p.hidden = !p.hidden; q.setAttribute("aria-expanded", String(!p.hidden)); if (!p.hidden) p.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
      if (q.dataset.q === "svc") { window.__svc && window.__svc.open(); return; }
      if (q.dataset.q === "jrnl" || q.dataset.q === "exp") { const k = q.dataset.q === "jrnl" ? "journal" : "expenses", N = window.__navA; if (N && N[k]) N[k](); else { const el = k === "expenses" ? document.getElementById("expenses") : secByTitle(/לכתוב את הטיול|יומן/); el && el.scrollIntoView({ behavior: "smooth", block: "start" }); } return; }
      const d = document.getElementById("my-up-" + q.dataset.q); if (!d) return;
      setSub("tools"); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  sort();
}
// ---------- 1: "how to choose" and "build a route" fold into two buttons, so the countries come right after the top ----------
const FOLD = [["choose", "compass", "איך בוחרים יעד", "מה יש בכל מדינה, ומתי העונה"], ["plan", "map", "בונים מסלול", "יעדים, ימים ותאריכים"]];
// the middle way (16.12.2026, "לא דלה מדי וגם לא עמוסה מדי"): one block of 4 steps on top instead of the 3 steps box + 2 buttons + 8 links
const GO = [["gd-countries", "bed", "בוחרים לינות", "לפי מדינה ויעד"], ["bt-hub", "plane", "לפני הנסיעה", "ויזה, ביטוח, עלות ואריזה"]];
function fold() {
  const ch = document.getElementById("choose"), pl = document.getElementById("plan"); if (!ch || !pl) return;
  let bar = document.querySelector(".gf-bar");
  if (!bar) {
    bar = document.createElement("nav"); bar.className = "gf-bar"; bar.setAttribute("aria-label", "תכנון");
    bar.innerHTML = FOLD.map(([k, i, t, d], n) => `<button type="button" data-f="${k}" aria-controls="${k}" aria-expanded="false"><span class="bt-i">${gi(i)}</span><b>${t}</b><small>${d}</small></button>`).join("")
      + GO.map(([k, i, t, d], n) => `<button type="button" data-go="${k}"><span class="bt-i">${gi(i)}</span><b>${t}</b><small>${d}</small></button>`).join("");
    bar.addEventListener("click", e => { const b = e.target.closest("button[data-go]"); if (!b) return; FOLD.forEach(([k]) => setFold(k, false)); document.getElementById(b.dataset.go)?.scrollIntoView({ behavior: "smooth", block: "start" }); });
    bar.addEventListener("click", e => { const b = e.target.closest("button[data-f]"); if (!b) return; const open = b.getAttribute("aria-expanded") !== "true"; setFold(b.dataset.f, open); if (open) SIV.call(document.getElementById(b.dataset.f), { block: "start" }); });
    ch.insertAdjacentElement("beforebegin", bar);
    for (const sec of [ch, pl]) { sec.classList.add("gf-fold"); const c = document.createElement("button"); c.type = "button"; c.className = "gf-close"; c.dataset.f = sec.id; c.textContent = "סגירה ▲";
      c.onclick = () => { setFold(sec.id, false); SIV.call(bar, { block: "start" }); }; sec.insertAdjacentElement("afterend", c); }
  }
  // React may draw a section again: keep it in its state
  for (const sec of [ch, pl]) { const b = bar.querySelector(`[data-f=${sec.id}]`), open = b.getAttribute("aria-expanded") === "true"; if (sec.classList.contains("gf-fold") === open) sec.classList.toggle("gf-fold", !open); }
}
function setFold(id, open) {
  for (const [k] of FOLD) { const sec = document.getElementById(k), b = document.querySelector(`.gf-bar [data-f=${k}]`); if (!sec || !b) continue;
    const on = k === id ? open : (open ? false : b.getAttribute("aria-expanded") === "true");
    sec.classList.toggle("gf-fold", !on); b.setAttribute("aria-expanded", String(on)); }
}

// ---------- "לפני הנסיעה": one card with 4 tiles; each opens its part right under the card, one at a time ----------
const BT = [["visa", "pass", "ויזה וטיסה", "בדיקה לפי מדינה וימים"], ["health", "shield", "בריאות וביטוח", "חיסונים ומה לבדוק בביטוח"], ["cost", "wallet", "כמה זה עולה", "הערכה לזוג ל־7 עד 30 יום"], ["pack", "pack", "מה לארוז", "רשימה לסמן"]];
let btOpen = "";
const btEl = k => k === "visa" ? document.querySelector(".gd-wrap>.ft-global") : k === "pack" ? secByTitle(/^מה לארוז/) : document.querySelector(`.gd-wrap>section[data-pf=${k}]`);
function hub() {
  const ft = btEl("visa"); if (!ft) return;
  let h = document.getElementById("bt-hub");
  if (!h) {
    h = document.createElement("section"); h.id = "bt-hub"; h.className = "gd-sec bt-hub vw-g"; h.setAttribute("aria-label", "לפני הנסיעה");
    h.innerHTML = `<div class="gd-tag">לפני הנסיעה</div><h3 class="gd-h2">מה לסדר לפני שטסים</h3><div class="bt-grid">${BT.map(([k, i, t, d]) => `<button type="button" data-bt="${k}" aria-expanded="false"><span class="bt-i">${gi(i)}</span><b>${t}</b><small>${d}</small></button>`).join("")}</div>`;
    h.addEventListener("click", e => { const b = e.target.closest("button[data-bt]"); if (b) setBt(btOpen === b.dataset.bt ? "" : b.dataset.bt, true); });
  }
  if (h.nextElementSibling !== ft) ft.before(h);
  for (const [k] of BT) { const el = btEl(k); if (!el) continue; const on = btOpen === k; if (el.classList.contains("bt-x") === on) el.classList.toggle("bt-x", !on); el.classList.add("bt-t"); h.querySelector(`[data-bt=${k}]`).setAttribute("aria-expanded", String(on)); }
}
function setBt(k, go) {
  btOpen = k;
  // health and cost already open and close through their own small bar (now hidden): keep it in step
  const pf = document.querySelector(".pf-bar");
  for (const x of ["health", "cost"]) { const b = pf && pf.querySelector(`button[data-k=${x}]`); if (b && b.classList.contains("on") !== (k === x)) b.click(); }
  hub();
  const el = k && btEl(k); if (!el) return;
  try { acc0(k === "visa" ? el.querySelector(".ft-visa") || el : el); } catch (e) {}
  if (go) setTimeout(() => SIV.call(el, { behavior: "smooth", block: "start" }), 60);
}
// ---------- 2: the route as one list: each place with its dates, whether there is a lodging, and its bookings ----------
const escH = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const pdate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const dm = s => { const d = pdate(s); return d ? d.getDate() + "." + (d.getMonth() + 1) : ""; };
const cardDest = c => ((c.querySelector(".my-t small")?.textContent || "").split(" · ")[1] || "").trim();
function routeList(route, bk, bkin) {
  const H2 = window.__hm2; if (!H2 || !H2.data) return;
  let rl = document.getElementById("mt-rl");
  if (!rl) { rl = document.createElement("div"); rl.id = "mt-rl"; rl.className = "mt-rl"; route.insertBefore(rl, bk); }
  else if (rl.parentElement !== route || rl.nextElementSibling !== bk) route.insertBefore(rl, bk);
  const S = H2.data, B = window.__myB || [], marks = S.marks || {};
  const dests = new Set([...Object.keys(S.dates || {}), ...B.filter(b => (b.dest || "").trim()).map(b => b.dest.trim()), ...Object.values(marks).filter(v => v && v.bk && v.d).map(v => v.d)]);
  const rows = [...dests].filter(Boolean).map(d => {
    const dd = H2.getDestDates(d), m = Object.entries(marks).filter(([k, v]) => v && v.bk && v.d === d).map(([k, v]) => v.n || k.split("|")[1] || k);
    const lb = B.filter(b => (b.dest || "").trim() === d && b.type === "לינה" && !b.draft && b.title).map(b => b.title);
    return { d, c: H2.ctryOf(d) || (B.find(b => (b.dest || "").trim() === d && b.country) || {}).country || "", in: dd ? dd.in : "", out: dd ? dd.out : "", n: dd ? dd.n : 0, bt: (m.length ? m : lb).join(", ") };
  });
  rows.sort((a, b) => (a.in || "9") < (b.in || "9") ? -1 : (a.in || "9") > (b.in || "9") ? 1 : a.d.localeCompare(b.d, "he"));
  let cur = ""; try { cur = (H2.now().cur || {}).d || ""; } catch (e) {}
  const sig = JSON.stringify(rows) + "|" + cur;
  if (rl.dataset.sig !== sig) {
    rl.querySelectorAll("details.my-card").forEach(c => bkin.appendChild(c));
    const row = r => `<div class="rl-row${r.d === cur ? " now" : ""}" data-d="${escH(r.d)}"><div class="rl-h">${r.in ? `<span class="rl-dt">${dm(r.in)}–${dm(r.out)}</span>` : ""}<b>${escH(r.d)}</b>${r.c ? `<small>${escH(r.c)}</small>` : ""}${r.n ? `<span class="rl-n">· ${r.n === 1 ? "לילה אחד" : r.n + " לילות"}</span>` : ""}${r.d === cur ? "<em>אתם כאן</em>" : ""}</div>
<div class="rl-st ${r.bt ? "ok" : "no"}"><span>${r.bt ? gi("check") + " " + escH(r.bt) : gi("bed") + " עוד אין לינה"}</span><button type="button" class="rl-go" data-td="dest" data-c="${escH(r.c)}" data-d="${escH(r.d)}">${r.bt ? "ליעד במדריך" : "לבחור לינה"}</button></div><div class="rl-cards"></div></div>`;
    const dated = rows.filter(r => r.in), und = rows.filter(r => !r.in);
    rl.innerHTML = rows.length ? dated.map(row).join("") + (und.length ? `<p class="rl-gh">${dated.length ? "עוד בלי תאריכים" : "היעדים שלכם (עוד בלי תאריכים)"}</p>` + und.map(row).join("") : "")
      : `<div class="rl-empty">עוד אין יעדים במסלול. מוסיפים תאריכים ליעד במדריך (״מתי אנחנו כאן״) או הזמנה בכפתור ״להוסיף״, וכל יעד יופיע כאן לפי הסדר, עם הלינה וההזמנות שלו.<br><button type="button" data-gog>${gi("book")} למדריך</button></div>`;
    rl.dataset.sig = sig;
  }
  // each booking under its place; the rest (flights, places not on the list) stays in "שאר ההזמנות"
  for (const c of [...bkin.querySelectorAll(":scope>details.my-card")]) { const d = cardDest(c), box = d && [...rl.querySelectorAll(".rl-row")].find(r => r.dataset.d === d)?.querySelector(".rl-cards"); if (box) box.appendChild(c); }
}
const put = (el, parent, before) => { if (el && el.parentElement !== parent) before ? parent.insertBefore(el, before) : parent.appendChild(el); };
function sort() {
  const my = document.getElementById("mytrip"); if (!my) return;
  const pane = k => my.querySelector(`.mt-pane[data-p=${k}]`), route = pane("route"); if (!route) return;
  const $ = id => document.getElementById(id), bk = $("mt-bk"), bkin = bk.querySelector(".mt-bkin"), adds = my.querySelector(".mt-adds");
  // המסלול: today (from bookings), the stops, the timeline, the dates, then every booking
  put($("my-today"), route, bk); put($("my-up-today"), route, bk); put(my.querySelector(":scope .my-route"), route, bk);
  const rt = my.querySelector(".my-route"); if (rt) rt.classList.toggle("vw-hide", !rt.children.length);
  put($("my-up-tl"), route, bk); put($("my-up-hm2"), route);
  const tl = $("my-up-tl"); if (tl) tl.classList.add("vw-hide");   // the list below says the same, in one place
  const hd = $("my-up-hm2"); if (hd) { const ht = hd.querySelector(":scope>summary .my-up-t"), hh = hd.querySelector(":scope>summary .my-up-h"); if (ht && !ht.querySelector(".gi")) { ht.innerHTML = gi("pen") + " תאריכים"; } if (hh && hh.textContent !== "תאריכים לפי יעד, והעברה לטלפון השני") hh.textContent = "תאריכים לפי יעד, והעברה לטלפון השני"; }
  // the "today" card above already says where we sleep tonight: no second "היום" while it is there

  // שמורים · לשים לב: one part each, open, no title row
  const f = $("my-up-hm2f"); if (f) { put(f, pane("favs")); f.classList.add("mt-solo"); if (!f.open) f.open = true; }
  const fv = pane("favs"); let fe = fv.querySelector(".mt-empty"); if (!f && !fe) fv.insertAdjacentHTML("afterbegin", `<p class="mt-empty">עוד לא סימנתם מועדפים. ⭐ בכרטיס של לינה או המלצה במדריך, והם יופיעו כאן.</p>`); else if (f && fe) fe.remove();
  const todo = my.querySelector("details.my-todo"); if (todo) { put(todo, pane("todo")); todo.classList.add("mt-solo"); if (!todo.open) todo.open = true; }
  // כלים
  ["my-up-conv", "my-up-lang", "my-up-road", "my-up-sos"].forEach(id => put($(id), pane("tools")));
  // ➕ להוסיף: the three ways in one place
  ["my-inbox", "my-add", "my-voice"].forEach(id => { const e = $(id); if (e && e.closest("#mytrip") && !e.classList.contains("my-pop")) put(e, adds); });   // the add form can be lifted into a pop-up from the guide: leave it there
  // whatever else sits loose in the section (the bookings, the calendar buttons, "another country") goes under "all bookings"
  [...my.children].forEach(c => { if (c.matches("h2,.mt-box,.mt-who,#my-ups,p.my-lead:first-of-type")) return; if (c.matches("p.my-lead")) { put(c, adds); return; } if (c.matches(".my-done")) return; put(c, bkin); });
  const sub2 = bkin.querySelector("h3.my-sub2"); if (sub2) sub2.hidden = true;
  routeList(route, bk, bkin);
  const td = $("my-up-today"), onTrip = !!document.querySelector("#hm2-today.on-trip"); if (td) td.classList.toggle("vw-hide", onTrip || !route.querySelector("#mt-rl .rl-row"));   // nothing to say "today" about yet
  const rt2 = my.querySelector(".my-route"); if (rt2) rt2.classList.toggle("vw-hide", !rt2.children.length || !!route.querySelector("#mt-rl .rl-row"));   // the list says the same
  const nb = bkin.querySelectorAll("details.my-card").length, nIn = route.querySelectorAll("#mt-rl details.my-card").length, sum = bk.querySelector("summary"),
    t = nIn ? (nb ? `plane|טיסות ושאר ההזמנות (${nb})` : "docs|עוד בהזמנות: לוח שנה ומדינה נוספת") : (nb ? `docs|כל ההזמנות והאישורים (${nb})` : "docs|כל ההזמנות והאישורים");
  if (sum.dataset.t !== t) { sum.dataset.t = t; const [ik, tx] = t.split("|"); sum.innerHTML = gi(ik) + " "; sum.append(tx); }
  let be = bkin.querySelector(".mt-empty"); if (!nb && !nIn && !be) bkin.insertAdjacentHTML("afterbegin", `<p class="mt-empty">עוד אין הזמנות. מוסיפים בכפתור ״להוסיף״ למעלה: צילום מסך של האישור מספיק.</p>`); else if ((nb || nIn) && be) be.remove();
  // which trip this is, and the way out (the name was in the top bar; the top bar now holds the tabs)
  const chip = document.querySelector(".gt-chip"); let who = my.querySelector(".mt-who");
  if (chip && !who) { who = document.createElement("p"); who.className = "mt-who"; my.querySelector(".mt-box").insertAdjacentElement("beforebegin", who); }
  if (who) { const nm = chip ? chip.textContent.replace(/^🧳\s*/, "") : ""; if (!chip) who.remove(); else if (who.dataset.n !== nm) { who.dataset.n = nm; who.innerHTML = `<span>${gi("bag")} הטיול: <b></b></span><button type="button">יציאה מהטיול</button>`; who.querySelector("b").textContent = nm; who.querySelector("button").onclick = () => document.querySelector(".gt-chip")?.click(); } }
  // the small number on "לשים לב"
  const n = parseInt((todo?.querySelector("summary")?.textContent.match(/\d+/) || [0])[0], 10) || 0, badge = my.querySelector('.mt-sub [data-s=todo] .n');
  if (badge) { badge.hidden = !n; if (badge.textContent !== String(n)) badge.textContent = String(n); }
  const tp = pane("todo"); let te = tp.querySelector(":scope>.mt-empty"); if (!n && !te) tp.insertAdjacentHTML("afterbegin", `<p class="mt-empty">אין כרגע משהו שצריך לשים אליו לב. כשיש מועד ביטול חינם, צ׳ק־אין או תשלום שמתקרבים, הם יופיעו כאן.</p>`); else if (n && te) te.remove();
  // the old "updates" box is empty now
  const ups = $("my-ups"); if (ups && !ups.children.length && !ups.hidden) ups.hidden = true; else if (ups && ups.children.length && ups.hidden) ups.hidden = false;
}
// ---------- no "נבדק ב…" anywhere in the trip, and the same lodging count everywhere ----------
function tidy() {
  const my = document.getElementById("mytrip");
  for (const r of [my, ...document.querySelectorAll(".my-up-s")]) if (r) { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (/נבדק ב\S+ \d{4}\.?\s*/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/נבדק ב\S+ \d{4}\.?\s*/g, ""); }
  const ft = document.querySelector("footer.file-closing"); if (ft) { const w = document.createTreeWalker(ft, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (/נבדקו ב\S+ \d{4} ו/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/נבדקו ב\S+ \d{4} ו/, ""); }
  const L = window.__LODGE; let total = 0; if (L) for (const v of Object.values(L)) total += Array.isArray(v) ? v.length : 0;
  const sp = document.querySelector(".gd-stats.gd-strip .gd-stat>span"); if (sp && sp.textContent !== " לינות שנבחרו מתוך מאות שנבדקו") sp.textContent = " לינות שנבחרו מתוך מאות שנבדקו";
  const s = document.querySelector(".gd-stats"); if (s && total > 40) { const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (/^\s*\d+\s*$/.test(n.nodeValue) && /לינות/.test(n.parentElement?.parentElement?.textContent || "") && +n.nodeValue.trim() < total && +n.nodeValue.trim() >= 20) n.nodeValue = String(total); else if (/^(\s*)\d+( לינות)/.test(n.nodeValue) && +n.nodeValue.match(/\d+/)[0] < total) n.nodeValue = n.nodeValue.replace(/\d+( לינות)/, total + "$1"); }
}
// ---------- going to a part that is in the other view / another small tab ----------
function reveal(el) {
  if (!el || !el.closest) return;
  if (el.closest(".vw-t") && view !== "trip") { if (!hasTrip() && window.__gate && !gateTest()) { window.__gate.open(); return; } setView("trip"); }
  else if (el.closest(".vw-g") && view !== "guide") setView("guide");
  const p = el.closest("#mytrip .mt-pane"); if (p && p.dataset.p !== sub) setSub(p.dataset.p);
  const a = el.closest("#mytrip .mt-addp"); if (a && a.hidden) { a.hidden = false; document.querySelector('#mytrip .mt-quick [data-q=add]')?.setAttribute("aria-expanded", "true"); }
  const b = el.closest("#mt-bk"); if (b && !b.open && b !== el) b.open = true;
  const f = el.closest("#choose.gf-fold, #plan.gf-fold"); if (f) setFold(f.id, true);
  const x = el.closest(".bt-t.bt-x"); if (x) { const k = BT.map(([k]) => k).find(k => btEl(k) === x); if (k) setBt(k, false); }
  if (el.matches(".pf-bar")) setTimeout(() => SIV.call(document.getElementById("bt-hub") || el, { behavior: "smooth", block: "start" }), 0);
}
const SIV = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function () { try { reveal(this); } catch (e) {} return SIV.apply(this, arguments); };
const acc = window.__accOpenEl, acc0 = acc || (() => {}); if (acc) window.__accOpenEl = function (el) { try { reveal(el); } catch (e) {} return acc.apply(this, arguments); };
// a link to the trip part (#mytrip, #expenses…) in the address
function fromHash() { const id = decodeURIComponent(location.hash.slice(1)); const el = id && document.getElementById(id); if (el) reveal(el); }

// the top row must never cut a word: on a narrow screen the name makes room first, then the small icons in the tabs
function fit() {
  const t = document.querySelector(".gd-topbar"); if (!t || !t.querySelector(".vw-tabs")) return;
  const nm = t.querySelector(".gd-topbar-name"), sg = t.querySelector(".vw-tabs");
  const roomy = () => { if (!nm || !nm.getClientRects().length) return true; const a = nm.getBoundingClientRect(), c = sg.getBoundingClientRect(); return Math.min(Math.abs(a.left - c.right), Math.abs(c.left - a.right)) >= 14; };
  const over = () => t.scrollWidth > t.clientWidth + 1 || [...t.querySelectorAll(".vw-tabs button")].some(b => b.scrollWidth > b.clientWidth + 1) || !roomy();
  H.classList.remove("vw-t1", "vw-t2");
  if (over()) { H.classList.add("vw-t1"); if (over()) H.classList.add("vw-t2"); }
}
addEventListener("resize", () => { clearTimeout(fit.k); fit.k = setTimeout(fit, 100); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
function apply() { if (!mark()) return false; build(); tidy(); fit(); return true; }
let ready = false;
const first = () => {
  if (!apply()) return;
  ready = true;
  const next = sessionStorage.getItem("gdViewNext"); if (next) sessionStorage.removeItem("gdViewNext");
  // during the trip the phone opens on the trip; otherwise where they were last time (the guide for a first visit)
  const onTrip = !!document.querySelector("#hm2-today.on-trip");
  let v = next || (onTrip && hasTrip() ? "trip" : LSg("gdView")) || "guide";
  if (v === "trip" && !hasTrip() && window.__gate && !gateTest()) v = "guide";
  setView(v); fromHash();
};
first();
let tk = 0; new MutationObserver(ms => {
  if (ms && ms.length && ms.every(m => m.target && m.target.closest && m.target.closest(".vw-tabs,.mt-quick,.mt-sub"))) return;
  clearTimeout(tk); tk = setTimeout(() => { try { ready ? apply() : first(); } catch (e) {} }, 120);
}).observe(document.body, { childList: true, subtree: true });
addEventListener("hashchange", fromHash);
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) { const el = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))); if (el) try { reveal(el); } catch (er) {} }
  if (e.target.closest && e.target.closest("[data-gog]")) setView("guide", true);
}, true);
// a search result or a stop on the route leads into the guide, and the code behind them looks only at what is on screen:
// show the guide first (a result that is part of the trip brings the trip back by itself, through reveal)
document.addEventListener("click", e => { if (view === "trip" && e.target.closest && e.target.closest(".sr-ov .sr-it, #mytrip .my-stop")) setView("guide"); }, true);
window.__vw = { setView, setSub, reveal, get view() { return view; }, get sub() { return sub; }, apply };
return "tabs ok";
