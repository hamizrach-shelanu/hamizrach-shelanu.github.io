// hm2 (approved by Talia 15.12.2026): dates per destination, ⭐/✅ marks on lodgings, a nightly budget cap + "מה מחפשים"
// preferences that re-order the lodgings, a trip-wide dates view, and a planned budget per country built on top of the
// existing "מי שילם מה" expenses (gdExp). Everything is saved on the device under one key: localStorage "hm2:data".
// Hook for later work: window.__hm2.addDestNote(fn) and window.__hm2.addCountryNote(fn), see the end of this file.
if (window.__hm2On) return "hm2 already"; window.__hm2On = 1;
const KEY = "hm2:data";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const S = Object.assign({ v: 1, dates: {}, marks: {}, budget: {}, prefs: {} }, load());
for (const k of ["dates", "marks", "budget", "prefs"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const TIPS = window.__TIPS || { d: {} };
const ctryOf = d => (TIPS.d[d] || {}).cc || "";
const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addD = (d, k) => { const x = new Date(d); x.setDate(x.getDate() + k); return x; };
const fd = d => d.getDate() + "." + (d.getMonth() + 1);
const nightsTxt = n => n === 1 ? "לילה אחד" : n + " לילות";

// ---------- data helpers ----------
const myBook = () => { try { return (JSON.parse(localStorage.getItem("gdMyBook")) || []).filter(x => x && !x.del && x.type === "לינה" && (x.dest || "").trim()); } catch (e) { return []; } };
// dates: what they set here; otherwise the lodging bookings (or route drafts) saved in "הטיול שלכם"
function getDestDates(dest) {
  const s = S.dates[dest];
  if (s && pd(s.in) && +s.n > 0) { const a = pd(s.in); return { in: s.in, out: iso(addD(a, +s.n)), n: +s.n, src: "set" }; }
  const bs = myBook().filter(x => x.dest.trim() === dest && pd(x.from) && pd(x.to) && x.to > x.from);
  if (!bs.length) return null;
  const from = bs.map(x => x.from).sort()[0], to = bs.map(x => x.to).sort().pop();
  return { in: from, out: to, n: Math.round((pd(to) - pd(from)) / 864e5), src: "book" };
}
const bookedTitle = dest => {
  const m = Object.entries(S.marks).filter(([k, v]) => v && v.bk && v.d === dest).map(([k, v]) => v.n || k);
  if (m.length) return m.join(", ");
  const b = myBook().filter(x => x.dest.trim() === dest && !x.draft && x.title);
  return b.length ? b.map(x => x.title).join(", ") : "";
};
const favCount = dest => Object.values(S.marks).filter(v => v && v.fav && !v.r && v.d === dest).length;
const mkKey = (dest, name) => dest + "|" + name;

// ---------- links with dates ----------
function datedHref(orig, dd) {
  let u; try { u = new URL(orig); } catch (e) { return orig; }
  const h = u.hostname;
  if (!dd) return orig;
  if (/(^|\.)agoda\.com$/.test(h) && !/account/.test(u.pathname)) {
    const ck = u.searchParams.has("checkIn") ? "checkIn" : "checkin";
    u.searchParams.set(ck, dd.in); u.searchParams.set("los", String(dd.n)); u.searchParams.set("adults", "2"); u.searchParams.set("rooms", "1");
    if (u.searchParams.has("checkout")) u.searchParams.set("checkout", dd.out);
  } else if (/(^|\.)booking\.com$/.test(h) && /searchresults|\/hotel\//.test(u.pathname)) {
    u.searchParams.set("checkin", dd.in); u.searchParams.set("checkout", dd.out); u.searchParams.set("group_adults", "2"); u.searchParams.set("no_rooms", "1"); u.searchParams.set("group_children", "0");
  } else if (/(^|\.)airbnb\.[a-z.]+$/.test(h) && /\/rooms\//.test(u.pathname)) {
    u.searchParams.set("check_in", dd.in); u.searchParams.set("check_out", dd.out); u.searchParams.set("adults", "2");
  } else return orig;
  return u.toString();
}

// ---------- preferences: ONLY from the tags file (Agoda facilities + themes that recur in Agoda reviews, checked 15.12.2026).
// TAGS[dest][name] = null (not enough reviews / unconfirmed match: "no data", never a no) or a list like ["pool*","quiet"];
// "*" = the theme comes from the reviews. Lodgings missing from the file count as no data.
const TAGS = __HM2TAGS__;
const PREFS = [
  ["social", "אווירה חברתית"], ["quiet", "שקט"], ["pool", "בריכה"], ["beach", "קרוב לחוף"], ["view", "נוף"], ["breakfast", "ארוחת בוקר"], ["cheap", "הכי זול"],
];
const norm = s => String(s || "").replace(/\s+/g, " ").trim();
const tagsOf = (dest, name) => {
  const m = TAGS[dest]; if (!m) return null; const n = norm(name); if (!n) return null;
  if (n in m) return m[n];
  const ks = Object.keys(m).filter(k => norm(k).startsWith(n) || n.startsWith(norm(k))).sort((a, b) => a.length - b.length);
  return ks.length ? m[ks[0]] : null;
};
const tagHit = (tg, k) => tg ? tg.find(x => x.replace("*", "") === k) : null;
const priceOf = l => { const p = l.querySelector(".gd-price-pill"); if (!p || !/₪/.test(p.textContent)) return null; const m = p.textContent.match(/(\d[\d,]*)/); return m ? +m[1].replace(/,/g, "") : null; };
const lodgesOf = dd => [...dd.querySelectorAll(".gd-lodge:not(.ml-card)")];
const nameOf = l => { const h = l.querySelector("h4"); if (!h) return ""; const t = [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").replace(/\s+/g, " ").trim(); return t || h.textContent.trim(); };
const destOf = dd => (dd.querySelector(".gd-dest-head h3")?.textContent || "").trim();

// ---------- styles (same palette and shapes as the site) ----------
if (!document.getElementById("hm2-css")) {
  const s = document.createElement("style"); s.id = "hm2-css";
  s.textContent = `
.hm2-hd{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center}
.hm2-chip{display:inline-block;background:#f3e6dc;color:#a5431a;border-radius:999px;padding:1px 9px;font-size:12.5px;font-weight:600;white-space:nowrap}
.hm2-chip.ok{background:#e3f1e9;color:#1f5a43}
.gd-dest-head{flex-wrap:wrap}
.hm2-ctl{margin:10px 0 4px;border:1px solid #ecd9c2;border-radius:14px;background:#fffaf4}
.hm2-ctl>summary{list-style:none;cursor:pointer;padding:10px 14px;font-weight:700;color:#7a2a10;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:44px;box-sizing:border-box}
.hm2-ctl>summary::-webkit-details-marker{display:none}
.hm2-ctl>summary::after{content:"▾";margin-inline-start:auto;font-size:.9em}
.hm2-ctl[open]>summary::after{content:"▴"}
.hm2-ctl>summary small{font-weight:400;color:#5f544b}
.hm2-in{padding:0 14px 12px;font-size:14px;color:#3b2716;display:flex;flex-direction:column;gap:9px}
.hm2-row{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end}
.hm2-row label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:#5f544b}
.hm2-row input{font:inherit;font-size:16px;border:1px solid #d9c3ad;border-radius:10px;padding:7px 9px;background:#fff;color:#3b2716;min-height:40px;box-sizing:border-box}
.hm2-row input[type=number]{width:92px}
.hm2-row input[type=date]{min-width:150px}
.hm2-btn{font:inherit;font-size:13.5px;border:1px solid #d9c3ad;background:#fff;color:#a5431a;border-radius:999px;padding:6px 14px;min-height:38px;cursor:pointer}
.hm2-btn.p{background:#a5431a;border-color:#a5431a;color:#fff}
.hm2-h{font-weight:700;color:#7a2a10;margin-top:2px}
.hm2-note{font-size:12.5px;color:#5f544b;margin:0;line-height:1.45}
.hm2-chips{display:flex;flex-wrap:wrap;gap:6px}
.hm2-chips button{font:inherit;font-size:13.5px;border:1px solid #d9c3ad;background:#fff;color:#7a2a10;border-radius:999px;padding:5px 12px;min-height:36px;cursor:pointer}
.hm2-chips button[aria-pressed=true]{background:#a5431a;border-color:#a5431a;color:#fff}
.hm2-mk{display:flex;gap:6px;margin:6px 0 2px;flex-wrap:wrap}
.hm2-mk button{font:inherit;font-size:13px;border:1px solid #d9c3ad;background:#fff;color:#5f544b;border-radius:999px;padding:4px 11px;min-height:34px;cursor:pointer}
.hm2-mk button[aria-pressed=true].f{background:#fff3d6;border-color:#e0b54a;color:#7a4a00;font-weight:600}
.hm2-mk button[aria-pressed=true].b{background:#e3f1e9;border-color:#7fb79a;color:#1f5a43;font-weight:600}
.hm2-why{font-size:13px;color:#1f5a43;margin:4px 0 2px;line-height:1.45}
.hm2-why b{font-weight:700}
.hm2-nd{font-size:11.5px;color:#5f544b;margin:2px 0}
.hm2-over{font-size:13px;color:#a5431a;font-weight:600;margin:4px 0 2px}
.gd-lodge.hm2-dim>*:not(.hm2-over):not(.hm2-mk){opacity:.55}
.hm2-trip .hm2-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.hm2-trip .hm2-l li{background:#fff;border:1px solid #ecd9c2;border-inline-start:5px solid #a5431a;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:2px;font-size:14px}
.hm2-trip .hm2-l li.ok{border-inline-start-color:#2e7d4f}
.ui-top{bottom:calc(76px + env(safe-area-inset-bottom))!important;left:16px!important}
.hm2-today{margin:0 0 18px;padding:14px;border-radius:16px;background:#fff7ec;border:1px solid #ecd9c2;color:#3b2716}
.hm2-today.on-trip{background:#fdeee0;border-color:#e2b48e;box-shadow:0 2px 10px #a5431a1a}
.hm2-td-h{display:flex;flex-direction:column;gap:2px;margin-bottom:6px}.hm2-td-k{font-size:13px;color:#a5431a;font-weight:700}.hm2-td-h b{font-size:22px;line-height:1.2}.hm2-td-h small{color:#5f544b;font-size:13.5px}
.hm2-td-l{margin:6px 0;font-size:14.5px;line-height:1.45}
.hm2-td-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.hm2-td-b button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #d9b48c;background:#fff;color:#7a2a10;font:inherit;font-size:14px;cursor:pointer}.hm2-td-b button:first-child{background:#a5431a;border-color:#a5431a;color:#fff}
.gd-kicker,.ft-upd{display:none!important}.gd-topbar-links{visibility:hidden}
.hm2-start{margin:0 0 18px;padding:12px;border-radius:16px;background:#fff7ec;border:1px solid #ecd9c2}
.hm2-st-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;color:#3b2716}
.hm2-st-x{border:0;background:none;font-size:16px;color:#7a2a10;cursor:pointer;min-width:36px;min-height:36px}
.hm2-start ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.hm2-start a{display:flex;flex-direction:column;gap:2px;text-decoration:none;color:#3b2716;background:#fff;border:1px solid #ecd9c2;border-radius:12px;padding:8px;height:100%;box-sizing:border-box}
.hm2-start .n{width:24px;height:24px;border-radius:50%;background:#a5431a;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:13px}
.hm2-start li.ok .n{background:#2e7d4f}.hm2-start b{font-size:14px}.hm2-start small{font-size:12px;color:#5f544b;line-height:1.3}
.rc-card{position:relative}
.rc-card>.hm2-rf{position:absolute;top:8px;inset-inline-end:8px;z-index:2;width:40px;height:40px;border-radius:50%;border:1px solid #ecd9c2;background:rgba(255,255,255,.92);font-size:18px;line-height:1;cursor:pointer;filter:grayscale(1);opacity:.85}
.rc-card>.hm2-rf[aria-pressed="true"]{filter:none;opacity:1;background:#fff3c4;border-color:#d9a21b}
.hm2-favs .hm2-l li.rec{border-inline-start-color:#6b8f3a}
.rc-card.hm2-flash{outline:3px solid #d9a21b;outline-offset:3px}
.hm2-favs .hm2-fa{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.hm2-favs .hm2-l li{border-inline-start-color:#d9a21b}
.gd-lodge{scroll-margin-top:72px}
a[href^="tel:"]{display:inline-flex;align-items:center;gap:4px;min-height:38px;min-width:44px;padding:0 10px;margin:3px 2px;border-radius:999px;background:#fbe9dc;border:1px solid #e7c3a8;color:#7a2a10;text-decoration:none;font-weight:700;white-space:nowrap;vertical-align:middle;direction:ltr}
a[href^="tel:"]::before{content:"📞";font-size:13px}
.ch-go{min-height:40px}
summary.hm2-h{padding:9px 0;cursor:pointer}
@media (max-width:560px){.hm2-start ol{grid-template-columns:1fr;gap:6px}.hm2-start a{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:8px;padding:8px 10px;min-height:44px}.hm2-start small{flex-basis:100%;padding-inline-start:32px}}
.gd-lodge.hm2-flash{outline:3px solid #d9a21b;outline-offset:3px;transition:outline-color 1s}
.hm2-trip .hm2-l b{color:#3b2716}
.hm2-trip .hm2-l small{color:#5f544b}
.hm2-trip textarea,.hm2-bud textarea{width:100%;box-sizing:border-box;min-height:70px;font:inherit;font-size:13px;border:1px solid #d9c3ad;border-radius:10px;padding:8px;direction:ltr}
.hm2-bud .hm2-c{background:#fff;border:1px solid #e3d5c6;border-radius:12px;padding:9px 12px;margin-bottom:8px;display:flex;flex-direction:column;gap:5px}
.hm2-bud .hm2-ct{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.hm2-bud .hm2-ct b{color:#3b2716}
.hm2-bud input{font:inherit;font-size:16px;width:110px;border:1px solid #d9c3ad;border-radius:10px;padding:6px 8px;min-height:38px;box-sizing:border-box}
.hm2-bar{height:9px;border-radius:99px;background:#f0e4d8;overflow:hidden}
.hm2-bar i{display:block;height:100%;background:#a5431a;border-radius:99px}
.hm2-bar.over i{background:#c0392b}
.hm2-bud .hm2-c.min{padding:5px 12px;margin-bottom:6px}.hm2-bud .hm2-c.min>:not(.hm2-ct){display:none}
.hm2-bud .hm2-cats{font-size:12.5px;color:#5f544b}
.hm2-notes{display:flex;flex-direction:column;gap:6px}
`;
  document.head.appendChild(s);
}

// ---------- per destination ----------
const chipsAvail = (ls, dest) => {
  const out = [];
  for (const [k, lab] of PREFS) {
    if (k === "cheap") { if (ls.filter(l => priceOf(l) != null).length >= 2) out.push([k, lab]); continue; }
    if (ls.some(l => tagHit(tagsOf(dest, nameOf(l)), k))) out.push([k, lab]);
  }
  return out;
};
const destNotes = [], ctryNotes = [];
function ctlHTML(dest, ls) {
  const s = S.dates[dest] || {}, p = S.prefs[dest] || {}, on = new Set(p.ch || []);
  const ch = chipsAvail(ls, dest);
  return `<summary>📅 מתי אנחנו כאן ומה מחפשים <small class="hm2-sum"></small></summary><div class="hm2-in">
<div class="hm2-row"><label>נכנסים ב־<input type="date" class="hm2-din" value="${esc(s.in || "")}"></label><label>כמה לילות<input type="number" class="hm2-dn" inputmode="numeric" min="1" max="90" value="${esc(s.n || "")}"></label><button type="button" class="hm2-btn hm2-dclr">ניקוי</button></div>
<p class="hm2-note hm2-dnote"></p>
<div class="hm2-row"><label>תקציב גג ללילה (₪)<input type="number" class="hm2-max" inputmode="numeric" min="0" step="10" placeholder="בלי" value="${esc(p.max || "")}"></label></div>
${ch.length ? `<div class="hm2-h">מה מחפשים</div><div class="hm2-chips">${ch.map(([k, lab]) => `<button type="button" data-ch="${k}" aria-pressed="${on.has(k)}">${esc(lab)}</button>`).join("")}</div>` : ""}
<p class="hm2-note">לפי המתקנים באגודה ומה שחוזר בביקורות. לינה מעל התקציב יורדת לסוף, אבל לא נעלמת.</p>
<div class="hm2-notes"></div></div>`;
}
function applyDest(dd) {
  const dest = destOf(dd); if (!dest) return;
  const head = dd.querySelector(".gd-dest-head"); if (!head) return;
  const ls = lodgesOf(dd);
  // controls
  let ctl = dd.querySelector(":scope > .hm2-ctl");
  if (!ctl) {
    ctl = document.createElement("details"); ctl.className = "hm2-ctl"; ctl.dataset.d = dest; ctl.innerHTML = ctlHTML(dest, ls); ctl.dataset.n = String(ls.length);
    head.insertAdjacentElement("afterend", ctl);
  } else if (ctl.dataset.n !== String(ls.length) && !ctl.contains(document.activeElement)) { const o = ctl.open; ctl.innerHTML = ctlHTML(dest, ls); ctl.open = o; ctl.dataset.n = String(ls.length); }
  const dd2 = getDestDates(dest), p = S.prefs[dest] || {};
  const sum = [];
  if (dd2) sum.push(fd(pd(dd2.in)) + "–" + fd(pd(dd2.out)));
  if (+p.max > 0) sum.push("עד " + p.max + " ₪");
  if ((p.ch || []).length) sum.push((p.ch || []).map(k => (PREFS.find(x => x[0] === k) || [, ""])[1]).join(", "));
  const se = ctl.querySelector(".hm2-sum"), st = sum.join(" · ");
  if (se && se.textContent !== st) se.textContent = st;
  const dn = ctl.querySelector(".hm2-dnote");
  const dnt = dd2 ? (dd2.src === "book" && !S.dates[dest] ? "התאריכים לקוחים מההזמנות שלכם. " : "") + `${fd(pd(dd2.in))}–${fd(pd(dd2.out))}, ${nightsTxt(dd2.n)}. הקישורים לאגודה, לבוקינג ולאיירביאנבי בלינות כאן נפתחים עם התאריכים, לשניים.` : "ממלאים תאריך ומספר לילות, והקישורים בלינות כאן ייפתחו כבר עם התאריכים שלכם.";
  if (dn && dn.textContent !== dnt) dn.textContent = dnt;
  // head chips
  let hc = head.querySelector(".hm2-hd"); if (!hc) { hc = document.createElement("span"); hc.className = "hm2-hd"; head.appendChild(hc); }
  const bt = bookedTitle(dest), fc = favCount(dest);
  const hh = (dd2 ? `<span class="hm2-chip">📅 ${fd(pd(dd2.in))}–${fd(pd(dd2.out))}</span>` : "") + (bt ? `<span class="hm2-chip ok">✅ יש לינה</span>` : fc ? `<span class="hm2-chip">⭐ ${fc === 1 ? "מועדפת אחת" : fc + " מועדפות"}</span>` : "");
  if (hc.dataset.h !== hh) { hc.dataset.h = hh; hc.innerHTML = hh; }
  // notes from later features
  const nb = ctl.querySelector(".hm2-notes");
  if (nb) { let nh = ""; for (const f of destNotes) { try { const r = f(dest, ctryOf(dest), dd2); if (r && r.h) nh += `<div class="ufl-box"><b>${esc(r.t || "")}</b> ${r.h}</div>`; } catch (e) {} } if (nb.dataset.h !== nh) { nb.dataset.h = nh; nb.innerHTML = nh; } }
  // lodgings: marks, links, fit score
  const max = +p.max > 0 ? +p.max : 0, ch = new Set(p.ch || []), active = !!max || ch.size > 0;
  const prices = ls.map(priceOf), inB = prices.filter((x, i) => x != null && (!max || x <= max));
  const minP = inB.length ? Math.min(...inB) : null, maxP = inB.length ? Math.max(...inB) : null;
  const score = new Map();
  ls.forEach((l, i) => {
    const name = nameOf(l); if (!name) return;
    const k = mkKey(dest, name), m = S.marks[k] || {};
    let mk = l.querySelector(":scope > .hm2-mk");
    if (!mk) { mk = document.createElement("div"); mk.className = "hm2-mk"; mk.innerHTML = `<button type="button" class="f" data-mk="fav" aria-pressed="false">⭐ מועדפת</button><button type="button" class="b" data-mk="bk" aria-pressed="false">✅ הזמנו</button>`; (l.querySelector(":scope > .gd-lodge-top") || l.firstElementChild).insertAdjacentElement("afterend", mk); }
    const fb = mk.querySelector('[data-mk="fav"]'), bb = mk.querySelector('[data-mk="bk"]');
    if (fb.getAttribute("aria-pressed") !== String(!!m.fav)) fb.setAttribute("aria-pressed", String(!!m.fav));
    if (bb.getAttribute("aria-pressed") !== String(!!m.bk)) bb.setAttribute("aria-pressed", String(!!m.bk));
    for (const a of l.querySelectorAll("a[href]")) {
      if (a.dataset.hm2h == null) { if (!/agoda\.com|booking\.com|airbnb\./.test(a.href)) continue; a.dataset.hm2h = a.getAttribute("href"); }
      const nh = dd2 ? datedHref(a.dataset.hm2h, dd2) : a.dataset.hm2h;
      if (a.getAttribute("href") !== nh) a.setAttribute("href", nh);
    }
    // fit
    const pr = prices[i], tg = tagsOf(dest, name), tagCh = [...ch].some(k2 => k2 !== "cheap");
    const over = !!max && pr != null && pr > max;
    const why = [];
    let sc = 0;
    if (active) {
      if (max && pr != null && !over) why.push("בתקציב (כ־" + pr + " ₪)");
      for (const [k2, lab] of PREFS) { if (k2 === "cheap" || !ch.has(k2)) continue; const h = tagHit(tg, k2); if (h) { why.push(lab + (h.endsWith("*") ? " (לפי הביקורות)" : " (לפי אגודה)")); sc += 10; } }
      if (ch.has("cheap") && pr != null && !over && maxP != null) { sc += maxP > minP ? 15 * (maxP - pr) / (maxP - minP) : 15; if (pr === minP) why.push("הכי זולה כאן"); }
      if (over) sc = -1000;
    }
    score.set(l, sc);
    l.classList.toggle("hm2-dim", over);
    let ov = l.querySelector(":scope > .hm2-over");
    if (over && !ov) { ov = document.createElement("div"); ov.className = "hm2-over"; ov.textContent = "מעל התקציב (לפי מחיר משוער)"; mk.insertAdjacentElement("afterend", ov); }
    if (!over && ov) ov.remove();
    let wy = l.querySelector(":scope > .hm2-why");
    const wt = active && !over && why.length ? why.join(" · ") : "";
    if (wt) { if (!wy) { wy = document.createElement("div"); wy.className = "hm2-why"; wy.innerHTML = "<b>למה במקום הזה:</b> <span></span>"; mk.insertAdjacentElement("afterend", wy); } if (wy.lastChild.textContent !== wt) wy.lastChild.textContent = wt; }
    else if (wy) wy.remove();
    let nd = l.querySelector(":scope > .hm2-nd");
    const ndOn = tagCh && !over && !tg;
    if (ndOn && !nd) { nd = document.createElement("div"); nd.className = "hm2-nd"; nd.textContent = "אין מספיק ביקורות לסינון"; mk.insertAdjacentElement("afterend", nd); }
    if (!ndOn && nd) nd.remove();
  });
  // order: inside each group of the list (the site's "במרכז" / "באזורים אחרים" groups stay as they are)
  if (!ls.length) return;
  const box = ls[0].parentNode;
  const segs = []; let cur = [];
  for (const c of [...box.children]) { if (c.matches(".gd-lodge:not(.ml-card)")) cur.push(c); else if (cur.length) { segs.push(cur); cur = []; } }
  if (cur.length) segs.push(cur);
  if (active) segs.forEach(sg => sg.forEach((l, i) => { if (l.dataset.hm2i == null) l.dataset.hm2i = String(i); }));
  for (const sg of segs) {
    if (!sg.some(l => l.dataset.hm2i != null)) continue;
    const want = [...sg].sort((a, b) => active ? (score.get(b) - score.get(a)) || (+a.dataset.hm2i - +b.dataset.hm2i) : (+a.dataset.hm2i - +b.dataset.hm2i));
    if (want.every((l, i) => l === sg[i])) continue;
    const before = sg[sg.length - 1].nextSibling;
    for (const l of want) box.insertBefore(l, before);
  }
}

// ---------- trip-wide view (in "הטיול שלכם") ----------
function tripHTML() {
  const all = new Set([...Object.keys(S.dates), ...myBook().map(x => x.dest.trim()), ...Object.values(S.marks).filter(v => v && (v.fav || v.bk)).map(v => v.d)]);
  const rows = [...all].filter(Boolean).map(d => ({ d, dd: getDestDates(d), bt: bookedTitle(d), fc: favCount(d) }));
  const dated = rows.filter(r => r.dd).sort((a, b) => a.dd.in < b.dd.in ? -1 : a.dd.in > b.dd.in ? 1 : 0), und = rows.filter(r => !r.dd);
  const li = r => `<li class="${r.bt ? "ok" : ""}"><b>${r.dd ? esc(fd(pd(r.dd.in)) + "–" + fd(pd(r.dd.out))) + " · " : ""}${esc(r.d)}${ctryOf(r.d) ? ` <small>(${esc(ctryOf(r.d))})</small>` : ""}</b><span>${r.dd ? esc(nightsTxt(r.dd.n)) + " · " : ""}${r.bt ? "✅ " + esc(r.bt) : "עוד לא הוזמן"}${r.fc && !r.bt ? ` · ⭐ ${r.fc === 1 ? "מועדפת אחת" : r.fc + " מועדפות"}` : ""}</span></li>`;
  return `<summary><span class="my-up-t">תאריכים</span><span class="my-up-h">איפה נהיה מתי, ואיפה כבר יש לינה</span></summary><div class="my-up-in">
${dated.length ? `<ol class="hm2-l">${dated.map(li).join("")}</ol>` : `<p class="my-up-s">עוד אין תאריכים. בכל יעד יש ״📅 מתי אנחנו כאן״: ממלאים שם, וזה מופיע כאן לפי הסדר.</p>`}
${und.length ? `<p class="hm2-h">בלי תאריכים עדיין</p><ul class="hm2-l">${und.map(li).join("")}</ul>` : ""}
<details class="hm2-sync"><summary class="hm2-h">העברה לטלפון השני</summary>
<p class="hm2-note">התאריכים, הסימונים, התקציבים וההעדפות נשמרים רק במכשיר הזה. כדי שיופיעו גם במכשיר של מי שנוסע איתכם: מעתיקים את הטקסט, שולחים, ובמכשיר השני מדביקים ולוחצים ״לייבא״.</p>
<div class="hm2-row"><button type="button" class="hm2-btn p" data-a="exp">להעתיק</button><button type="button" class="hm2-btn" data-a="imp">לייבא</button></div>
<textarea class="hm2-ta" aria-label="טקסט להעברה" placeholder="כאן מדביקים את הטקסט שקיבלתם"></textarea><p class="hm2-note hm2-msg" aria-live="polite"></p></details></div>`;
}
// ---------- favourites: everything marked ⭐ (or ✅), in one place ----------
function favHTML() {
  const L = Object.entries(S.marks).filter(([k, v]) => v && (v.fav || v.bk) && v.d && v.n);
  const isR = ([k, v]) => !!v.r;
  const by = new Map();
  for (const [k, v] of L) { if (!by.has(v.d)) by.set(v.d, []); by.get(v.d).push([k, v]); }
  const order = [...by.keys()].sort((a, b) => { const x = getDestDates(a), y = getDestDates(b); if (x && y) return x.in < y.in ? -1 : x.in > y.in ? 1 : 0; if (x) return -1; if (y) return 1; return a.localeCompare(b, "he"); });
  const nF = L.filter(([k, v]) => v.fav && !v.r).length, nB = L.filter(([k, v]) => v.bk).length, nR = L.filter(([k, v]) => v.r).length;
  const head = `<summary><span class="my-up-t">⭐ מועדפים</span><span class="my-up-h">${L.length ? `${nF ? (nF === 1 ? "לינה מועדפת אחת" : nF + " לינות מועדפות") : ""}${nF && nB ? " · " : ""}${nB ? "✅ " + (nB === 1 ? "הזמנה אחת" : nB + " הזמנות") : ""}${nR ? ((nF || nB) ? " · " : "") + (nR === 1 ? "המלצה אחת" : nR + " המלצות") : ""}` : "לינות והמלצות שסימנתם, במקום אחד"}</span></summary>`;
  if (!L.length) return head + `<div class="my-up-in"><p class="my-up-s">עוד אין מועדפים. בכל לינה יש כפתור ״⭐ מועדפת״, ובכל המלצה (מסעדה, בית קפה, אטרקציה) יש ⭐ בפינה. מה שמסמנים מופיע כאן, מקובץ לפי יעד.</p></div>`;
  return head + `<div class="my-up-in">${order.map(d => { const dd = getDestDates(d), c = ctryOf(d) || by.get(d)[0][1].c || "";
    return `<p class="hm2-h">${esc(d)}${c ? ` <small>(${esc(c)})</small>` : ""}${dd ? ` · <small>${esc(fd(pd(dd.in)) + "–" + fd(pd(dd.out)))}</small>` : ""}</p><ul class="hm2-l">${by.get(d).filter(x => !isR(x)).sort((a, b) => (b[1].bk || 0) - (a[1].bk || 0)).concat(by.get(d).filter(isR)).map(([k, v]) => v.r ? `<li class="rec"><b>⭐ ${esc(v.n)}</b><span>${esc(v.cat || "המלצה")}</span><span class="hm2-fa"><button type="button" class="hm2-btn p" data-fa="gor" data-d="${esc(d)}" data-id="${esc(v.id || "")}" data-c="${esc(c)}">להמלצה</button><button type="button" class="hm2-btn" data-fa="rm" data-k="${esc(k)}" aria-label="להסיר את ${esc(v.n)} מהמועדפים">להסיר ⭐</button></span></li>` : `<li class="${v.bk ? "ok" : ""}"><b>${v.bk ? "✅ " : "⭐ "}${esc(v.n)}</b><span>${v.p ? esc(v.p) : ""}</span><span class="hm2-fa"><button type="button" class="hm2-btn p" data-fa="go" data-d="${esc(d)}" data-n="${esc(v.n)}" data-c="${esc(c)}">לכרטיס הלינה</button>${v.fav ? `<button type="button" class="hm2-btn" data-fa="rm" data-k="${esc(k)}" aria-label="להסיר את ${esc(v.n)} מהמועדפים">להסיר ⭐</button>` : ""}</span></li>`).join("")}</ul>`; }).join("")}</div>`;
}
function goLodge(c, d, n) {
  const tab = [...document.querySelectorAll(".gd-tab")].find(t => t.textContent.trim() === c);
  if (tab && !tab.classList.contains("is-on")) tab.click();
  let tries = 0;
  const step = () => {
    const dd = [...document.querySelectorAll(".gd-dest")].find(x => x.offsetParent && destOf(x) === d);
    if (!dd) { if (++tries < 30) setTimeout(step, 120); return; }
    if (!dd.classList.contains("open")) { dd.querySelector("h3")?.click(); if (++tries < 30) { setTimeout(step, 150); return; } }
    const l = [...dd.querySelectorAll("article.gd-lodge")].find(x => nameOf(x) === n);
    if (!l) { if (++tries < 30) { setTimeout(step, 150); return; } dd.scrollIntoView({ block: "start" }); return; }
    for (let p = l.parentElement; p && p !== dd; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true;
    if (l.hidden || l.offsetParent === null) { l.hidden = false; l.style.removeProperty("display"); }
    const sc = () => l.scrollIntoView({ block: "start", behavior: "auto" }); sc(); setTimeout(sc, 400);
    l.classList.add("hm2-flash"); setTimeout(() => l.classList.remove("hm2-flash"), 1800);
  };
  setTimeout(step, 150);
}
// ---------- "today on the trip" (she asked 15.12.2026): where we are tonight, what's next, quick buttons ----------
const todayD = () => { const t = window.__hm2Today ? pd(window.__hm2Today) : new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
function tripStops() {
  const ds = [...new Set([...Object.keys(S.dates), ...myBook().map(x => x.dest.trim())])];
  return ds.map(d => { const g = getDestDates(d); return g && pd(g.in) && pd(g.out) ? { d, a: pd(g.in), b: pd(g.out), n: g.n } : null; }).filter(Boolean).sort((x, y) => x.a - y.a);
}
function nowStop() {
  const t = todayD(), L = tripStops();
  const cur = L.filter(x => x.a <= t && t < x.b).sort((x, y) => y.a - x.a)[0] || null;
  const next = L.find(x => x.a > t && (!cur || x.d !== cur.d)) || null;
  return { t, cur, next, all: L };
}
function goDest(c, d, part) {
  if (window.__vw && window.__vw.view !== "guide") window.__vw.setView("guide");   // the destinations live in the guide view
  const tab = [...document.querySelectorAll(".gd-tab")].find(t => t.textContent.trim() === c);
  if (tab && !tab.classList.contains("is-on")) tab.click();
  let tries = 0;
  const step = () => {
    const dd = [...document.querySelectorAll(".gd-dest")].find(x => x.offsetParent && destOf(x) === d);
    if (!dd) { if (++tries < 30) setTimeout(step, 120); return; }
    if (!dd.classList.contains("open")) { dd.querySelector("h3")?.click(); if (++tries < 30) { setTimeout(step, 150); return; } }
    let el = dd;
    if (part === "rc") { const rc = dd.querySelector("details.rc"); if (rc) { rc.open = true; el = rc; } else if (++tries < 40) { setTimeout(step, 150); return; } }
    const sc = () => el.scrollIntoView({ block: "start", behavior: "auto" }); sc(); setTimeout(sc, 400);
  };
  setTimeout(step, 150);
}
function goEmergency() {
  const my = document.getElementById("mytrip"); if (!my) return;
  const d = [...my.querySelectorAll("details")].find(x => /^\s*חירום/.test(x.querySelector("summary")?.textContent || ""));
  if (!d) { my.scrollIntoView({ block: "start" }); return; }
  for (let p = d; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
  const sc = () => d.scrollIntoView({ block: "start" }); sc(); setTimeout(sc, 300);
}
function applyToday() {
  const my = document.getElementById("mytrip"); if (!my) return;
  const { t, cur, next, all } = nowStop();
  let el = document.getElementById("hm2-today");
  let h = "";
  if (cur) {
    const c = ctryOf(cur.d), night = Math.round((t - cur.a) / 864e5) + 1, bt = bookedTitle(cur.d);
    const P = window.__PLAN, leg = next && P && P.L ? (P.L[cur.d + ">" + next.d] || null) : null;
    const left = Math.round((cur.b - t) / 864e5);
    h = `<div class="hm2-td-h"><span class="hm2-td-k">📍 היום בטיול · ${fd(t)}</span><b>${esc(cur.d)}</b><small>${esc(c)} · לילה ${night} מתוך ${cur.n}${left === 1 ? " · מחר עוזבים" : ""}</small></div>
${bt ? `<p class="hm2-td-l">🛏️ ישנים ב: <b>${esc(bt)}</b></p>` : `<p class="hm2-td-l">🛏️ עוד לא סימנתם לינה כאן. סימון ✅ בכרטיס הלינה יופיע פה.</p>`}
${next ? `<p class="hm2-td-l">➡️ אחר כך: <b>${esc(next.d)}</b>, מ־${fd(next.a)}${leg ? ` · ${esc(leg[0])}` : ""}</p>` : ""}
<div class="hm2-td-b"><button type="button" data-td="dest" data-c="${esc(c)}" data-d="${esc(cur.d)}">לפרק של ${esc(cur.d)}</button><button type="button" data-td="rc" data-c="${esc(c)}" data-d="${esc(cur.d)}">מה עושים כאן</button><button type="button" data-td="sos">📞 חירום</button></div>`;
  } else if (all.length && all[0].a > t) {
    const k = Math.round((all[0].a - t) / 864e5);
    h = `<div class="hm2-td-h"><span class="hm2-td-k">✈️ ${k === 1 ? "מחר יוצאים!" : `עוד ${k} ימים לטיול`}</span><b>מתחילים ב${esc(all[0].d)}</b><small>${fd(all[0].a)} · ${all.length === 1 ? "יעד אחד עם תאריכים" : all.length + " יעדים עם תאריכים"}</small></div>
<div class="hm2-td-b"><button type="button" data-td="dest" data-c="${esc(ctryOf(all[0].d))}" data-d="${esc(all[0].d)}">לפרק של ${esc(all[0].d)}</button></div>`;
  }
  if (!h) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("section"); el.id = "hm2-today"; el.className = "hm2-today"; el.setAttribute("aria-label", "היום בטיול"); }
  const before = document.getElementById("hm2-start") || my;
  if (el.nextElementSibling !== before) before.insertAdjacentElement("beforebegin", el);
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  el.classList.toggle("on-trip", !!cur);
}
// ---------- no "נבדק ב…" / "עודכן לאחרונה" lines (she asked 15.12.2026) ----------
function noDates() {
  document.querySelectorAll(".my-up-s").forEach(e => { for (const n of e.childNodes) if (n.nodeType === 3 && /^\s*נבדק ב\S+ \d{4}\.\s*/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/^\s*נבדק ב\S+ \d{4}\.\s*/, ""); });
}
// ---------- "start here": 3 steps for a new visitor, ticked as they go; hidden when done or dismissed ----------
function applyStart() {
  const my = document.getElementById("mytrip"); if (!my) return;
  let off = false; try { off = localStorage.getItem("hm2StartOff") === "1"; } catch (e) {}
  let plan = false; try { const o = JSON.parse(localStorage.getItem("gdPlan") || "null"); plan = !!(o && ((o.v && Object.keys(o.v).length) || (o.c && o.c.length > 1) || (o.y && o.y.length))); } catch (e) {}
  const done = [plan, Object.keys(S.dates).length > 0, Object.values(S.marks).some(v => v && (v.fav || v.bk))];
  let el = document.getElementById("hm2-start");
  if (off || done.every(Boolean) || nowStop().cur) { if (el) el.remove(); return; }
  const st = [["choose", "בוחרים מדינות", "מה יש בכל מדינה, ומתי העונה"], ["plan", "בונים מסלול", "ומעבירים את התאריכים ליעדים"], ["gd-countries", "בוחרים לינות", "ומסמנים ⭐ את מה שאהבתם"]];
  const h = `<div class="hm2-st-h"><b>מתחילים לתכנן? 3 צעדים</b><button type="button" class="hm2-st-x" aria-label="להסתיר את הצעדים">✕</button></div><ol>${st.map(([id, t, s2], i) => `<li class="${done[i] ? "ok" : ""}"><a href="#${id}" data-st="${id}"><span class="n">${done[i] ? "✓" : i + 1}</span><b>${t}</b><small>${s2}</small></a></li>`).join("")}</ol>`;
  if (!el) { el = document.createElement("nav"); el.id = "hm2-start"; el.className = "hm2-start"; el.setAttribute("aria-label", "איך מתחילים"); my.insertAdjacentElement("beforebegin", el); }
  if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}
function goRecFav(c, d, id) {
  const tab = [...document.querySelectorAll(".gd-tab")].find(t => t.textContent.trim() === c);
  if (tab && !tab.classList.contains("is-on")) tab.click();
  let tries = 0;
  const step = () => {
    const dd = [...document.querySelectorAll(".gd-dest")].find(x => x.offsetParent && destOf(x) === d);
    if (!dd) { if (++tries < 30) setTimeout(step, 120); return; }
    if (!dd.classList.contains("open")) { dd.querySelector("h3")?.click(); if (++tries < 30) { setTimeout(step, 150); return; } }
    const box = dd.querySelector("details.rc"); if (box && !box.open) box.open = true;
    if (box && window.__rqClr) window.__rqClr(box);
    let card = dd.querySelector(`.rc-card[data-id="${CSS.escape(id)}"]`);
    if (!card || !card.offsetParent) { const all = box && box.querySelector('.rc-cats button[data-c=""]'); if (all) all.click(); card = dd.querySelector(`.rc-card[data-id="${CSS.escape(id)}"]`); }
    if (!card) { if (++tries < 30) { setTimeout(step, 150); return; } (box || dd).scrollIntoView({ block: "start" }); return; }
    const sc = () => card.scrollIntoView({ block: "center", behavior: "auto" }); sc(); setTimeout(sc, 400);
    card.classList.add("hm2-flash"); setTimeout(() => card.classList.remove("hm2-flash"), 1800);
  };
  setTimeout(step, 150);
}
// ⭐ on every recommendation card
function applyRecStars() {
  for (const card of document.querySelectorAll(".rc-card[data-id]")) {
    const dd = card.closest(".gd-dest"); if (!dd) continue;
    const dest = destOf(dd), id = card.dataset.id, k = "r|" + dest + "|" + id, on = !!(S.marks[k] && S.marks[k].fav);
    let b = card.querySelector(":scope > .hm2-rf");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "hm2-rf"; b.textContent = "⭐"; card.prepend(b); }
    const nm = (card.querySelector(".rc-n")?.textContent || "").trim();
    if (b.getAttribute("aria-pressed") !== String(on)) b.setAttribute("aria-pressed", String(on));
    const lbl = (on ? "להסיר מהמועדפים: " : "לשמור במועדפים: ") + nm; if (b.getAttribute("aria-label") !== lbl) b.setAttribute("aria-label", lbl);
  }
}
function applyFav() {
  const ups = document.getElementById("my-ups"); if (!ups) return;
  let t = document.getElementById("my-up-hm2f"); const h = favHTML();
  if (!t) { t = document.createElement("details"); t.className = "my-up hm2-trip hm2-favs"; t.id = "my-up-hm2f"; t.innerHTML = h; t.dataset.k = h; const tr = document.getElementById("my-up-hm2"); tr ? tr.insertAdjacentElement("beforebegin", t) : ups.appendChild(t); return; }
  if (t.dataset.k !== h && !t.contains(document.activeElement)) { const o = t.open; t.innerHTML = h; t.open = o; t.dataset.k = h; }
}
function applyTrip() {
  const ups = document.getElementById("my-ups"); if (!ups) return;
  let t = document.getElementById("my-up-hm2");
  const h = tripHTML(), key = h.replace(/<details class="hm2-sync"[\s\S]*$/, "");
  if (!t) { t = document.createElement("details"); t.className = "my-up hm2-trip"; t.id = "my-up-hm2"; t.innerHTML = h; t.dataset.k = key; ups.appendChild(t); return; }
  if (t.dataset.k !== key && !t.contains(document.activeElement)) { const o = t.open, so = t.querySelector(".hm2-sync")?.open; t.innerHTML = h; t.open = o; if (so) t.querySelector(".hm2-sync").open = true; t.dataset.k = key; }
}

// ---------- planned budget per country, on top of "מי שילם מה" ----------
// approximate rates to the shekel, December 2026 (worked out from the dollar at about ₪3.0, like the rest of the site);
// the rates saved in the expenses' ⚙️ win over these
const RATES = { ILS: 1, THB: 0.0969, LAK: 0.00014, VND: 0.000115, PHP: 0.052, LKR: 0.0100, KHR: 0.00074, USD: 3.0, INR: 0.034, JPY: 0.0194 };
const RATES_DATE = "15.12.2026";
const exData = () => { try { return JSON.parse(localStorage.getItem("gdExp")) || {}; } catch (e) { return {}; } };
const COUNTRIES = ["תאילנד", "לאוס", "וייטנאם", "הפיליפינים", "סרי לנקה", "קמבודיה", "הודו", "יפן"];
function countryOfDate(d) {
  const all = new Set([...Object.keys(S.dates), ...myBook().map(x => x.dest.trim())]);
  let hit = "";
  for (const dest of all) { const r = getDestDates(dest); if (r && d >= r.in && d < r.out) { hit = ctryOf(dest) || myBook().find(x => x.dest.trim() === dest)?.country || ""; if (hit) break; } }
  return hit;
}
function budHTML() {
  const X = exData(), rates = Object.assign({}, RATES, X.rates || {});
  const items = (X.items || []).filter(i => i && !i.del && i.cat !== "התחשבנות" && +i.amt > 0);
  const per = {}, cats = {}; let none = 0;
  for (const i of items) { const v = +i.amt * (+rates[i.cur] || (i.cur === "ILS" ? 1 : 0)); const c = countryOfDate(i.d || ""); if (!c) { none += v; continue; } per[c] = (per[c] || 0) + v; (cats[c] = cats[c] || {})[i.cat || "אחר"] = (cats[c][i.cat || "אחר"] || 0) + v; }
  const r0 = v => Math.round(v).toLocaleString("he-IL");
  const rows = COUNTRIES.map(c => {
    const pl = +S.budget[c] || 0, sp = per[c] || 0, pc = pl ? Math.min(100, Math.round(sp / pl * 100)) : 0;
    const cs = Object.entries(cats[c] || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + " " + r0(v) + " ₪").join(" · ");
    return `<div class="hm2-c${pl || sp ? "" : " min"}"><div class="hm2-ct"><b>${esc(c)}</b><label class="hm2-note">מתוכנן <input type="number" inputmode="numeric" min="0" step="100" data-bud="${esc(c)}" value="${pl || ""}" placeholder="₪"> ₪</label></div>
<div class="hm2-bar${pl && sp > pl ? " over" : ""}"><i style="width:${pl ? pc : 0}%"></i></div>
<span class="hm2-note">${sp ? `הוצאתם כ־${r0(sp)} ₪` : "עוד אין הוצאות בתאריכים של המדינה הזאת"}${pl ? ` מתוך ${r0(pl)} ₪${sp > pl ? ` · ${r0(sp - pl)} ₪ מעל התכנון` : sp ? ` · נשארו ${r0(pl - sp)} ₪` : ""}` : ""}</span>${cs ? `<span class="hm2-cats">${esc(cs)}</span>` : ""}</div>`;
  }).join("");
  return `<summary>💰 תקציב לפי מדינה: כמה תכננו וכמה הוצאנו</summary><div class="in">
<p class="ex-note">את ההוצאות רושמים ב״➕ הוצאה״ למעלה (סכום, מטבע, קטגוריה ותיאור). כל הוצאה משויכת למדינה לפי התאריך שלה והתאריכים שמילאתם ביעדים (״📅 מתי אנחנו כאן״), או לפי הלינות שב״הטיול שלכם״.</p>
${rows}
${none ? `<p class="ex-note">הוצאות שעוד לא שויכו למדינה: כ־${r0(none)} ₪. ממלאים תאריכים ביעדים, והן ישויכו.</p>` : ""}
<p class="ex-note">השערים בשקלים הם הערכה (${RATES_DATE}). שערים שעדכנתם ב״⚙️ שמות, שערי מטבע״ גוברים עליהם. התקציב נשמר רק במכשיר הזה, ועובר לטלפון השני עם ״העברה לטלפון השני״ ב״הטיול שלכם״ ← ״תאריכים״.</p></div>`;
}
function applyBud() {
  const body = document.querySelector("#expenses .ex-body"); if (!body) return;
  let b = body.parentNode.querySelector(".hm2-bud");
  const h = budHTML();
  if (!b) { b = document.createElement("details"); b.className = "ex-more hm2-bud"; b.innerHTML = h; b.dataset.h = h; body.insertAdjacentElement("afterend", b); return; }
  if (b.dataset.h !== h && !b.contains(document.activeElement)) { const o = b.open; b.innerHTML = h; b.open = o; b.dataset.h = h; }
}

// ---------- events ----------
let pending = 0;
const later = () => { if (pending) return; pending = requestAnimationFrame(() => { pending = 0; run(); }); };
document.addEventListener("change", e => {
  const t = e.target; if (!t || !t.closest) return;
  const ctl = t.closest(".hm2-ctl");
  if (ctl) {
    const dest = ctl.dataset.d;
    if (t.matches(".hm2-din,.hm2-dn")) {
      const din = ctl.querySelector(".hm2-din").value, n = Math.round(+ctl.querySelector(".hm2-dn").value);
      if (pd(din) && n > 0) S.dates[dest] = { in: din, n: Math.min(n, 90) };
      else if (!din && !n) delete S.dates[dest];
      else return;
      save(); run(); return;
    }
    if (t.matches(".hm2-max")) { const v = Math.round(+t.value); S.prefs[dest] = Object.assign({}, S.prefs[dest], { max: v > 0 ? v : 0 }); save(); run(); return; }
  }
  if (t.matches("[data-bud]")) { const v = Math.round(+t.value); if (v > 0) S.budget[t.dataset.bud] = v; else delete S.budget[t.dataset.bud]; save(); t.blur(); run(); }
});
document.addEventListener("click", async e => {
  const t = e.target; if (!t || !t.closest) return;
  const clr = t.closest(".hm2-dclr");
  if (clr) { const ctl = clr.closest(".hm2-ctl"); delete S.dates[ctl.dataset.d]; ctl.querySelector(".hm2-din").value = ""; ctl.querySelector(".hm2-dn").value = ""; save(); run(); return; }
  const c = t.closest(".hm2-chips [data-ch]");
  if (c) { const dest = c.closest(".hm2-ctl").dataset.d, p = Object.assign({ ch: [] }, S.prefs[dest]); const s2 = new Set(p.ch || []); s2.has(c.dataset.ch) ? s2.delete(c.dataset.ch) : s2.add(c.dataset.ch); p.ch = [...s2]; S.prefs[dest] = p; c.setAttribute("aria-pressed", String(s2.has(c.dataset.ch))); save(); run(); return; }
  const m = t.closest(".hm2-mk [data-mk]");
  if (m) {
    const l = m.closest(".gd-lodge"), dd = l.closest(".gd-dest"), dest = destOf(dd), name = nameOf(l), k = mkKey(dest, name);
    const v = Object.assign({ d: dest, n: name }, S.marks[k]); v[m.dataset.mk] = v[m.dataset.mk] ? 0 : 1;
    const pp = (l.querySelector(".gd-price-pill")?.textContent || "").trim(); if (pp) v.p = pp; const cc = document.querySelector(".gd-tab.is-on")?.textContent.trim(); if (cc && !ctryOf(dest)) v.c = cc;
    if (!v.fav && !v.bk) delete S.marks[k]; else S.marks[k] = v;
    save(); run(); return;
  }
  const rf = t.closest(".rc-card > .hm2-rf");
  if (rf) { e.preventDefault(); e.stopPropagation(); const card = rf.closest(".rc-card"), dd = card.closest(".gd-dest"), dest = destOf(dd), id = card.dataset.id, k = "r|" + dest + "|" + id;
    if (S.marks[k] && S.marks[k].fav) delete S.marks[k];
    else S.marks[k] = { d: dest, n: (card.querySelector(".rc-n")?.textContent || "").trim(), r: 1, id, cat: (card.querySelector(".rc-tag")?.textContent || "").trim(), fav: 1, c: document.querySelector(".gd-tab.is-on")?.textContent.trim() || "" };
    save(); run(); return; }
  { const td = t.closest("[data-td]"); if (td) { if (td.dataset.td === "sos") goEmergency(); else goDest(td.dataset.c, td.dataset.d, td.dataset.td === "rc" ? "rc" : ""); return; } }
  if (t.closest(".hm2-st-x")) { try { localStorage.setItem("hm2StartOff", "1"); } catch (er) {} run(); return; }
  const sa = t.closest(".hm2-start [data-st]");
  if (sa) { e.preventDefault(); const tg = document.getElementById(sa.dataset.st); if (tg) tg.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); return; }
  const fa = t.closest(".hm2-favs [data-fa]");
  if (fa) {
    if (fa.dataset.fa === "rm") { const v = S.marks[fa.dataset.k]; if (v) { v.fav = 0; if (!v.bk) delete S.marks[fa.dataset.k]; save(); run(); } return; }
    if (fa.dataset.fa === "gor") { goRecFav(fa.dataset.c, fa.dataset.d, fa.dataset.id); return; }
    goLodge(fa.dataset.c, fa.dataset.d, fa.dataset.n); return;
  }
  const a = t.closest(".hm2-trip [data-a]");
  if (a) {
    const box = a.closest(".hm2-sync"), ta = box.querySelector(".hm2-ta"), msg = box.querySelector(".hm2-msg");
    if (a.dataset.a === "exp") {
      const txt = "hm2:" + JSON.stringify(S); ta.value = txt;
      try { await navigator.clipboard.writeText(txt); msg.textContent = "הועתק. שולחים למי שנוסע איתכם, ושם מדביקים ולוחצים ״לייבא״."; } catch (er) { ta.select(); msg.textContent = "סימנו את הטקסט. מעתיקים אותו ידנית ושולחים."; }
    } else {
      let o = null; try { o = JSON.parse(ta.value.trim().replace(/^hm2:/, "")); } catch (er) {}
      if (!o || typeof o !== "object" || !o.v) { msg.textContent = "הטקסט לא נראה כמו טקסט מ״להעתיק״. מנסים להדביק שוב."; return; }
      for (const k of ["dates", "budget", "prefs"]) Object.assign(S[k], o[k] || {});
      for (const [k, v] of Object.entries(o.marks || {})) S.marks[k] = Object.assign({}, S.marks[k], v);
      save(); ta.value = ""; msg.textContent = "יובא ✓"; run();
    }
  }
});
addEventListener("storage", e => { if (e.key === KEY) { Object.assign(S, load()); } run(); });

// ---------- run ----------
function run() {
  for (const dd of document.querySelectorAll(".gd-dest")) { try { applyDest(dd); } catch (e) { console.warn("hm2 dest", e); } }
  try { applyTrip(); } catch (e) { console.warn("hm2 trip", e); }
  try { applyFav(); } catch (e) { console.warn("hm2 fav", e); }
  try { applyStart(); } catch (e) { console.warn("hm2 start", e); }
  try { applyToday(); } catch (e) { console.warn("hm2 today", e); }
  try { noDates(); } catch (e) { console.warn("hm2 nodates", e); }
  try { applyRecStars(); } catch (e) { console.warn("hm2 recstars", e); }
  try { applyBud(); } catch (e) { console.warn("hm2 bud", e); }
}
// hook for later features: a note per destination ({t: label, h: html}) shown inside "מתי אנחנו כאן",
// e.g. a season rating for the dates they set, and a note per country (called with the country name)
window.__hm2 = {
  data: S, getDestDates, ctryOf, rates: RATES,
  addDestNote(fn) { destNotes.push(fn); run(); },
  addCountryNote(fn) { ctryNotes.push(fn); destNotes.push((d, c, dd) => fn(c, d, dd)); run(); },
  refresh: run,
  now: nowStop,
  setDates(o) { for (const [d, v] of Object.entries(o || {})) S.dates[d] = v; save(); run(); },
};
window.getDestDates = getDestDates;
run();
if (!window.__hm2Obs) {
  let t = 0;
  window.__hm2Obs = new MutationObserver(muts => {
    if (muts.every(m => m.target && m.target.closest && m.target.closest(".hm2-ctl,.hm2-mk,.hm2-why,.hm2-over,.hm2-hd,#my-up-hm2,#my-up-hm2f,.hm2-start,#hm2-today,.hm2-rf,.hm2-bud"))) return;
    if (t) return; t = setTimeout(() => { t = 0; try { run(); } catch (e) {} }, 250);
  });
  window.__hm2Obs.observe(document.body, { childList: true, subtree: true });
}
return "hm2 ok";
