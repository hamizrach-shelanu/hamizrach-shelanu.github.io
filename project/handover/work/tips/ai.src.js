// "שאלו את העוזר": a small travel chat on the general site (she asked 2026-12-15, "כמו הai של אגודה").
// Answers come only from the site's own data: the recommendations (window.__RECS, with pins from maps.json),
// the site's lodgings (window.__LODGE, coordinates read from each Booking page), and what the traveller saved in
// this browser (their own lodgings, gdMyLodges, and bookings, window.__myB).
// With the viewer's Claude (capability "sample") Claude writes the answer and calls the tools below; without it, a
// simple local matcher answers the common questions (nearest café, food, spa… to my lodging; best lodging for me).
const TAG = "__TAG__";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const km = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const how = k => { const w = k * 1.3 / 4.5 * 60; if (w <= 20) return `כ־${Math.max(2, Math.round(w))} דק׳ הליכה`; const s = Math.max(3, Math.round(k * 1.35 / 28 * 60)); return `כ־${s < 10 ? s : Math.round(s / 5) * 5} דק׳ בקטנוע`; };
const mapsP = () => window.__mapsP || (window.__mapsP = fetch("maps.json?v=" + TAG).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(d => d || {}));
const RECS = () => window.__RECS || {};
const LODGE = () => window.__LODGE || {};
const norm = s => String(s || "").toLowerCase().replace(/[׳'’"״\-–—·,.()]/g, " ").replace(/\s+/g, " ").trim();
const CAT = [["בית קפה", /קפה|cafe|coffee|בראנץ|ארוחת בוקר|ארוחות בוקר/], ["מסעדה", /אוכל|לאכול|מסעד|ארוח|ערב|צהר|רעב|street food|פאד|ראמן|פו /], ["ספא", /עיסוי|מסאז|ספא|massage/], ["כושר", /יוגה|כושר|חדר כושר|gym|אימון|מואי/], ["חוף", /חוף|(^|[^א-ת])ים($|[^א-ת])|שקיע|שנורק|טבע|מפל/], ["שוק", /שוק|קניות|market/], ["סדנה", /סדנ|קורס|בישול/], ["אטרקציה", /אטרקצי|(^|[^א-ת])ברים?($|[^א-ת])|מסיב|בלילה|חיי לילה|סיור|תצפית|מקדש/]];
const CATN = { "חוף": "חוף וטבע", "אטרקציה": "מה עושים", "שוק": "שוק", "סדנה": "סדנה", "ספא": "עיסוי וספא", "מקום ליד": "טיול יום", "מסעדה": "אוכל", "בית קפה": "בית קפה", "כושר": "כושר ויוגה" };
const hasW = (h, p) => { let i = h.indexOf(p); while (i >= 0) { if (!/[\u05D0-\u05EA]/.test(h.charAt(i + p.length))) return true; i = h.indexOf(p, i + 1); } return false; };
const keyOf = (h, obj) => { h = String(h || ""); const hl = h.toLowerCase(); return Object.keys(obj || {}).find(k => k.split("/").map(x => x.trim()).some(p => p && hasW(h, p))) || Object.keys(obj || {}).find(k => (DAL[k] || []).some(p => hl.includes(p))) || Object.keys(obj || {}).find(k => hasW(h, k)); };
const rdj = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

// every place the traveller can mean by "my lodging": own lodgings first, then bookings matched to a site lodging
function myStays() {
  const out = [], own = rdj("gdMyLodges") || {};
  for (const [dest, L] of Object.entries(own)) for (const x of (L || [])) out.push({ src: "own", dest, n: x.n, la: x.la, lo: x.lo, u: x.u || "" });
  for (const b of (window.__myB || [])) {
    if (b.del || /טיס|flight|אוטובוס|מעבור|רכבת|bus|ferry/i.test(String(b.type || "") + " " + String(b.title || ""))) continue;
    const dest = b.dest || "", nm = b.title || "", L = LODGE()[keyOf(dest, LODGE()) || ""] || [];
    const hit = L.find(l => norm(nm).includes(norm(l.n).split(" ").slice(0, 2).join(" ")) || norm(l.n).includes(norm(nm)));
    out.push({ src: "booking", dest, n: nm, from: b.from || "", to: b.to || "", la: hit ? hit.la : null, lo: hit ? hit.lo : null, u: hit ? hit.u : "" });
  }
  return out;
}
// the stay a question most likely means: one named in the text, then one in a named destination, then today's, then the next one
function pickStay(q, stays) {
  const t = norm(q), d = today();
  return stays.find(s => s.n && t.includes(norm(s.n).split(" ").slice(0, 2).join(" ")))
    || stays.find(s => s.dest && t.includes(norm(s.dest.split("/")[0])))
    || stays.find(s => s.from && s.from <= d && (!s.to || s.to > d))
    || stays.filter(s => s.from && s.from > d).sort((a, b) => a.from < b.from ? -1 : 1)[0]
    || (stays.length === 1 ? stays[0] : null);
}
async function nearby({ dest, lat, lng, lodging, category, limit }) {
  const M = await mapsP(); let la = lat, lo = lng, key = keyOf(dest, RECS()) || keyOf(dest, M);
  if ((la == null || lo == null) && lodging) {
    const s = myStays().find(x => norm(x.n) === norm(lodging) || norm(x.n).includes(norm(lodging)) || norm(lodging).includes(norm(x.n)));
    const L = Object.entries(LODGE()).flatMap(([k, a]) => a.map(x => ({ ...x, dest: k })));
    const l = s && s.la != null ? s : L.find(x => norm(x.n).includes(norm(lodging)) || norm(lodging).includes(norm(x.n).split(" ").slice(0, 2).join(" ")));
    if (l) { la = l.la; lo = l.lo; key = key || keyOf(l.dest, RECS()); }
  }
  if (!key) return { error: "לא זוהה יעד. היעדים: " + Object.keys(RECS()).join(", ") };
  const pins = (M[key] && M[key].pins) || {}, all = (RECS()[key] || []).filter(r => !category || r.cat === category);
  if (la == null || lo == null) return { dest: key, note: "אין מיקום ללינה, אז אין מרחקים. אלה ההמלצות ביעד.", places: all.slice(0, limit || 6).map(r => ({ name: r.n, cat: CATN[r.cat] || r.cat, about: r.d, caveat: r.c, price: r.p, rating: r.m, where: r.dist, link: r.u })) };
  const rows = all.filter(r => pins[r.id]).map(r => ({ r, k: km(la, lo, pins[r.id][0], pins[r.id][1]) })).sort((a, b) => a.k - b.k).slice(0, limit || 5);
  return { dest: key, from: lodging || "המיקום שנבחר", places: rows.map(({ r, k }) => ({ name: r.n, cat: CATN[r.cat] || r.cat, km: +k.toFixed(2), time: how(k), about: r.d, caveat: r.c, price: r.p, rating: r.m, link: r.u })), unmapped: all.filter(r => !pins[r.id]).map(r => r.n).slice(0, 5) };
}
function lodgings({ dest }) {
  const key = keyOf(dest, LODGE()); if (!key) return { error: "אין לינות ליעד הזה באתר. יעדים עם לינות: " + Object.keys(LODGE()).join(", ") };
  return { dest: key, lodgings: LODGE()[key].map(l => ({ name: l.n, price: l.p, score: l.s, reviews: l.r, notes: l.c, centre: l.ctr || "", link: l.u })) };
}
const TOOLS = [
  { name: "my_stays", description: "הלינות של המטייל: לינות שהוסיף באתר (עם מיקום) והזמנות ששמר (עם תאריכים). להתחיל מכאן בכל שאלה על 'הלינה שלי'.", inputSchema: { type: "object", properties: {} }, execute: () => ({ today: today(), stays: myStays().map(s => ({ name: s.n, dest: s.dest, from: s.from, to: s.to, hasLocation: s.la != null })) }) },
  { name: "nearby", description: "המלצות האתר ביעד, ממוינות לפי מרחק מלינה (שם) או מנקודה (lat,lng). category אחת מ: בית קפה, מסעדה, ספא, כושר, חוף, שוק, סדנה, אטרקציה, מקום ליד. בלי category: הכל.", inputSchema: { type: "object", properties: { dest: { type: "string" }, lodging: { type: "string" }, lat: { type: "number" }, lng: { type: "number" }, category: { type: "string" }, limit: { type: "number" } } }, execute: nearby },
  { name: "site_lodgings", description: "הלינות שהאתר ממליץ עליהן ביעד: מחיר, ציון, מספר ביקורות, הערות מהביקורות וקישור.", inputSchema: { type: "object", properties: { dest: { type: "string" } }, required: ["dest"] }, execute: lodgings },
  { name: "my_trip", description: "נתונים מהטיול האישי שנשמרו במכשיר: טיסות והזמנות, איפה ישנים בתאריך מסוים, ביטול חינם, הוצאות. להשתמש בזה בכל שאלה על הטיול שלהם עצמם.", inputSchema: { type: "object", properties: { question: { type: "string" } }, required: ["question"] }, execute: ({ question }) => ({ answer: tripAns(String(question || "")) || "אין במכשיר נתונים על זה." }) },
  { name: "site_facts", description: "עובדות מתוך האתר לפי שאלה במילים: ויזה לכל מדינה (דרכון ישראלי), עונה ומזג אוויר לפי יעד וחודש, כמה ימים/לילות, איך מגיעים בין שני יעדים, עלויות לפי מדינה, לינות לפי תקציב ללילה, מסעדות טבעוניות/צמחוניות, כסף וכספומטים, סים, אפליקציות מוניות ורישיון לקטנוע לכל מדינה. להשתמש בזה לפני שעונים על כל שאלה כזו.", inputSchema: { type: "object", properties: { question: { type: "string" } }, required: ["question"] }, execute: ({ question }) => ({ answer: facts(String(question || "")) || "אין באתר מידע על זה." }) },
  { name: "destinations", description: "רשימת היעדים באתר.", inputSchema: { type: "object", properties: {} }, execute: () => ({ recs: Object.keys(RECS()), lodgings: Object.keys(LODGE()) }) }
];
const SYS = `את/ה העוזר של אתר הטיול "המזרח שלנו" לזוג ישראלי שמטייל בדרום־מזרח אסיה. עונים בעברית, קצר וחם, בגובה העיניים, כמו חבר שכבר היה שם. בלי רשימות ארוכות: 2–4 המלצות לכל היותר, כל אחת בשורה עם המרחק/זמן ומשפט למה דווקא היא.
כללים:
- ממליצים רק על מקומות שהכלים מחזירים (המלצות ולינות האתר). לא ממציאים מקומות, מחירים, ציונים או שעות פתיחה.
- כששואלים על "הלינה שלי" — קודם my_stays. אם יש כמה ולא ברור איזו, לשאול בקצרה. אם אין לינה שמורה — לבקש את שם הלינה או היעד, ולהזכיר שאפשר להוסיף לינה באתר ("לינה משלכם") עם מיקום במפה.
- מרחקים הם הערכה (קו אוויר ועוד תוספת לדרך). לכתוב "כ־".
- בחירת לינה: להשוות לפי מה שחשוב להם (מיקום במרכז העניינים, תקציב, ביקורות כתובות), להמליץ על אחת או שתיים ולהגיד בכנות את החיסרון.
- אם אין במידע תשובה — להגיד את זה.`;

function css() {
  if (document.getElementById("ai-css")) return; const s = document.createElement("style"); s.id = "ai-css";
  s.textContent = `.ai-fab{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;border:0;border-radius:999px;padding:12px 16px;font:600 15px inherit;font-family:inherit;background:#3b2716;color:#fff8ef;box-shadow:0 8px 22px #0004;cursor:pointer;display:flex;gap:8px;align-items:center;min-height:48px}
.ai-fab span{transition:max-width .25s,opacity .2s;max-width:160px;overflow:hidden;white-space:nowrap;display:inline-block}.ai-fab.mini{padding:12px 15px}.ai-fab.mini span{max-width:0;opacity:0}.ai-fab.mini::after{content:"💬";font-size:18px;line-height:1}
.ai-fab i{width:9px;height:9px;border-radius:50%;background:#f4a259;display:inline-block}
.ai-p{position:fixed;inset:auto 0 0 0;z-index:9999;max-height:86vh;height:640px;background:#fff8ef;color:#3b2716;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px #0005;display:none;flex-direction:column;font-family:inherit;direction:rtl}
@media(min-width:700px){.ai-p{inset:auto auto 18px 18px;width:400px;border-radius:20px}}
.ai-p.on{display:flex}.ai-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #ecdcc6}
.ai-h b{font-size:18px;flex:1}.ai-h button{border:0;background:none;font-size:22px;color:#8a7760;cursor:pointer;min-width:44px;min-height:44px}
.ai-m{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.ai-b{max-width:88%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;line-height:1.5;font-size:15.5px;overflow-wrap:anywhere}
.ai-b.u{align-self:flex-start;background:#3b2716;color:#fff8ef;border-bottom-right-radius:4px}
.ai-b.a{align-self:flex-end;background:#fff;border:1px solid #ecdcc6;border-bottom-left-radius:4px}
.ai-b a{color:#a5431a;font-weight:600}
.ai-c{display:flex;gap:8px;overflow-x:auto;padding:0 14px 8px}.ai-c button{flex:none;border:1px solid #e3c9a6;background:#fff;color:#7a4a1e;border-radius:999px;padding:8px 12px;font:14px inherit;font-family:inherit;cursor:pointer;min-height:40px}
.ai-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #ecdcc6}
.ai-f input{flex:1;font:16px inherit;font-family:inherit;border:1px solid #e3c9a6;border-radius:12px;padding:10px 12px;background:#fff;color:#3b2716}
.ai-f button{border:0;border-radius:12px;background:#a5431a;color:#fff;font:600 15px inherit;font-family:inherit;padding:0 16px;min-height:44px;cursor:pointer}
.ai-t{display:flex;gap:6px;overflow-x:auto;padding:8px 14px 0}.ai-t button,.ai-srch{flex:none;border:1px dashed #d9b48c;background:#fffaf3;color:#7a2a10;border-radius:999px;padding:6px 12px;font:13.5px inherit;font-family:inherit;cursor:pointer;min-height:38px}.ai-srch{display:block;margin-top:8px}
.ai-n{font-size:12.5px;color:#8a7760;padding:0 16px 6px}`;
  document.head.appendChild(s);
}
let sample = null, hist = [];
const linkify = t => esc(t).replace(/https:\/\/(?:[^\s<()]|\([^\s<()]*\))+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">לפתוח</a>`);
function add(box, who, text) { const d = document.createElement("div"); d.className = "ai-b " + who; d.innerHTML = linkify(text); box.appendChild(d); box.scrollTop = box.scrollHeight; return d; }

// ---- facts from the rest of the site: visa, season by month, days, transfers, costs, lodgings by budget, diet (added 15.12.2026) ----
const PLAN = () => window.__PLAN || null;
const CTRY = [["תאילנד", /תאילנד|תאי(?![א-ת])/], ["לאוס", /לאוס/], ["וייטנאם", /וי?יטנאם|ויאטנם|וויטנאם/], ["הפיליפינים", /פיליפינ/], ["סרי לנקה", /סרי ?לנקה|ציילון/], ["קמבודיה", /קמבודי/], ["הודו", /הודו/], ["יפן", /יפן/]];
const MONS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
const strip = h => { const d = document.createElement("div"); d.innerHTML = String(h || "").replace(/<\/(div|p|span|b|strong|dt|dd|li|h\d)>|<br\s*\/?>/g, "$& "); return d.textContent.replace(/\s+/g, " ").trim(); };
const ctryIn = q => (CTRY.find(([, re]) => re.test(q)) || [])[0] || "";
const allDests = () => { const P = PLAN(); return [...new Set([...(P ? Object.keys(P.NIGHTS) : []), ...Object.keys(LODGE()), ...Object.keys(RECS())])]; };
const DAL = {"שירגאו": ["שירגאו", "סיארגאו", "שיארגאו", "סירגאו", "שרגאו", "ג׳נרל לונה", "גנרל לונה", "siargao", "general luna"], "דאלאת": ["דאלאת", "דלאט", "דה לאט", "דלאת", "דאלט", "דאלאט", "da lat", "dalat", "đà lạt"], "לואנג נאמתה": ["לואנג נאמתה", "לואנג נמתה", "לואנג נאם תה", "נאמתה", "luang namtha", "luang nam tha", "namtha", "na teuy", "נה טוי"], "הלופ של טאקק": ["טאקק", "תאקק", "טאקהק", "תאקהק", "thakhek", "tha khaek", "thakhaek", "קונג לור", "קונגלור", "kong lor", "konglor", "kong lo"], "הלופ של פקסה / רמת בולאבן": ["פקסה", "פאקסה", "פאקסא", "pakse", "paksé", "בולאבן", "בולובן", "בולוון", "bolaven", "פאקסונג", "paksong", "צמפסק", "champasak", "ואט פו", "vat phou", "wat phu"], "דון דט / 4000 האיים": ["דון דט", "דון דאט", "4000 האיים", "ארבעת אלפים האיים", "4000 איים", "don det", "dondet", "4000 islands", "4,000 islands", "si phan don", "סי פאן דון", "דון קון", "don khon", "nakasang", "נקסאנג"]};
const destHits = q => { const t = " " + norm(q) + " "; const hits = []; for (const d of allDests()) for (const part of [...d.split("/"), ...(DAL[d] || [])].map(x => norm(x)).filter(Boolean)) { const i = t.indexOf(part); if (i >= 0 && hasW(t, part)) { hits.push([i, d]); break; } } return hits.sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((d, i, a) => a.indexOf(d) === i); };
const ctryOfDest = d => { const P = PLAN(); if (P) for (const [c, v] of Object.entries(P.C)) if (v.stops.some(s => s[0] === d)) return c; const T = (window.__TIPS || {}).d || {}; return (T[d] || {}).cc || ""; };
const monthIn = q0 => { let q = " " + norm(q0) + " "; for (const d of allDests()) for (const part of d.split("/").map(x => norm(x)).filter(x => x.length > 2)) q = q.split(part).join(" "); const i = MONS.findIndex(m => q.includes(m)); if (i >= 0) return i + 1; if (/החודש|עכשיו/.test(q)) return new Date().getMonth() + 1; return 0; };
const priceN = p => { const m = String(p || "").replace(/,/g, "").match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
const cards = () => [...document.querySelectorAll(".ch-card")].map(c => { const o = { n: (c.querySelector("h4")?.childNodes[0]?.textContent || "").trim() }; for (const m of c.querySelectorAll(".m")) { const k = (m.querySelector("b")?.textContent || "").replace(":", "").trim(); o[k] = m.textContent.replace(/^[^:]*:\s*/, "").trim(); } return o; }).filter(o => o.n);
const SZ = { G: "✅ עונה טובה", O: "⚠️ בסדר, עם הסתייגות", B: "❌ לא העונה" };
const goodMonths = d => { const P = PLAN(); const x = P && P.M[d]; if (!x || !x.sz) return ""; const g = [...x.sz].map((s, i) => s === "G" ? MONS[i] : "").filter(Boolean); return g.length ? g.join(", ") : ""; };
// follow-ups and "most recommended / cheapest" (Talia 20.12.2026: "איזה הכי מומלצת וזולה" right after "מכבסה לידי")
let ctx = null;
const WANT = q => ({ rec: /מומלצ|מומלץ|הכי טוב|ביקורות|דירוג|הכי שווה/.test(q) || (/שווה|מה עושים|מה לעשות|מה יש לעשות|דברים לעשות|אטרקציות|מה לראות|מה יש ב/.test(q) && !/ליד|קרוב|במרחק|הליכה/.test(q)), cheap: /זול|חסכונ|מחיר נמוך/.test(q) });
const isFollow = q => { const w = WANT(q); return (w.rec || w.cheap) && q.trim().length < 40 && !destHits(q).length && !ctryIn(q) && !CAT.some(([, re]) => re.test(q)) && !(window.__svc && window.__svc.match(q)) && !/לינ|לישון|מלון|הוסטל|מדינה/.test(q); };
const CTRYK = d => { const c = ctryOfDest(d); return c === "הודו" ? "india" : c === "סרי לנקה" ? "srilanka" : ""; };
function rank(dest, cat, q) {
  const RV = window.__RVD || {}, PL = window.__pl, w = WANT(q), ck = CTRYK(dest), LV = { free: 0, cheap: 1, mid: 2, high: 3 };
  const sc = id => { const v = RV[id]; return v ? (v[1] * v[0] + 100 * 4.3) / (v[1] + 100) : -1; };
  let L = (RECS()[dest] || []).filter(r => !cat || r.cat === cat).filter(r => cat || !/עושים|לעשות|לראות|אטרקצי|שווה|לבקר/.test(q) || /אוכל|לאכול|קפה|מסעד/.test(q) || !/מסעדה|בית קפה/.test(r.cat)).map(r => ({ r, s: sc(r.id), l: PL ? PL.level(r.p, r.cat, ck) : null }));
  if (!L.length) return "";
  if (w.cheap && w.rec) { const c = L.filter(x => x.l === "free" || x.l === "cheap"); if (c.length) L = c; L.sort((a, b) => b.s - a.s); }
  else if (w.cheap) L.sort((a, b) => (LV[a.l] ?? 2.5) - (LV[b.l] ?? 2.5) || b.s - a.s);
  else L.sort((a, b) => b.s - a.s);
  const what = w.cheap && w.rec ? "הכי מומלצים מבין הזולים" : w.cheap ? "מהזול" : "הכי מומלצים לפי הביקורות";
  return `${cat ? CATN[cat] || cat : "המלצות"} ב${dest}, ${what}:\n` + L.slice(0, cat ? 3 : 5).map(({ r, l }) => { const v = RV[r.id]; return `• ${r.n}${v ? ` · גוגל ${v[0]} מ־${Number(v[1]).toLocaleString("en")} ביקורות` : ""}${l && PL ? " · " + PL.W[l][1] : ""}${r.p ? "\n  מחיר: " + r.p : ""}${r.u ? "\n" + r.u : ""}`; }).join("\n") + (L.slice(0, cat ? 3 : 5).every(x => x.s < 0) ? "\n\nלמקומות האלה אין לי דירוג מגוגל, אז הסדר לא לפי ביקורות." : "");
}
const px = (p, w) => p + (/^ו[^ו]/.test(w || "") ? "ו" : "") + (w || "");
function facts(q) {
  const P = PLAN(), dh = destHits(q), d0 = dh[0] || "", c0 = ctryIn(q) || (d0 ? ctryOfDest(d0) : ""), mon = monthIn(q);
  // visa
  if (/ויז|דרכון|כניסה ל|אשר(ה|ת)|e-?visa|(^|[^a-z])eta([^a-z]|$)/i.test(q)) {
    if (!c0) return "על איזו מדינה? יש באתר מידע על ויזה לתאילנד, לאוס, וייטנאם, הפיליפינים, סרי לנקה, קמבודיה, הודו ויפן, לבעלי דרכון ישראלי.";
    const v = (window.__ftVisa || {})[c0]; if (!v) return "אין לי מידע על ויזה " + px("ל", c0) + ".";
    return `ויזה ${px("ל", c0)} (לבעלי דרכון ישראלי, לפי מה שבדקנו באתר):\n${strip(v).replace(/מקורות רשמיים.*$/, "").trim()}\n\nכדאי לוודא באתר הרשמי לפני הטיסה. המקורות מופיעים בפרק של ${c0}, ב״בדיקת ויזה מהירה״.`;
  }
  // money, ATMs, SIM, apps, scooter licence: from the country tips on the site
  if (/כספומט|ATM|מזומן|למשוך|משיכה|מטבע|כרטיס אשראי|טיפ(?![א-ת])|סים|eSIM|אינטרנט בטלפון|גלישה|אפליקצי|מונית|מוניות|Grab|קטנוע|אופנוע|רישיון/i.test(q) && !/ממיר|להמיר|כמה זה ב/.test(q)) {
    const TC = (window.__TIPS || {}).c || {};
    if (!c0) return "על איזו מדינה? למשל: כספומט בווייטנאם, סים בתאילנד, אפליקציית מוניות בלאוס.";
    const t = TC[c0]; if (!t) return "אין לי באתר מידע כזה על " + c0 + ".";
    if (/סים|eSIM|אינטרנט בטלפון|גלישה/i.test(q) && t.sim) return `סים ${px("ב", c0)}: ${strip(t.sim.best || "")}`;
    if (/אפליקצי|מונית|מוניות|Grab/i.test(q) && t.apps && t.apps.length) return `אפליקציות שימושיות ${px("ב", c0)}:\n` + t.apps.map(a => `• ${a.n}: ${a.d}`).join("\n");
    if (/קטנוע|אופנוע|רישיון/.test(q) && t.bike) return `קטנוע ${px("ב", c0)}: ${strip(t.bike)}`;
    if (t.money) return `כסף ${px("ב", c0)}: ${strip(t.money)}\n\nבחלק ״מחשבון מטבע״ ב״הטיול שלכם״ אפשר להמיר לשקלים.`;
  }
  // diet
  if (/טבעונ|צמחונ|vegan|vegetarian|ללא גלוטן|כשר|חב״ד|חבד/i.test(q)) {
    const key = d0 && keyOf(d0, RECS()); if (!key) return "באיזה יעד? למשל: מסעדה טבעונית בצ׳יאנג מאי.";
    const re = /כשר|חב״ד|חבד/.test(q) ? /כשר|חב״ד|חבד/ : /ללא גלוטן/.test(q) ? /גלוטן/ : /טבעונ|צמחונ|vegan|vegetarian/i;
    const neg = /(אין|בלי|לא)[^.]{0,14}(צמחונ|טבעונ|גלוטן|כשר)/;
    const R = (RECS()[key] || []).filter(r => { const t = (r.d || "") + " " + (r.c || "") + " " + (r.n || ""); return re.test(t) && !neg.test(t); }).sort((a, b) => (/מסעדה|בית קפה/.test(b.cat) ? 1 : 0) - (/מסעדה|בית קפה/.test(a.cat) ? 1 : 0));
    if (!R.length) return `לא מצאתי ב${key} המלצה באתר שכתוב בה במפורש ${/חב״ד|חבד/.test(q) ? "בית חב״ד" : /כשר/.test(q) ? "כשר" : /גלוטן/.test(q) ? "ללא גלוטן" : "טבעוני או צמחוני"}. לא אמליץ על מקום בלי לדעת.`;
    return `ב${key}, המלצות שכתוב בהן במפורש:\n` + R.slice(0, 4).map(r => `• ${r.n}${/\d/.test(r.m || "") ? " · " + r.m : ""}\n  ${r.d || ""}${r.u ? "\n" + r.u : ""}`).join("\n");
  }
  // transfers between two destinations
  if (dh.length >= 2 && /איך|מגיעים|עוברים|נוסעים|להגיע|לעבור|טיסה|אוטובוס|רכבת|מעבורת|מ.+ל/.test(q) && P) {
    const [a, b] = dh, l = P.L[a + ">" + b] || P.L[b + ">" + a];
    if (l) return `מ${a} ל${b}: ${l[0]}. ${l[1] >= 1 ? "זה יום מעבר שלם." : "בערך חצי יום."}${/כמה עולה|מחיר/.test(q) ? "\nמחירים של טיסות ואוטובוסים משתנים, ואין לי מחיר מעודכן. בודקים ב־12Go או ב־Skyscanner לתאריך שלכם." : ""}`;
    return `אין לי באתר דרך הגעה ישירה בין ${a} ל${b}${ctryOfDest(a) !== ctryOfDest(b) ? " (הם במדינות שונות, אז כנראה טיסה)" : ""}. ב״בונים מסלול״ רואים את כל המעברים בין היעדים של אותה מדינה.`;
  }
  // rainy day: indoor ideas from the site's recommendations
  if (/גשום|יום גשם|כשיורד גשם|יורד גשם/.test(q) && /מה (עושים|לעשות)|רעיונות|לאן/.test(q)) {
    const key = d0 && keyOf(d0, RECS()); if (!key) return "באיזה יעד? למשל: מה עושים בהוי אן ביום גשום.";
    const R = (RECS()[key] || []).filter(r => /סדנה|ספא|בית קפה|שוק/.test(r.cat) || /מוזיאון|סדנ|בישול|עיסוי|מקורה|בפנים/.test(r.d || ""));
    if (!R.length) return `לא מצאתי ב${key} המלצות באתר שמתאימות ליום גשום.`;
    return `ביום גשום ב${key}, דברים שעושים בפנים:\n` + R.slice(0, 4).map(r => `• ${r.n} (${CATN[r.cat] || r.cat})\n  ${r.d || ""}${r.u ? "\n" + r.u : ""}`).join("\n");
  }
  // season / weather
  if (/מזג|עונה|עונת|עונות|מתי (כדאי|טוב|הכי)|גשם|גשום|קר |קר$|חם|לחות|מונסון|טייפון|אובך/.test(q) && P) {
    if (d0 && P.M[d0]) {
      if (mon) { const s = P.season(d0, mon); return `${d0} ב${MONS[mon - 1]}: ${SZ[s.s] || ""}${s.note ? ". " + s.note : ""}.\n${goodMonths(d0) ? "החודשים הכי טובים: " + goodMonths(d0) + "." : ""}`; }
      return `${d0}: החודשים הכי טובים הם ${goodMonths(d0) || "לא ידוע"}.${P.M[d0].n && P.M[d0].n.length ? "\n" + P.M[d0].n.map(([sp, t]) => `• חודשים ${sp}: ${t}`).join("\n") : ""}`;
    }
    if (c0) {
      const st = (P.C[c0] || {}).stops || [];
      if (mon) return `${c0} ב${MONS[mon - 1]}, לפי יעד:\n` + st.map(([n]) => { const s = P.season(n, mon); return `• ${n}: ${SZ[s.s] || ""}${s.note ? " · " + s.note : ""}`; }).join("\n");
      const cd = cards().find(x => x.n === c0); return `${c0}: ${cd && cd["עונה"] ? cd["עונה"] : ""}\nכתבו גם חודש (למשל: ${c0} במרץ) ואפרט לכל יעד.`;
    }
    return "על איזה יעד או מדינה, ובאיזה חודש? למשל: מזג האוויר בסאפה בינואר.";
  }
  // how many days
  if (/כמה (ימים|זמן|לילות|שבועות)|מספיק .*(ימים|שבוע)/.test(q)) {
    if (d0 && P && P.NIGHTS[d0]) { const [a, b] = P.NIGHTS[d0]; return `ב${d0} מספיקים ${a}–${b} לילות.`; }
    if (c0) { const cd = cards().find(x => x.n === c0); const st = P && P.C[c0] ? P.C[c0].stops.map(([n]) => P.NIGHTS[n] ? `${n} ${P.NIGHTS[n][0]}–${P.NIGHTS[n][1]}` : n).join(" · ") : ""; return `${c0}: זמן מומלץ ${cd ? cd["זמן מומלץ"] : "לא ידוע"}.${st ? "\nלילות לכל יעד: " + st + "." : ""}\nב״בונים מסלול״ בוחרים כמה ימים יש לכם, והמסלול מסתדר לבד.`; }
  }
  // lodgings, optionally under a nightly budget
  if (/לישון|לינ|מלון|הוסטל|גסטהאוס|חדר|airbnb|איירבי/i.test(q)) {
    const key = d0 && keyOf(d0, LODGE()); if (!key) return "באיזה יעד? כתבו למשל: איפה לישון בהאנוי עד 120 ₪.";
    const bm = q.replace(/,/g, "").match(/(\d{2,4})\s*(₪|ש״ח|ש"ח|שח|שקל)/) || q.match(/עד\s*(\d{2,4})/); const cap = bm ? +bm[1] : 0;
    let L = LODGE()[key].map(l => ({ ...l, pn: priceN(l.p) }));
    const all = L.length; if (cap) L = L.filter(l => l.pn != null && l.pn <= cap);
    if (/זול/.test(q)) L.sort((a, b) => (a.pn ?? 1e9) - (b.pn ?? 1e9)); else L.sort((a, b) => (parseFloat(b.s) || 0) - (parseFloat(a.s) || 0));
    if (!L.length) { const mn = Math.min(...LODGE()[key].map(l => priceN(l.p)).filter(x => x != null)); return `אין ב${key} לינה מהאתר עד ${cap} ₪ ללילה. הזולה ביותר באתר: כ־${mn} ₪.`; }
    return `${cap ? `לינות ב${key} עד ${cap} ₪ ללילה (${L.length} מתוך ${all})` : `הלינות ב${key}`}, ${/זול/.test(q) ? "מהזולה" : "מהציון הגבוה"}:\n` + L.slice(0, 3).map(l => `• ${l.n}: ${l.p || ""}${l.s ? " · ציון " + l.s : ""}${l.r ? " · " + l.r + " ביקורות" : ""}${l.u ? "\n" + l.u : ""}`).join("\n") + "\n\nמחירים משוערים. בכרטיס של כל לינה יש את התקציר מהביקורות.";
  }
  // cheapest country / destination
  if (/הכי זול|זול(ה)? (יותר|ביותר)|תקציב|כמה עולה|עלות/.test(q) && !d0 && !CAT.some(([, re]) => re.test(q)) && (/מדינ|ארץ|ארצות/.test(q) || !ctx)) {
    const cs = cards().filter(x => x["עלות"]); if (!cs.length) return "";
    return "עלויות לפי מדינה (הערכה מהאתר):\n" + cs.map(x => `• ${x.n}: ${x["עלות"]}`).join("\n") + "\n\nבדרך כלל וייטנאם, לאוס והודו הכי זולות. יפן והפיליפינים הכי יקרות.";
  }
  // packing
  if (/לארוז|ציוד|מה לקחת|מה להביא/.test(q)) return "יש באתר רשימת אריזה עם סימון ✓, בחלק ״מה לארוז״ בתחתית העמוד." + (/טרק|סאפה|הא ג׳יאנג|הרים/.test(q) ? "\nלטרק בצפון וייטנאם ולאוס בחורף: שכבות חמות למערב, מעיל גשם, נעליים עם אחיזה ופנס." : "");
  return "";
}
// answers about their own trip (flights, bookings, where we sleep, expenses), made by the search panel's answer makers
const tripAns = q => { const A = window.__asst; if (!A || !A.providers || !A.qwords) return ""; const words = A.qwords(q); const out = [];
  for (const pr of A.providers) { try { const r = pr(q, words); if (r) out.push(...[].concat(r)); } catch (e) {} }
  return out.slice(0, 3).map(a => `${strip(a.h)}${a.b ? ": " + strip(a.b) : ""}`).join("\n\n"); };
// search every recommendation on the site (name, description, notes, category) for the question's words
const SFSTOP = new Set("של על עם את זה זו מה איפה איך יש אני אנחנו לנו לי מקום מקומות הכי טוב טובה כדאי אפשר רוצה רוצים מחפש מחפשת בבקשה תמליץ תמליצי המלצה המלצות באתר לא כן גם או לעשות לאכול לראות ללכת לטוס לנסוע לעשות שווה יודע יודעת יכול יכולה צריך צריכים משהו דברים עושים עושה הולכים נוסעים טסים אוכלים רואים מומלץ מומלצת טובים יותר איזה איזו אילו עשות אכול ראות לכת נסוע בקר".split(" "));
const siteFind = q => { const R0 = RECS(); const w = String(q).toLowerCase().replace(/[^\u0590-\u05FFa-z0-9 ]/g, " ").split(/\s+/).map(x => x.replace(/^[ובהלמש](?=[\u0590-\u05FF]{3})/, "")).filter(x => x.length >= 3 && !SFSTOP.has(x)).map(x => x.length >= 5 ? x.replace(/(ות|ים|ה)$/, "") : x); if (!w.length) return "";
  const hits = []; for (const [d, L] of Object.entries(R0 || {})) for (const r of L || []) { const t = [r.n, r.d, r.c, r.cat, r.dist].join(" ").toLowerCase(); const k = w.filter(x => t.includes(x)).length; if (k) hits.push([k + (String(r.n).toLowerCase().includes(w[0]) ? .5 : 0), d, r]); }
  if (!hits.length) return ""; hits.sort((a, b) => b[0] - a[0]); const top = hits[0][0]; if (top < Math.min(2, w.length)) return "";
  return "מצאתי במדריך:\n" + hits.filter(h => h[0] >= top - .5).slice(0, 4).map(([, d, r]) => `• ${r.n} (${d})${r.d ? ": " + r.d : ""}${r.u ? "\n" + r.u : ""}`).join("\n"); };
// aichat 23.12.2026: spelling, synonyms, typos, follow-ups, small talk and more question shapes, all from the site's data
const HELP = "אני עונה מתוך המידע שבאתר. אפשר לשאול למשל:\n• מה עושים בצ׳יאנג מאי / איפה אוכלים בפאי\n• לינה זולה בדאלאת עד 100 ₪\n• מזג האוויר בסאפה בינואר / לאן כדאי לטוס בפברואר\n• כמה ימים בהוי אן / פאי או צ׳יאנג מאי?\n• איך מגיעים מבנגקוק לקו טאו\n• ויזה לווייטנאם, סים בפיליפינים, כספומט בלאוס\n• כמה עולה קטנוע בפאי, ממה להיזהר בהאנוי\n• 🗺️ תבנה לי מסלול לתאילנד לשבועיים\nאפשר גם לשאול המשך, כמו ״ומה עם לינה שם?״";
const GER = q => String(q || "").replace(/([גזצתחש])['’`]/g, "$1׳").replace(/([א-ת])["“”]([א-ת])/g, "$1״$2");
const ENN = { "bangkok": "בנגקוק", "chiang mai": "צ׳יאנג מאי", "pai": "פאי", "koh tao": "קו טאו", "ko tao": "קו טאו", "koh phangan": "קו פנגן", "ko phangan": "קו פנגן", "hanoi": "האנוי", "ninh binh": "נין בין", "sapa": "סאפה", "ha giang": "הא ג׳יאנג", "hue": "הואה", "hoi an": "הוי אן", "da nang": "הוי אן", "ho chi minh": "הו צ׳י מין", "saigon": "הו צ׳י מין", "phu quoc": "פו קווק", "luang prabang": "לואנג פרבאנג", "vang vieng": "ואנג ויינג", "vientiane": "ויינטיאן", "el nido": "אל נידו", "coron": "קורון", "boracay": "בורקאי", "kandy": "קנדי", "ella": "אלה", "mirissa": "מיריסה", "siem reap": "סיאם ריפ", "phnom penh": "פנום פן", "kampot": "קמפוט", "tokyo": "טוקיו", "kyoto": "קיוטו", "osaka": "אוסקה", "rishikesh": "רישיקש" };
const HEN = { "סייגון": "הו צ׳י מין", "הוצימין": "הו צ׳י מין", "קופנגן": "קו פנגן", "קוטאו": "קו טאו", "דה נאנג": "הוי אן", "דנאנג": "הוי אן", "אנגקור": "סיאם ריפ" };
const SYN = [[/אשרה|אשרת/, "ויזה"], [/חב״ד|חבד/, "כשר"], [/ללון|מקום לישון|איפה ישנים|גסט ?האוס|בית הארחה/, "לינה"],
  [/טמפרטור|כמה מעלות|חם שם|קר שם|יורד גשם|אקלים|מה לגבי גשם/, "מזג"], [/כמה זמן להישאר|כמה זמן לבלות|כמה זמן צריך|כמה לילות|כמה זמן מומלץ/, "כמה ימים"],
  [/אוכל טוב|הכי טעים|מסעדה טובה|איפה כדאי לאכול/, "מומלץ"], [/טעים/, "אוכל"], [/מה לראות|שווה לראות|לבקר/, "הכי שווה"]];
const STOPF = new Set("המפה המפות הכי היום הזה הזאת אותה אותו מאוד כמה למה איפה מתי שבוע שבועות חודש חודשים ימים לילות לינה לינות מלון אוכל חוף חופים שוק שווקים קפה טיול טיולים מסלול מומלץ ויזה כסף זמן שווה".split(" "));
const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let pr = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c.push(Math.min(pr[j] + 1, c[j - 1] + 1, pr[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); pr = c; } return pr[b.length]; };
const fuzzDest = q => { const w = norm(q).split(" ").filter(Boolean), al = [];
  for (const d of allDests()) for (const x of [...d.split("/"), ...(DAL[d] || [])]) { const a = norm(x).replace(/\s+/g, ""); if (a.length >= 4 && /[א-ת]/.test(a)) al.push([a, d]); }
  for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= w.length; i++) { const part = w.slice(i, i + n); if (n === 1 && STOPF.has(part[0])) continue; const g = part.join("");
    for (const v of [g, g.replace(/^[בלמוה]/, ""), g.replace(/^(ול|וב|ומ|מה|בה|לה)/, "")]) { if (v.length < 4 || STOPF.has(v)) continue; const tol = v.length >= 7 ? 2 : 1; for (const [a, d] of al) if (lev(v, a) <= tol) return d; } }
  return ""; };
let lastDest = "";
const enrich = q0 => { let q = GER(q0); const ql = " " + q.toLowerCase().replace(/[^a-z\u0590-\u05ff]+/g, " ") + " ";
  for (const [e, h] of Object.entries(ENN)) if (ql.includes(" " + e + " ")) q += " ב" + h;
  for (const [h, c] of Object.entries(HEN)) if (q.includes(h)) q += " ב" + c;
  for (const [re, w] of SYN) if (re.test(q)) q += " " + w;
  if (!destHits(q).length && !keyOf(q, RECS()) && !ctryIn(q)) { const f = fuzzDest(q); if (f) q += " ב" + f.split("/")[0].trim(); }
  if (lastDest && !destHits(q).length && !ctryIn(q) && !/לאן|איזו מדינה|איזה יעד|אילו יעדים/.test(q) && (/(^|\s)(שם|לשם|משם|באותו מקום|באזור|בעיר|באי)(?=$|[\s?!.,])/.test(q) || /^\s*ו[א-ת]/.test(q0) || /^מה עם(\s|$)/.test(q0.trim()))) q += " ב" + lastDest.split("/")[0].trim();
  return q; };
const SMALL = q => { const t = q.trim().replace(/[!?.…,\s]+$/, "");
  if (/^(היי|הי|שלום|אהלן|הלו|בוקר טוב|ערב טוב|לילה טוב|מה קורה|מה נשמע|מה המצב|מה שלומך)( לך| שם| עוזר)?$/.test(t)) return "היי! 👋 " + HELP;
  if (/^(תודה|תודה רבה|תודה לך|מעולה|אחלה|סבבה|יופי|מגניב|אלוף|אלופה|thanks|thank you|תנקס)( רבה| לך| ממש)?$/i.test(t)) return "בכיף! אם יש עוד שאלה, אני פה.";
  if (/מה אתה (יודע|יכול)|מה את (יודעת|יכולה)|מי אתה|מי את$|איך זה עובד|על מה (אתה|את) (עונה|יודע)|^עזרה$|^help$|במה (אתה|את) (יכול|יכולה) לעזור/i.test(t)) return HELP;
  return ""; };
const scR = id => { const v = (window.__RVD || {})[id]; return v ? (v[1] * v[0] + 100 * 4.3) / (v[1] + 100) : -1; };
const topRec = d => { const L = (RECS()[keyOf(d, RECS()) || d] || []).slice().sort((a, b) => scR(b.id) - scR(a.id)); const r = L[0]; if (!r) return ""; const v = (window.__RVD || {})[r.id]; return r.n + (v ? ` · גוגל ${v[0]}` : ""); };
const minLodge = d => { const k = keyOf(d, LODGE()); const ps = k ? LODGE()[k].map(l => priceN(l.p)).filter(x => x != null) : []; return ps.length ? Math.min(...ps) : null; };
const destsOf = c => allDests().filter(d => ctryOfDest(d) === c);
function more(q) {
  const P = PLAN(), dh = destHits(q), d0 = dh[0] || "", c0 = ctryIn(q), mon = monthIn(q), T = (window.__TIPS || {}).d || {};
  // "לאן כדאי לטוס בפברואר" / "איפה טוב במרץ בווייטנאם"
  if (P && mon && !d0 && /לאן|איפה|איזה יעד|אילו יעדים|איזו מדינה|לאיזו|לאיזה|מה מומלץ|מה כדאי/.test(q)) {
    const cs = c0 ? [c0] : Object.keys(P.C), out = [];
    for (const c of cs) { const g = destsOf(c).filter(d => P.M[d] && P.season(d, mon).s === "G"); if (g.length) out.push(`• ${c}: ${g.join(", ")}`); }
    if (!out.length) return `לא מצאתי באתר יעדים ${c0 ? px("ב", c0) + " " : ""}שבעונה טובה ב${MONS[mon - 1]}.`;
    return `יעדים בעונה טובה ב${MONS[mon - 1]}:\n${out.join("\n")}\n\nאפשר לשאול על יעד אחד, למשל: מזג האוויר ${px("ב", (out[0].match(/: ([^,]+)/) || [])[1] || "")} ב${MONS[mon - 1]}.`;
  }
  // "פאי או צ׳יאנג מאי?"
  if (dh.length >= 2 && /(^|\s)או(\s|$)|מול|לעומת|השוו|עדיף|ההבדל|הבדל בין/.test(q) && !/איך (מגיעים|עוברים|נוסעים|להגיע)|להגיע|לעבור|טיסה|אוטובוס|מעבורת/.test(q)) {
    const m = new Date().getMonth() + 1;
    const row = d => { const n = P && P.NIGHTS[d], s = P && P.M[d] ? P.season(d, m) : null, ml = minLodge(d), k = keyOf(d, RECS()), tr = topRec(d);
      return `• ${d}: ${n ? `${n[0]}–${n[1]} לילות` : ""}${goodMonths(d) ? ` · עונה טובה: ${goodMonths(d)}` : ""}${s ? ` · ב${MONS[m - 1]}: ${SZ[s.s] || ""}` : ""}${ml != null ? ` · לינה באתר מכ־${ml} ₪` : ""}${k ? ` · ${(RECS()[k] || []).length} המלצות` : ""}${tr ? `\n  הכי מומלץ: ${tr}` : ""}`; };
    const [a, b] = dh, l = P && (P.L[a + ">" + b] || P.L[b + ">" + a]);
    return `${a} מול ${b}, לפי האתר:\n${row(a)}\n${row(b)}${l ? `\n\nאפשר גם את שתיהן: מ${a} ל${b} ${l[0]}.` : ""}`;
  }
  // a destination's prices, scams, tips, scooter rental
  const td = d0 && T[d0];
  if (td && dh.length < 2) {
    if (/עקיצ|הונא|להיזהר|נוכל|רמא|scam|סכנ|בטוח|בטיחות/i.test(q) && (td.scams || []).length) return `ממה להיזהר ב${d0}:\n` + td.scams.map(x => "• " + x).join("\n");
    if (/טיפים|כדאי לדעת|חשוב לדעת|מה לדעת/.test(q) && (td.tips || []).length) return `טיפים ל${d0}:\n` + td.tips.map(x => "• " + x).join("\n");
    if (/קטנוע|אופנוע|השכרת|לשכור/.test(q) && ((td.bikes || []).length || (td.prices || []).length)) { const pr = (td.prices || []).filter(x => /קטנוע|אופנוע/.test(x.i)); return `קטנוע ב${d0}:${pr.length ? "\n" + pr.map(x => `• ${x.i}: ${x.p}${x.n ? " (" + x.n + ")" : ""}`).join("\n") : ""}${(td.bikes || []).length ? "\nהשכרה שבדקנו:\n" + td.bikes.map(x => `• ${x.n}: ${x.d}${x.u ? "\n" + x.u : ""}`).join("\n") : ""}${(td.scams || []).length ? "\nלהיזהר: " + td.scams[0] : ""}`; }
    if (/כמה עולה|כמה עולים|מחיר|מחירים|כמה זה|יקר|כמה כסף/.test(q) && !/לישון|לינ|מלון|הוסטל|חדר/.test(q) && (td.prices || []).length) {
      const ws = norm(q).split(" ").filter(x => x.length >= 3 && !/כמה|עולה|עולים|מחיר|מחירים/.test(x)), hit = td.prices.filter(x => ws.some(w => norm(x.i).includes(w.replace(/^[בלמוה]/, ""))));
      return `מחירים ב${d0} (הערכה מהאתר):\n` + (hit.length ? hit : td.prices).map(x => `• ${x.i}: ${x.p}${x.n ? " (" + x.n + ")" : ""}`).join("\n");
    }
  }
  // country-wide cost: "מה הכי זול בלאוס"
  if (c0 && !d0 && /זול|תקציב|עלות|כמה עולה|יקר|כמה כסף/.test(q) && !/ויז|סים|כספומט|מזומן/.test(q)) {
    const cd = cards().find(x => x.n === c0), L = destsOf(c0).map(d => [d, minLodge(d)]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1]);
    return `${c0}${cd && cd["עלות"] ? `: ${cd["עלות"]}` : ""}${L.length ? `\nהלינה הכי זולה באתר בכל יעד:\n` + L.map(([d, p]) => `• ${d}: מכ־${p} ₪ ללילה`).join("\n") : ""}\n\nלשאלה על יעד אחד: מה הכי זול ב${(L[0] || [destsOf(c0)[0] || c0])[0]}.`;
  }
  return "";
}
// a country with no destination: "המלצות בתאילנד", "מה עושים בווייטנאם"
function country(q) {
  const c0 = ctryIn(q), P = PLAN(); if (!c0 || destHits(q).length) return "";
  const ds = destsOf(c0); if (!ds.length) return "";
  return `${c0} באתר: ${ds.length} יעדים. מה הכי מומלץ בכל אחד:\n` + ds.map(d => { const n = P && P.NIGHTS[d], tr = topRec(d); return `• ${d}${n ? ` (${n[0]}–${n[1]} לילות)` : ""}${tr ? ": " + tr : ""}`; }).join("\n") + `\n\nכתבו שם של יעד ואפרט, למשל: מה עושים ב${ds[1] || ds[0]}.`;
}
window.__aiDest = q => destHits(GER(q)).length > 0;
// the local answer, when Claude is not available here
async function local(q0) {
  const sm = SMALL(GER(q0)); if (sm) return sm;
  const q = enrich(q0); let a = "";
  try { a = more(q) || facts(q) || country(q) || await local0(q); } finally { const d = destHits(q)[0] || keyOf(q, RECS()); if (d) lastDest = d; else if (ctryIn(q)) lastDest = ""; }
  return a;
}
async function local0(q) {
  { const fx = facts(q); if (fx) return fx; }
  const cat = (CAT.find(([, re]) => re.test(q)) || [])[0];
  if (/איזו לינה|איפה לישון|לינה הכי|מלון|הוסטל/.test(q)) {
    const key = keyOf(q, LODGE()); if (!key) return "באיזה יעד? כתבו למשל: איזו לינה הכי טובה בפאי.";
    const L = LODGE()[key].slice().sort((a, b) => (parseFloat(b.s) || 0) - (parseFloat(a.s) || 0)).slice(0, 3);
    return `הלינות של האתר ב${key} עם הציון הכי גבוה (את ההערות מהביקורות תמצאו בכרטיס של כל אחת):\n` + L.map(l => `• ${l.n}: ${l.p || ""}${l.s ? " · ציון " + l.s : ""}${l.r ? " · " + l.r + " ביקורות" : ""}${l.u ? "\n" + l.u : ""}`).join("\n");
  }
  const qd = keyOf(q, RECS()); let st = pickStay(q, myStays());
  if (st && qd && keyOf(st.dest, RECS()) !== qd) st = null;
  const dest = qd || (st && keyOf(st.dest, RECS()));
  if (!dest) { const ta = tripAns(q); if (ta) return ta; }
  if (!dest) { const sf = siteFind(q); if (sf) return sf; }
  if (!dest) return "לא בטוח שהבנתי. " + HELP;
  if (WANT(q).rec || WANT(q).cheap) { const t = rank(dest, cat, q); if (t) { ctx = { dest, cat }; return t; } }
  ctx = { dest, cat };
  const r = await nearby({ dest, lodging: st && keyOf(st.dest, RECS()) === dest ? st.n : null, lat: st && st.la, lng: st && st.lo, category: cat, limit: 3 });
  if (r.error) return r.error;
  if (!r.places.length) { const t = cat ? rank(dest, null, "הכי מומלץ") : ""; return `לא מצאתי באתר ${cat ? CATN[cat] : "המלצות"} ב${dest}.` + (t ? "\n\n" + t : ""); }
  const head = r.places[0].time ? `הכי קרובים ל־${st ? st.n : "לינה"}:` : `אין לי מיקום של הלינה, אז אלה ${cat ? CATN[cat] : "ההמלצות"} ב${dest}:`;
  return head + "\n" + r.places.map(p => `• ${p.name}${p.time ? " · " + p.time : ""}${/\d/.test(p.rating || "") ? " · " + p.rating : ""}\n  ${p.about || ""}${p.link ? "\n" + p.link : ""}`).join("\n");
}
let lastQ = "";
async function ask(q, box, btn) {
  lastQ = q; add(box, "u", q); const out = add(box, "a", "רגע, בודק…"); btn.disabled = true;
  if (ctx && isFollow(q)) {
    if (ctx.svc) out.innerHTML = `ל${esc(ctx.name)} אין לי דירוגים או מחירים: הן מגיעות מהמפה הפתוחה, ואין בה ביקורות. אז אני לא יכול לדעת איזו הכי מומלצת או זולה.<br>בגוגל מפות רואים את הדירוג של כל אחת: <a href="${esc(ctx.gm)}" target="_blank" rel="noopener noreferrer">לפתוח ${esc(ctx.name)} בגוגל מפות</a>.`;
    else out.innerHTML = linkify(rank(ctx.dest, ctx.cat, q) || "לא מצאתי במה לבחור.");
    box.scrollTop = box.scrollHeight; btn.disabled = false; return;
  }
  // "איזה 7-11 הכי קרוב אליי": answer from the visitor's location (svc.js), before anything else (Talia 18.12.2026)
  const sk = window.__svc && window.__svc.match(q);
  if (sk) {
    const nm0 = (window.__svc.CATS.find(c => c.k === sk) || {}).t || "";
    out.textContent = "מאתרים את המיקום שלכם…";
    try {
      const r = await window.__svc.nearest(sk, 3); ctx = { svc: sk, name: nm0, gm: r.gm };
      const gml = `<a href="${esc(r.gm)}" target="_blank" rel="noopener noreferrer">לחפש בגוגל מפות</a>`;
      if (r.off) out.innerHTML = `בתצוגה הזו אין גישה למיקום. באתר המלא אני מוצא לכם את ה${esc(nm0)} הכי קרוב: <a href="https://hamizrach-shelanu.github.io/" target="_blank" rel="noopener noreferrer">לפתוח את האתר המלא</a>, או ${gml}.`;
      else if (!r.items.length) out.innerHTML = `לא מצאתי <bdi>${esc(nm0)}</bdi> עד 5 ק״מ מכם במפה הפתוחה. אפשר ${gml}.`;
      else out.innerHTML = `${r.items.length > 1 ? `ה־${r.items.length} הכי קרובים אליכם` : "הכי קרוב אליכם"}:` + r.items.map(x => `<br>• <b><bdi>${esc(x.name)}</bdi></b> · ${esc(x.dist)}, ${esc(x.how)}${x.hours ? ` · שעות: <span dir="ltr">${esc(x.hours)}</span>` : ""}${x.fee ? ` · עמלה לכרטיס מחו״ל: ${esc(x.fee)}` : ""} · <a href="${esc(x.nav)}" target="_blank" rel="noopener noreferrer">ניווט</a>`).join("")
        + `<br><button type="button" class="ai-srch ai-svc">עוד אפשרויות במפה</button>`;
      const b2 = out.querySelector(".ai-svc"); if (b2) b2.onclick = () => window.__svc.open(sk);
    } catch (e) { out.innerHTML = `לא הצלחתי ${e && e.code === 1 ? "לקבל הרשאת מיקום. אפשר לאשר בהגדרות הדפדפן" : "לבדוק עכשיו (אולי אין קליטה)"}. אפשר <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(((window.__svc.CATS.find(c => c.k === sk) || {}).g || "") + " near me")}" target="_blank" rel="noopener noreferrer">לחפש בגוגל מפות</a>.`; }
    box.scrollTop = box.scrollHeight; btn.disabled = false; return;
  }
  // "תבנה לי מסלול ללאוס": a finished route from the site's own planner, with the top lodging per stop and dated links (Talia 18.12.2026)
  if (window.__aRoute && window.__aRoute.follow && !(window.__aRoute.match(q) && !window.__aRoute.prefs(q).pace) ) { let done = false; try { done = window.__aRoute.follow(q, out, box); } catch (e) { console.warn("afollow", e); } if (done) { box.scrollTop = box.scrollHeight; btn.disabled = false; return; } }
  if (window.__aRoute && window.__aRoute.match(q)) { try { window.__aRoute.run(q, out, box); } catch (e) { console.warn("aroute", e); out.textContent = "משהו השתבש בבניית המסלול. אפשר לבנות אותו ב״בונים מסלול״."; } box.scrollTop = box.scrollHeight; btn.disabled = false; return; }
  try {
    if (sample) {
      hist.push({ role: "user", content: q });
      const msgs = [{ role: "user", content: SYS + "\n\nהיום: " + today() + "\n\nשאלה: " + hist[0].content }, ...hist.slice(1)];
      const r = await sample(msgs, { tools: TOOLS, onText: ({ text }) => { out.innerHTML = linkify(text); box.scrollTop = box.scrollHeight; } });
      out.innerHTML = linkify(r.text); hist.push({ role: "assistant", content: r.text }); if (hist.length > 12) hist = hist.slice(-12);
    } else out.innerHTML = linkify(await local(q));
  } catch (e) {
    if (e && (e.code === "not_granted" || e.code === "rate_limited")) { sample = e.code === "not_granted" ? null : sample; hist.pop(); out.innerHTML = linkify(await local(q) + (e.code === "rate_limited" ? "\n\n(העוזר החכם עמוס כרגע, אז זו תשובה בסיסית.)" : "")); }
    else { console.warn("ai", e && e.code, e && e.message); hist.pop(); let t = ""; try { t = await local(q); } catch (e2) {} out.innerHTML = linkify((t || "משהו השתבש. נסו שוב.") + (t ? "\n\n(העוזר החכם לא ענה הפעם" + (e && e.code ? " · " + e.code : "") + ", אז זו תשובה בסיסית מתוך האתר.)" : "")); }
  }
  if (window.__srOpen && /לא הבנתי|לא בטוח שהבנתי|לא מצאתי|אין לי|אין באתר|משהו השתבש/.test(out.textContent)) { const b = document.createElement("button"); b.type = "button"; b.className = "ai-srch"; b.dataset.sr = "q"; b.dataset.q = q; b.textContent = "🔎 לחפש את זה בכל המדריך"; out.appendChild(b); }
  btn.disabled = false;
}
function mount() {
  if (document.querySelector(".ai-fab")) return; css();
  const fab = document.createElement("button"); fab.className = "ai-fab"; fab.type = "button"; fab.innerHTML = "<i></i><span>שאלו את העוזר</span>"; fab.setAttribute("aria-label", "שאלו את העוזר");
  const p = document.createElement("div"); p.className = "ai-p"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "העוזר של הטיול");
  p.innerHTML = `<div class="ai-h"><b>העוזר של הטיול</b><button type="button" aria-label="סגירה">✕</button></div><div class="ai-t" role="group" aria-label="עוד דרכים"><button type="button" data-sr="q">🔎 חיפוש במדריך</button><button type="button" data-sr="how">איך עושים באתר</button><button type="button" data-sr="req">בקשה לשיפור</button></div><div class="ai-m"></div><div class="ai-c"></div><div class="ai-n"></div><form class="ai-f"><input name="q" autocomplete="off" placeholder="למשל: בית קפה הכי קרוב ללינה שלנו" aria-label="שאלה"><button>שליחה</button></form>`;
  document.body.append(fab, p);
  { let last = 0, tk = 0; const sc = () => document.getElementById("root") && document.getElementById("root").scrollHeight > innerHeight + 50 ? document.getElementById("root") : document.scrollingElement;
    addEventListener("scroll", () => { if (tk) return; tk = requestAnimationFrame(() => { tk = 0; const y = sc().scrollTop; if (y > last + 8 && y > 300) fab.classList.add("mini"); else if (y < last - 40 || y < 300) fab.classList.remove("mini"); last = y; }); }, { capture: true, passive: true }); }
  const box = p.querySelector(".ai-m"), f = p.querySelector("form"), btn = f.querySelector("button"), note = p.querySelector(".ai-n");
  const chips = ["🗺️ תבנה לי מסלול", "איזה 7-11 הכי קרוב אליי", "בית קפה הכי קרוב ללינה שלנו", "איפה לאכול ערב ליד הלינה", "עיסוי טוב בסביבה", "מה עושים מחר בבוקר", "איזו לינה הכי מתאימה לנו"];
  p.querySelector(".ai-c").innerHTML = chips.map(c => `<button type="button">${esc(c)}</button>`).join("");
  p.querySelector(".ai-c").addEventListener("click", e => { const b = e.target.closest("button"); if (b && !btn.disabled) ask(b.textContent, box, btn); });
  const toSr = (mode, q) => { if (!window.__srOpen) return; p.classList.remove("on"); fab.style.display = ""; window.__srOpen(mode); if (q) { const i = document.querySelector(".sr-ov input"); if (i) { i.value = q; i.dispatchEvent(new Event("input", { bubbles: true })); } } };
  p.addEventListener("click", e => { const b = e.target.closest("[data-sr]"); if (b) toSr(b.dataset.sr, b.dataset.q || (b.dataset.sr === "q" ? lastQ : "")); });
  f.addEventListener("submit", e => { e.preventDefault(); const q = f.q.value.trim(); if (!q || btn.disabled) return; f.q.value = ""; ask(q, box, btn); });
  p.querySelector(".ai-h button").onclick = () => { p.classList.remove("on"); fab.style.display = ""; };
  fab.onclick = () => { p.classList.add("on"); fab.style.display = "none"; if (!box.children.length) { const n = myStays().length; add(box, "a", n ? `היי! אני מכיר את ההמלצות והלינות באתר, ואת ${n === 1 ? "הלינה ששמרתם" : n + " הלינות ששמרתם"}. מה בא לכם?` : "היי! אני מכיר את כל ההמלצות והלינות באתר. שאלו למשל על בית קפה קרוב ללינה, ואם תוסיפו את הלינה שלכם באתר (״לינה משלכם״) אחשב מרחקים מדויקים."); } f.q.focus(); mapsP(); };
  addEventListener("keydown", e => { if (e.key === "Escape" && p.classList.contains("on")) p.querySelector(".ai-h button").click(); });
  note.textContent = "תשובות בסיסיות מתוך האתר.";
  (async () => { try { const c = window.claude && await window.claude.use("sample"); if (c) { sample = c; note.textContent = "העוזר משתמש ב־Claude של מי שמחובר. בפעם הראשונה תופיע בקשת אישור."; } } catch (e) {} })();
}
const go = () => { try { mount(); } catch (e) { console.warn("ai", e); } };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
return "ai";
