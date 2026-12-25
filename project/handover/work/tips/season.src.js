// "מתי טוב להגיע" per destination (Talia approved 15.12.2026): a 12-month strip (2 good, 1 mixed, 0 bad) inside "מתי אנחנו כאן",
// with a warning when the dates set for the destination fall in a bad or mixed month. Data: typical-year judgement from travel guides
// and weather services (scratchpad/extra/climate.json, translated). Uses the hm2 hook window.__hm2.addDestNote.
const SEA = __SEASON__;
window.__SEAS = SEA;
const MN = ["ינו׳", "פבר׳", "מרץ", "אפר׳", "מאי", "יוני", "יולי", "אוג׳", "ספט׳", "אוק׳", "נוב׳", "דצמ׳"];
const MF = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
if (!document.getElementById("sn-css")) {
  const s = document.createElement("style"); s.id = "sn-css";
  s.textContent = `
.sn-strip{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:2px;margin:6px 0 4px;direction:rtl;max-width:100%}
@media (max-width:560px){.sn-strip{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}.sn-strip span{padding:6px 0!important;font-size:12px!important}}
.sn-strip span{font-size:10.5px;line-height:1;text-align:center;padding:5px 0;border-radius:6px;font-weight:600;white-space:nowrap;overflow:hidden}
.sn-strip .g2{background:#e3f1e9;color:#1f5a43}.sn-strip .g1{background:#fff3d6;color:#7a4a00}.sn-strip .g0{background:#f8dcd6;color:#a5431a}
.sn-strip .on{outline:2px solid #3b2716;outline-offset:-2px}
.ufl-box .sn-w,.sn-w{display:block;margin:4px 0 2px;font-size:13px;line-height:1.45;font-weight:600;color:#a5431a}
.sn-w.soft{color:#7a4a00;font-weight:500}
.ufl-box .sn-k,.hm2-notes .sn-k{display:block;font-size:12px!important;color:#5f544b;margin:4px 0 0!important;line-height:1.45!important}
.sn-hd{display:inline-flex}
`;
  document.head.appendChild(s);
}
const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const monthsOf = dd => {
  const a = pd(dd && dd.in), b = pd(dd && dd.out); if (!a || !b) return [];
  const out = [], d = new Date(a.getFullYear(), a.getMonth(), 1), last = new Date(b.getTime() - 864e5);
  while (d <= last && out.length < 13) { out.push(d.getMonth()); d.setMonth(d.getMonth() + 1); }
  return [...new Set(out)];
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const warnOf = (z, ms) => {
  const bad = ms.filter(i => z.m[i] === 0), mid = ms.filter(i => z.m[i] === 1);
  const why = i => z.w[String(i + 1)] || (z.m[i] === 0 ? "עונה לא טובה" : "עונה בינונית");
  if (bad.length) return { lvl: 0, t: "⚠️ בתאריכים שלכם: " + bad.map(i => (bad.length > 1 ? MF[i] + ": " : "") + why(i)).join(" · ") };
  if (mid.length) return { lvl: 1, t: "בתאריכים שלכם: " + mid.map(i => (mid.length > 1 ? MF[i] + ": " : "") + why(i)).join(" · ") + ". אפשר לטייל, רק כדאי לדעת." };
  return ms.length ? { lvl: 2, t: "✓ התאריכים שלכם בעונה טובה." } : null;
};
const syncHead = (dest, w) => {
  for (const dd of document.querySelectorAll(".gd-dest")) {
    const h3 = dd.querySelector(".gd-dest-head h3"); if (!h3 || h3.textContent.trim() !== dest) continue;
    const head = dd.querySelector(".gd-dest-head");
    let e = head.querySelector(":scope > .sn-hd"); const hh = w && w.lvl === 0 ? `<span class="hm2-chip" title="${esc(w.t)}">⚠️ עונה לא טובה בתאריכים</span>` : "";
    if (!e && !hh) continue;
    if (!e) { e = document.createElement("span"); e.className = "sn-hd"; head.appendChild(e); }
    if (e.dataset.h !== hh) { e.dataset.h = hh; e.innerHTML = hh; }
  }
};
const note = (dest, ctry, dd) => {
  const z = SEA[dest]; if (!z) return null;
  const ms = monthsOf(dd), on = new Set(ms);
  const strip = `<div class="sn-strip" role="img" aria-label="${esc(MF.map((n, i) => n + ": " + ["לא מומלץ", "בינוני", "טוב"][z.m[i]]).join(", "))}">${z.m.map((v, i) => `<span class="g${v}${on.has(i) ? " on" : ""}" title="${esc(MF[i] + (z.w[String(i + 1)] ? ": " + z.w[String(i + 1)] : ""))}">${MN[i]}</span>`).join("")}</div>`;
  const w = warnOf(z, ms);
  try { syncHead(dest, w); } catch (e) {}
  const wl = w ? `<span class="sn-w${w.lvl ? " soft" : ""}">${esc(w.t)}</span>` : `<span class="sn-k">ממלאים תאריכים למעלה, ונראה אם הם נופלים על עונה טובה.</span>`;
  return { t: "🌦 מתי טוב להגיע", h: strip + wl + `<p class="sn-k">ירוק: טוב · צהוב: בינוני · אדום: לא מומלץ. לפי שנה ממוצעת (מדריכי טיול ושירותי מטאורולוגיה), גבולות העונות זזים משנה לשנה.</p>` };
};
for (let i = 0; i < 60 && !(window.__hm2 && window.__hm2.addDestNote); i++) await new Promise(r => setTimeout(r, 100));
if (!window.__hm2) return "season: no hm2";
window.__hm2.addDestNote(note);
return "season ok " + Object.keys(SEA).length;
