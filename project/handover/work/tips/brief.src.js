// ---------- brief.js (29.12.2026): "בקצרה" לכל מדינה, הכנה לביקורת בתאילנד, מעברי גבול וסדר הדף ----------
{
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const link = u => { let h = u; try { h = new URL(u).hostname.replace(/^www\./, ""); } catch (e) {} return `<a class="file-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><bdi>${esc(h)}</bdi> ↗</a>`; };
const L = ["כניסה", "מתי", "כסף", "בדרכים", "חשוב"];
const BZ = {
  "תאילנד": ["בלי ויזה עד 30 יום. ממלאים טופס TDAC בחינם, ב־3 הימים שלפני ההגעה.", "נובמבר עד פברואר הכי נעים. באיי המפרץ (פנגן וטאו) הים רגוע יותר מפברואר עד ספטמבר.", "באט. כספומט גובה כ־250 באט למשיכה (כ־350 במאסטרקארד), אז מושכים סכום גדול בכל פעם.", "Grab ו־Bolt בערים. לאיים טסים, או נוסעים ומשם מעבורת.", "בביקורת הדרכונים יכולים לבקש כרטיס יציאה וכתובת לינה. הרשימה המלאה בכרטיסייה ״ביקורת דרכונים״."],
  "לאוס": ["ויזה ל־30 יום, בהגעה או אלקטרונית לפי המעבר. מביאים תמונת פספורט ודולרים במזומן.", "נובמבר עד אפריל יבש. במרץ חם, ובצפון יש אובך.", "קיפ, כמעט הכול במזומן. מהכספומט יוצאים עד כ־2 מיליון קיפ בכל פעם.", "רכבת מהירה מחברת את ויינטיאן, ואנג ויינג ולואנג פרבאנג. לדרום נוסעים באוטובוס או טסים.", "כרטיסי הרכבת נגמרים מהר, אז קונים מראש."],
  "וייטנאם": ["ויזה אלקטרונית מראש, עד 90 יום, רק באתר evisa.gov.vn. כדאי להגיש כשבועיים לפני.", "מזג האוויר שונה בין צפון לדרום. בינואר קר מאוד בלילות בצפון, ובדרום חם ויבש.", "דונג. באוכל רחוב ובשווקים משלמים במזומן.", "Grab בערים. בין הערים רכבות לילה, אוטובוסים וטיסות פנים.", "לקטנוע צריך רישיון אופנוע ורישיון בינלאומי לפי אמנת 1968. בלי זה הביטוח בדרך כלל לא משלם."],
  "הפיליפינים": ["בלי ויזה עד 59 יום. נרשמים בחינם ב־eTravel, ב־72 השעות שלפני ההגעה.", "דצמבר עד מאי יבש.", "פסו. באיים משלמים כמעט רק במזומן, והכספומטים לפעמים מתרוקנים.", "בין האיים טסים או שטים. עיכובים קורים, אז משאירים מרווח לפני טיסה חשובה.", "כרטיס יציאה בתוך 59 יום נבדק בקפדנות כבר בצ׳ק־אין."],
  "סרי לנקה": ["אישור ETA מראש, בחינם לישראלים, ל־30 יום. רק באתר eta.gov.lk.", "דצמבר עד אפריל טוב בדרום ובמערב.", "רופי. לטוק־טוק, לאוטובוס ולמסעדות מקומיות צריך מזומן.", "רכבת הנוף לאלה יוצאת כרגע מנאנו אויה ולא מקנדי.", "לקטנוע צריך אישור נהיגה מקומי. רישיון בינלאומי לבד לא מספיק."],
  "קמבודיה": ["ויזה ל־30 יום, אלקטרונית או בהגעה. ממלאים e-Arrival בחינם, ב־7 הימים שלפני.", "נובמבר עד אפריל יבש. במרץ חם.", "דולרים כמעט בכל מקום. רק שטרות נקיים ושלמים, כי שטר קרוע עלול להידחות.", "בין הערים מיניוואנים ואוטובוסים, ובעיר מזמינים טוק־טוק באפליקציה.", "הגבול היבשתי עם תאילנד סגור. עוברים ביניהן בטיסה."],
  "הודו": ["ויזה אלקטרונית מראש, רק באתר indianvisaonline.gov.in. כדאי להגיש כשבועיים לפני.", "אוקטובר עד מרץ לרוב היעדים. להרים בצפון: אפריל עד אוקטובר.", "רופי, בעיקר מזומן. בכספומט בוחרים Without Conversion.", "כרטיסי רכבת קונים רק ב־IRCTC או בקופה בתחנה. בערים Uber ו־Ola.", "שותים רק מים מבקבוק סגור."],
  "יפן": ["בלי ויזה עד 90 יום. כדאי למלא Visit Japan Web לפני הטיסה, לא חובה.", "סוף מרץ–אפריל ואוקטובר–נובמבר הכי יפים, וגם עמוסים ויקרים.", "אשראי עובד ברוב המקומות. מזומן צריך במקדשים, בדוכנים ובמסעדות קטנות.", "רכבות. במסלול טוקיו–קיוטו–אוסקה כרטיסים בודדים לרוב זולים מ־JR Pass.", "לא משאירים טיפ. שהייה מעבר ל־90 יום עלולה לגרור איסור כניסה."]
};
const GATE = [
  ["כרטיס יציאה מתאילנד", "טיסה לישראל או למדינה אחרת, בתוך 30 יום מהכניסה. משרד החוץ ממליץ להגיע רק אחרי שקניתם אותו."],
  ["לינה ללילות הראשונים", "אישור הזמנה עם שם המקום והכתובת."],
  ["טופס TDAC מלא", "כולל מקומות השהייה המתוכננים ותאריך היציאה. שומרים את האישור עם ה־QR."],
  ["תוכנית קצרה בראש", "לאן נוסעים, כמה ימים בכל מקום ומתי יוצאים. עונים קצר, ברור ובנימוס."],
  ["דרכון שלם", "בתוקף לכל השהייה, בלי קרעים ובלי כתמים. עם דרכון פגום לא נכנסים."],
  ["הוכחה שיש כסף לטיול", "ייתכן שיבקשו. מספיק להכין כרטיס אשראי ומעט מזומן."]
];
const GSRC = "https://www.gov.il/he/pages/thailand-010218";
window.__GATE = GATE;
const OF = { "תאילנד": ["thla", "thla4", "thla3", "thla2", "thkh"], "לאוס": ["thla", "thla4", "thla3", "thla2", "vnla2", "lavn", "lakh"], "וייטנאם": ["vnkh", "vnkh2", "vnkh3", "vnla2", "lavn"], "קמבודיה": ["vnkh", "vnkh2", "vnkh3", "lakh", "thkh"] };
window.__BOF = OF;
const BODY = window.__BZB = x => `<p>${esc(x.how)}</p>${[["זמן", x.time], ["מחיר", x.price], ["ויזה", x.visa]].filter(r => r[1]).map(r => `<p class="bz-l"><b>${r[0]}:</b> ${esc(r[1])}</p>`).join("")}${x.warn ? `<p class="my-up-warn">${esc(x.warn)}</p>` : ""}`;
const BOR = () => (window.__U2DATA || {}).borders || [];
// ---------- כרטיסיות: לוחצים על אחת, התוכן שלה נפתח, והקודמת נסגרת ----------
const PI = {
  brief: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>', gate: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/>',
  visa: '<path d="M10 4h2l3 7h5a1.5 1.5 0 0 1 0 3h-5l-3 7h-2l1.5-7H7l-2 2.5H3.5L4.5 12 3.5 8.500H5L7 11h4.5z"/>', kn: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M18.400 5.600l-1.800 1.800M7.400 16.600l-1.800 1.800"/>',
  km: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>', bord: '<path d="M4 20V9l8-5 8 5v11M4 20h16M9 20v-6h6v6"/>', avoid: '<path d="M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6z"/><path d="M12 8.500v4.500M12 16v.01"/>',
  faq: '<path d="M4 5h16v12h-9l-5 4v-4H4z"/><path d="M10 9.200a2 2 0 1 1 2.600 2c-.4.2-.6.500-.6 1M12 14.200v.01"/>', plan: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${PI[k]}</svg>`;
const byT = re => b => [...b.querySelectorAll(":scope>details.gd-det")].find(d => re.test((d.querySelector("summary") || {}).textContent || ""));
const TABS = [["brief", "בקצרה", "brief"], ["visa", "ויזה וטפסים", "visa"], ["gate", "ביקורת דרכונים", "gate", c => c === "תאילנד"], ["kn", "עונה ותקציב", "kn"], ["km", "מפה ומסלול", "km"], ["bord", "מעברי גבול", "bord", c => !!OF[c]], ["avoid", "ממה להיזהר", "avoid", c => c !== "הפיליפינים"], ["faq", "שאלות", "faq"], ["plan", "תכנון והזמנה", "plan"]];
const FIND = { brief: b => b.querySelector(":scope>.bz"), visa: byT(/לפני שטסים/), gate: b => b.querySelector(":scope>.bz-g"), kn: b => b.querySelector(':scope>.kn-det[data-g="kn"]'), km: b => b.querySelector(':scope>.kn-det[data-g="km"]'), bord: b => b.querySelector(":scope>.bz-b"), avoid: byT(/^ממה /), faq: b => b.querySelector(":scope>.ft-faq") };
const bandOf = () => document.getElementById("gd-countries");
const mark = (b, k) => b.querySelectorAll(":scope>.bz-tabs button").forEach(x => { const v = String(x.dataset.bz === k); if (x.getAttribute("aria-expanded") !== v) x.setAttribute("aria-expanded", v); });
const show = window.__bzShow = k => {
  const b = bandOf(); if (!b || !b.querySelector(":scope>.bz-tabs")) return; const el = k && FIND[k] ? FIND[k](b) : null;
  b.querySelectorAll(":scope>details:is(.gd-det,.bz)").forEach(d => { const on = d === el; if (d.open !== on) d.open = on; const g = d.dataset.g; if (g && b.classList.contains(g + "-open") !== on) b.classList.toggle(g + "-open", on); });
  if (k === "plan") b.dataset.bzp = "1"; else delete b.dataset.bzp;
  mark(b, el || k === "plan" ? k : "");
};
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".bz-tabs button"); if (t) show(t.getAttribute("aria-expanded") === "true" ? "" : t.dataset.bz); });
// פתיחה או סגירה ממקום אחר (חיפוש, קיצורים, כותרת הכרטיסייה) מעדכנת את הלוח
document.addEventListener("toggle", e => { const d = e.target, b = bandOf(); if (!b || !d.parentElement || d.parentElement !== b || !d.matches("details.gd-det,details.bz")) return; const k = Object.keys(FIND).find(x => FIND[x](b) === d); if (!k) return; const cur = b.querySelector(':scope>.bz-tabs [aria-expanded="true"]'), ck = cur && cur.dataset.bz; if (d.open && ck !== k) show(k); else if (!d.open && ck === k) mark(b, ""); }, true);
// נקרא מתוך __ftApply, באותו רגע שבו שאר חלקי המדינה נבנים, כדי שלא תהיה קפיצה
window.__bzPut = (band, c, nav, mk) => {
  if (!BZ[c]) return;
  delete band.dataset.bzp;
  const tb = mk("div", "bz-tabs", TABS.filter(t => !t[3] || t[3](c)).map(t => `<button type="button" data-bz="${t[0]}" aria-expanded="${t[0] === "brief"}">${ico(t[2])}<b>${t[1]}</b></button>`).join(""));
  tb.setAttribute("role", "group"); tb.setAttribute("aria-label", "מידע על " + c); nav.after(tb);
  const a = mk("details", "bz", `<summary>${esc(c)} בקצרה</summary><dl>${BZ[c].map((t, i) => `<div><dt>${L[i]}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>`);
  a.open = true; tb.after(a);
  if (c === "תאילנד") { const g = mk("details", "gd-det bz-g", `<summary>מה להכין לביקורת הדרכונים</summary><p>היו לאחרונה מקרים רבים שבהם לא נתנו לישראלים להיכנס בלי כרטיס יציאה. כדאי שכל אלה יהיו בטלפון, גם בלי אינטרנט:</p><ol>${GATE.map(x => `<li><b>${esc(x[0])}.</b> ${esc(x[1])}</li>`).join("")}</ol><p class="gd-src">המלצות משרד החוץ על כרטיס, טופס ודרכון: ${link(GSRC)}</p>`); a.after(g); }
  if (OF[c]) {
    const d = mk("details", "gd-det bz-b", `<summary>מעברי גבול ביבשה</summary><div class="bz-bl"></div>`); band.appendChild(d);
    d.addEventListener("toggle", () => { const l = d.querySelector(".bz-bl"); if (!d.open || l.firstChild) return;
      l.innerHTML = OF[c].map(id => BOR().find(b => b.id === id)).filter(Boolean).map(b => `<details><summary>${esc(b.t)}${b.shut ? ' <span class="bz-x">סגור</span>' : ""}</summary><div>${BODY(b)}</div></details>`).join("") + `<p class="gd-src">מעברים נסגרים ונפתחים, אז בודקים שוב לפני שיוצאים. רשימת המעברים של לאוס: ${link("https://immigration.gov.la/en/checkpoint")}</p>`; });
  }
};
window.__bzFix = band => {   // טקסטים ישנים שנשארו בחלק מהמדינות
  band.querySelectorAll(":scope>details.gd-det>summary").forEach(s => { if (/^ממה היינו מתרחקים/.test(s.textContent)) s.textContent = "ממה כדאי להתרחק"; });
  band.querySelectorAll(":scope>.gd-facts>.gd-fact").forEach(f => { const b = (f.querySelector("b") || {}).textContent || ""; const old = b === "מחיר לינה ממוצע" || b === "לינה" && /בבדיקה|בהכנה/.test(f.textContent); if (old && !f.classList.contains("bz-old")) f.classList.add("bz-old"); });
};
const st = document.createElement("style"); st.id = "bz-css";
st.textContent = `.bz-old{display:none!important}
.bz-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
@media (min-width:760px){.bz-tabs{grid-template-columns:repeat(auto-fit,minmax(100px,1fr))}}
.bz-tabs button{min-height:70px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:1px solid #ecd9c2;border-radius:16px;background:#fff;color:#3b2716;font:inherit;cursor:pointer}
.bz-tabs b{font-size:14px;line-height:1.2;font-weight:700;text-align:center}.bz-tabs svg{width:23px;height:23px;fill:none;stroke:#a5431a;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.bz-tabs button[aria-expanded=true]{background:#a5431a;border-color:#a5431a;color:#fff}.bz-tabs button[aria-expanded=true] svg{stroke:#fff}
@media screen{#gd-countries:has(>.bz-tabs)>details:is(.gd-det,.bz):not([open]){display:none!important}
#gd-countries:has(>.bz-tabs):not([data-bzp])>:is(.my-ctry:not(:has(.my-ctry-h)),.rm-wrap,.ft-nav){display:none!important}
#gd-countries:has(>.bz-tabs)>.ft-nav{position:static;background:none;border:0;box-shadow:none;padding:0;justify-content:center}#gd-countries:has(>.bz-tabs)>.ft-nav>:not(.ft-wa){display:none!important}}
#gd-countries:has(>.bz-tabs)>details:is(.gd-det,.bz)>summary{list-style:none;display:flex;align-items:center;justify-content:space-between}
#gd-countries:has(>.bz-tabs)>details:is(.gd-det,.bz)>summary::-webkit-details-marker{display:none}#gd-countries:has(>.bz-tabs)>details:is(.gd-det,.bz)>summary::before{content:none}
#gd-countries:has(>.bz-tabs)>details:is(.gd-det,.bz)>summary::after{content:"✕";font-size:15px;color:#a5431a;min-width:32px;text-align:end}
.bz{background:#fffdf8;border:1px solid #ecd9c2;border-radius:18px;padding:10px 16px 14px;color:#3b2716}
.bz>summary{min-height:40px;font-size:18px;font-weight:700;color:#7a2a10;cursor:pointer}
.bz dl{margin:0;display:grid;gap:7px}
.bz dl>div{font-size:15.5px;line-height:1.45}
.bz dt{display:inline;font-weight:700;color:#a5431a}.bz dt::after{content:": "}.bz dd{display:inline;margin:0}
#gd-countries{gap:9px}#gd-countries>details.gd-det{margin-block:0}
.bz-g>ol{margin:8px 0;padding-inline-start:22px;display:grid;gap:8px}.bz-g>p,.bz-g li{font-size:15.5px;line-height:1.55}
.bz-bl{display:grid;gap:8px;margin-top:10px}
.bz-bl>details{background:#fff;border:1px solid #ecd9c2;border-radius:12px;padding:0 12px}
.bz-bl>details>summary{margin:0!important;padding:0!important;min-height:46px;display:flex;align-items:center;gap:8px;list-style:none;cursor:pointer;font-weight:700;font-size:15.5px;color:#3b2716}
.bz-bl>details>summary::-webkit-details-marker{display:none}.bz-bl>details>summary::after{content:"▾";margin-inline-start:auto;color:#a5431a}.bz-bl>details[open]>summary::after{transform:rotate(180deg)}
.bz-bl p{margin:0 0 8px;font-size:15px;line-height:1.55}.bz-bl>details>div{padding-bottom:6px}
.bz-l b{color:#a5431a}.bz-x{background:#7a2a10;color:#fff;border-radius:999px;font-size:13px;padding:1px 9px}
/* אותו סדר בכל המדינות: תקציר, מידע, יעדים, ובסוף הכלים */
#gd-countries>h2{order:-10!important}#gd-countries>.my-tabnote{order:-9!important}#gd-countries>.gd-tabs{order:-8!important}
#gd-countries>.ft-nav{order:96!important}#gd-countries>.bz-tabs{order:-6!important}#gd-countries>.gd-sub2{order:-7!important;margin:0}#gd-countries>.bz{order:-4!important}#gd-countries>.bz-g{order:-3!important}
#gd-countries>.bz-b{order:92!important}#gd-countries>details:is(.in-x,.ja-x){order:96!important}#gd-countries>.ft-faq{order:93!important}#gd-countries>.acc-all{order:99!important}
#gd-countries>.my-ctry{order:94!important}#gd-countries>.rm-wrap{order:95!important}
/* שם ארוך לא דוחף את מספר הלילות אל מחוץ למסך */
#gd-countries .gd-dest-head{flex-wrap:nowrap}#gd-countries .gd-dest-head h3{flex:1 1 0!important;width:0;min-width:0!important;white-space:normal!important;overflow-wrap:break-word;line-height:1.25}#gd-countries .gd-dest-head>.hm2-hd:empty{display:none}#gd-countries .gd-dest-head .gd-nights{flex:none}
@media screen{#gd-countries>.gd-dest.acc:not(.open){border:1px solid #ecd9c2;border-radius:18px;padding:12px 14px;background:#fffaf3}}
@media screen and (max-width:640px){#gd-countries .gd-dest-head h3{font-size:21px}}
/* מתחת למדריך: שורות קצרות במקום תיבות גדולות */
html[data-view=guide] .gd-wrap>section.vw-j.acc:not(.open){display:grid;grid-template-columns:44px 1fr;align-items:center;gap:0 12px;padding:12px 16px;text-align:start;margin-top:10px}
html[data-view=guide] .gd-wrap>section.vw-j.acc:not(.open)::before{margin:0;grid-row:1}
html[data-view=guide] .gd-wrap>section.vw-j.acc:not(.open)>.gd-tag{display:none}
html[data-view=guide] .gd-wrap>section.vw-j.acc:not(.open)>h2{margin:0;font-size:19px;text-align:start;display:flex;justify-content:space-between;align-items:center;min-height:44px}
/* נגישות: אזור לחיצה נוח, סימון ברור במקלדת, בלי תנועה למי שביקש */
@media (pointer:coarse){.gd-chip,.my-pl-c,.acc-all,.nv-btn.nv-btn,.my-ups summary,.ft-nav button,.ft-nav a,.gd-topbar .vw-tabs.vw-tabs button{min-height:44px!important}.nv-btn.nv-btn{min-width:44px!important}.my-ups summary{align-content:center}.ft-nav a{display:inline-flex;align-items:center}}
:is(a,button,summary,input,select,textarea,[tabindex]):focus-visible{outline:3px solid #7a2a10!important;outline-offset:2px!important}
.gd-topbar :is(a,button):focus-visible{outline-color:#fff!important}
.bz-skip{position:fixed;top:8px;inset-inline-start:8px;z-index:99999;background:#7a2a10;color:#fff;padding:12px 18px;border-radius:12px;font-weight:700;transform:translateY(-200%)}.bz-skip:focus{transform:none}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}
@media (max-width:640px){.ui-top.bz-dn{opacity:0!important;pointer-events:none!important}}
@media print{.bz-skip{display:none}}`;
document.head.appendChild(st);
// קישור דילוג לקוראי מסך ולמקלדת
const sk = document.createElement("a"); sk.className = "bz-skip"; sk.href = "#gd-countries"; sk.textContent = "דילוג למדינות";
sk.addEventListener("click", e => { e.preventDefault(); const t = document.querySelector("#gd-countries .gd-tab.is-on"); if (t) { t.scrollIntoView({ block: "center" }); t.focus(); } });
document.body.prepend(sk);
// החץ לראש הדף מופיע רק כשגוללים למעלה, כדי שלא יסתיר תוכן
let y0 = 0; document.addEventListener("scroll", e => { const s = e.target === document ? document.scrollingElement : e.target; if (!s || s.scrollHeight < s.clientHeight + 600 || s.clientHeight < 300) return; const y = s.scrollTop, d = y - y0; if (Math.abs(d) < 12) return; y0 = y; const b = document.querySelector(".ui-top"); if (b) b.classList.toggle("bz-dn", d > 0); }, { capture: true, passive: true });
}
