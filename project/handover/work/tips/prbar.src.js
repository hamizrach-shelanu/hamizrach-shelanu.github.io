// A price bar for each destination (Talia, 16.12.2026): the realistic range for a double room in that place, from the whole market,
// not just the lodgings in the guide, with the guide's lodgings as dots on it. Always marked as an estimate: it shows the range, not a number.
// Data: Agoda's own price histogram for the place (hotels, guesthouses and resorts rated 7+, 2 adults, 2 nights), taxes added by the median ratio.
const PR = {"בנגקוק": {"ci": "2027-01-20", "n": 2094, "tax": 1.07, "p10": 72, "p25": 103, "p50": 162, "p75": 276, "p90": 482}, "קו פנגן": {"ci": "2027-01-20", "n": 140, "tax": 1.08, "p10": 181, "p25": 252, "p50": 380, "p75": 698, "p90": 1248}, "קו טאו": {"ci": "2027-01-20", "n": 117, "tax": 1.08, "p10": 128, "p25": 189, "p50": 337, "p75": 512, "p90": 806}, "צ׳יאנג מאי": {"ci": "2027-01-20", "n": 1139, "tax": 1.08, "p10": 78, "p25": 115, "p50": 185, "p75": 336, "p90": 661}, "פאי": {"ci": "2027-01-20", "n": 147, "tax": 1.07, "p10": 44, "p25": 74, "p50": 121, "p75": 191, "p90": 293}, "לואנג פרבאנג": {"ci": "2027-01-20", "n": 306, "tax": 1.1, "p10": 90, "p25": 128, "p50": 191, "p75": 312, "p90": 581}, "ואנג ויינג": {"ci": "2027-01-20", "n": 129, "tax": 1.1, "p10": 41, "p25": 72, "p50": 131, "p75": 206, "p90": 322}, "נונג קיאו": {"ci": "2027-01-20", "n": 36, "tax": 1.1, "p10": 45, "p25": 60, "p50": 95, "p75": 220, "p90": 291}, "ויינטיאן": {"ci": "2027-01-20", "n": 176, "tax": 1.1, "p10": 74, "p25": 105, "p50": 149, "p75": 231, "p90": 315}, "האנוי": {"ci": "2027-03-10", "n": 1314, "tax": 1.1, "p10": 77, "p25": 102, "p50": 176, "p75": 313, "p90": 538}, "נין בין": {"ci": "2027-03-10", "n": 367, "tax": 1.1, "p10": 61, "p25": 82, "p50": 118, "p75": 202, "p90": 379}, "מאי צ׳או": {"ci": "2027-03-10", "n": 23, "tax": 1.1, "p10": 33, "p25": 48, "p50": 82, "p75": 182, "p90": 331}, "סאפה": {"ci": "2027-03-10", "n": 235, "tax": 1.1, "p10": 42, "p25": 72, "p50": 113, "p75": 208, "p90": 334}, "הא ג׳יאנג": {"ci": "2027-03-10", "n": 57, "tax": 1.1, "p10": 14, "p25": 25, "p50": 49, "p75": 94, "p90": 142}, "הואה": {"ci": "2027-03-10", "n": 292, "tax": 1.1, "p10": 44, "p25": 62, "p50": 97, "p75": 206, "p90": 343}, "הוי אן": {"ci": "2027-03-10", "n": 404, "tax": 1.1, "p10": 67, "p25": 97, "p50": 165, "p75": 303, "p90": 589}, "הו צ׳י מין": {"ci": "2027-03-10", "n": 1507, "tax": 1.1, "p10": 59, "p25": 84, "p50": 141, "p75": 263, "p90": 464}, "קאן תו": {"ci": "2027-03-10", "n": 145, "tax": 1.1, "p10": 34, "p25": 47, "p50": 66, "p75": 94, "p90": 200}, "פו קווק": {"ci": "2027-03-10", "n": 626, "tax": 1.1, "p10": 101, "p25": 157, "p50": 251, "p75": 459, "p90": 790}, "בורקאי": {"ci": "2027-01-20", "n": 250, "tax": 1.12, "p10": 101, "p25": 150, "p50": 215, "p75": 355, "p90": 615}, "קנדי": {"ci": "2027-01-20", "n": 374, "tax": 1.161, "p10": 57, "p25": 82, "p50": 136, "p75": 300, "p90": 580}, "אלה": {"ci": "2027-01-20", "n": 310, "tax": 1.069, "p10": 64, "p25": 84, "p50": 128, "p75": 206, "p90": 343}, "מיריסה / גאל": {"ci": "2027-01-20", "n": 412, "tax": 1.11, "p10": 51, "p25": 69, "p50": 110, "p75": 220, "p90": 461}, "קולומבו": {"ci": "2027-01-20", "n": 167, "tax": 1.195, "p10": 70, "p25": 107, "p50": 184, "p75": 289, "p90": 446}, "סיאם ריפ": {"ci": "2027-01-20", "n": 434, "tax": 1.12, "p10": 64, "p25": 86, "p50": 137, "p75": 243, "p90": 564}, "פנום פן": {"ci": "2027-01-20", "n": 288, "tax": 1.12, "p10": 64, "p25": 87, "p50": 129, "p75": 211, "p90": 323}, "קמפוט / קו רונג": {"ci": "2027-01-20", "n": 112, "tax": 1.12, "p10": 51, "p25": 68, "p50": 119, "p75": 180, "p90": 332}, "דלהי": {"ci": "2027-01-20", "n": 769, "tax": 1.18, "p10": 53, "p25": 84, "p50": 136, "p75": 279, "p90": 558}, "רישיקש": {"ci": "2027-01-20", "n": 293, "tax": 1.05, "p10": 59, "p25": 89, "p50": 135, "p75": 253, "p90": 534}, "פושקר": {"ci": "2027-01-20", "n": 99, "tax": 1.05, "p10": 30, "p25": 51, "p50": 93, "p75": 207, "p90": 494}, "אודייפור": {"ci": "2027-01-20", "n": 485, "tax": 1.18, "p10": 70, "p25": 113, "p50": 188, "p75": 308, "p90": 538}, "ורנאסי": {"ci": "2027-01-20", "n": 519, "tax": 1.05, "p10": 50, "p25": 76, "p50": 117, "p75": 192, "p90": 296}, "גוקרנה": {"ci": "2027-01-20", "n": 56, "tax": 1.05, "p10": 53, "p25": 85, "p50": 126, "p75": 244, "p90": 468}, "המפי": {"ci": "2027-01-20", "n": 24, "tax": 1.05, "p10": 61, "p25": 68, "p50": 120, "p75": 150, "p90": 196}, "ורקלה": {"ci": "2027-01-20", "n": 109, "tax": 1.05, "p10": 73, "p25": 117, "p50": 169, "p75": 268, "p90": 451}, "מנאלי העתיקה": {"ci": "2027-01-20", "n": 281, "tax": 1.05, "p10": 51, "p25": 85, "p50": 128, "p75": 200, "p90": 381}, "קסול ועמק פרווטי": {"ci": "2027-01-20", "n": 41, "tax": 1.05, "p10": 24, "p25": 56, "p50": 88, "p75": 204, "p90": 288}, "טוקיו": {"ci": "2027-05-19", "n": 1284, "tax": 1.1, "p10": 255, "p25": 353, "p50": 482, "p75": 798, "p90": 1383}, "הקונה": {"ci": "2027-05-19", "n": 79, "tax": 1.101, "p10": 197, "p25": 328, "p50": 611, "p75": 1124, "p90": 2231}, "פוג׳י – קוואגוצ׳יקו": {"ci": "2027-05-19", "n": 98, "tax": 1.1, "p10": 169, "p25": 278, "p50": 527, "p75": 729, "p90": 1476}, "טקאיאמה": {"ci": "2027-05-19", "n": 62, "tax": 1.1, "p10": 185, "p25": 334, "p50": 536, "p75": 824, "p90": 1243}, "קיוטו": {"ci": "2027-05-19", "n": 583, "tax": 1.1, "p10": 252, "p25": 364, "p50": 564, "p75": 968, "p90": 1981}, "נארה": {"ci": "2027-05-19", "n": 56, "tax": 1.1, "p10": 158, "p25": 192, "p50": 235, "p75": 420, "p90": 1058}, "אוסקה": {"ci": "2027-05-19", "n": 669, "tax": 1.1, "p10": 145, "p25": 186, "p50": 264, "p75": 413, "p90": 671}, "סאפורו": {"ci": "2027-05-19", "n": 271, "tax": 1.1, "p10": 165, "p25": 201, "p50": 266, "p75": 408, "p90": 757}};
const MON = { "01": "לינואר", "03": "למרץ", "05": "למאי", "02": "לפברואר", "04": "לאפריל", "11": "לנובמבר", "12": "לדצמבר" };
const r10 = v => Math.max(10, Math.round(v / 10) * 10);
if (!document.getElementById("pr-css")) {
  const s = document.createElement("style"); s.id = "pr-css";
  s.textContent = `.pr-bar{margin:4px 0 14px;padding:12px 14px;border-radius:16px;background:#fff;border:1px solid #ecd9c2}
.pr-bar h4{margin:0 0 2px;font-size:14.5px;color:#3b2716}.pr-bar p{margin:0;font-size:12.5px;color:#6b625a;line-height:1.45}
.pr-tr{position:relative;display:flex;height:12px;margin:16px 2px 6px}
.pr-tr>s{flex:1;text-decoration:none}.pr-tr>s:nth-child(1){background:#dfe9d6;border-radius:0 99px 99px 0}.pr-tr>s:nth-child(2){background:#f3dcc2}.pr-tr>s:nth-child(3){background:#ebc3ae;border-radius:99px 0 0 99px}
.pr-tr i{position:absolute;top:-3px;width:14px;height:14px;margin-right:-9px;border-radius:50%;background:#a5431a;border:2px solid #fff;box-shadow:0 1px 3px #0003}
.pr-ax{display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;font-size:12px;color:#6b625a;line-height:1.3;margin:0 0 8px}
.pr-ax b{display:block;color:#3b2716;font-size:12.5px}
.pr-k{display:flex;align-items:center;gap:6px;font-size:12px;color:#6b625a;margin:0 0 6px}.pr-k i{flex:none;width:10px;height:10px;border-radius:50%;background:#a5431a}
.pr-bar .pr-src{font-size:11.5px}
.gd-price-pill:not(.pr-ok)::before{content:"משוער: "}`;
  document.head.appendChild(s);
}
const num = s => { const m = /([\d,]+)\s*₪/.exec(s || ""); return m ? +m[1].replace(/,/g, "") : 0; };
function bar(dest, d) {
  const t = d.tax || 1, A = r10(d.p25 * t), B = r10(d.p75 * t), M = Math.max(B * 1.6, d.p90 * t * 1.1);
  const X = v => v <= A ? v / A * 33.3 : v <= B ? 33.3 + (v - A) / (B - A) * 33.4 : Math.min(98, 66.7 + (v - B) / (M - B) * 33.3);
  const L = ((window.__LODGE || {})[dest] || []).map(l => [l.n, num(l.p)]).filter(x => x[1] > 0);
  const mon = MON[d.ci.slice(5, 7)] || "";
  const el = document.createElement("div"); el.className = "pr-bar"; el.dataset.d = dest;
  el.innerHTML = `<h4>כמה עולה לילה ב${dest}? טווח משוער</h4>
<p>חדר זוגי במלונות, בגסטהאוסים ובריזורטים עם ציון 7 ומעלה. הפס מראה את הטווח במקום הזה, לא מחיר מדויק.</p>
<div class="pr-tr" role="img" aria-label="רוב המקומות כ־${A}–${B} ₪ ללילה${L.length ? "; הלינות במדריך: " + L.map(x => "כ־" + x[1] + " ₪").join(", ") : ""}"><s></s><s></s><s></s>${L.map(([n, v]) => `<i style="right:${X(v).toFixed(1)}%" title="${String(n).replace(/"/g, "&quot;")}: כ־${v} ₪"></i>`).join("")}</div>
<div class="pr-ax" aria-hidden="true"><span><b>זול</b>עד כ־${A} ₪</span><span><b>רוב המקומות</b>כ־${A}–${B} ₪</span><span><b>יקר</b>מעל כ־${B} ₪</span></div>
${L.length ? `<div class="pr-k"><i></i>הלינות שבמדריך (${L.length})</div>` : ""}
<p class="pr-src">משוער, לפי מחירי Agoda ${mon} 2027, לזוג, כולל מסים בערך. המחיר משתנה לפי תאריך ועונה.</p>`;
  return el;
}
function apply() {
  for (const e of document.querySelectorAll(".gd-price-pill:not(.pr-ok)")) if (/משוער/.test(e.textContent)) e.classList.add("pr-ok");
  for (const g of document.querySelectorAll(".gd-dest")) {
    const dest = (g.querySelector(".gd-dest-head h3")?.textContent || "").trim(), d = PR[dest];
    if (!d) continue;
    const lo = g.querySelector(":scope>.gd-lodges"); if (!lo) continue;
    const have = g.querySelector(":scope>.pr-bar");
    if (have && have.nextElementSibling === lo) continue;
    if (have) have.remove();
    lo.before(bar(dest, d));
  }
}
apply();
let tk = 0; new MutationObserver(ms => { if (ms.every(m => m.target.closest && m.target.closest(".pr-bar"))) return; clearTimeout(tk); tk = setTimeout(() => { try { apply(); } catch (e) {} }, 200); }).observe(document.body, { childList: true, subtree: true });
window.__prApply = apply;
return "prbar ok " + Object.keys(PR).length;
