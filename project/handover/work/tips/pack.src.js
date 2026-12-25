// "מה לארוז" לפי יעד ועונה (טליה ביקשה 25.12.2026). הנתונים: ממוצעים חודשיים של תחנות מטאורולוגיות (NOAA GHCN, מ־2000), ובמקום שאין
// תחנה קרובה נתוני NASA POWER שכוילו מול התחנות (טעות ממוצעת כ־1.2 מעלות). כל עונה: [חודש ראשון, חודש אחרון, יום, לילה, הלילה הכי קר, היום הכי חם, גשם מ"מ, שלג, מוערך].
const CL = __CLIMATE__;
const MF = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
const BEACH = ["קו פנגן", "קו טאו", "הוי אן", "פו קווק", "אל נידו", "קורון", "בורקאי", "שירגאו", "מיריסה / גאל", "קמפוט / קו רונג", "צפון גואה – ארמבול", "דרום גואה – פלולם", "גוקרנה", "ורקלה", "אוקינאווה – נאהה"];
const BOAT = ["אל נידו", "קורון", "שירגאו", "קו טאו"];
const TREK = ["סאפה", "הא ג׳יאנג", "מנאלי העתיקה", "קסול ועמק פרווטי", "דרמקוט ומקלאוד גאנג׳", "ביר", "לואנג נאמתה", "נונג קיאו", "אלה", "הקונה", "פאי", "מאי צ׳או"];
const RIDE = ["הא ג׳יאנג", "הלופ של טאקק", "הלופ של פקסה / רמת בולאבן", "פאי"];
const JP = ["טוקיו", "הקונה", "פוג׳י – קוואגוצ׳יקו", "טקאיאמה", "קיוטו", "נארה", "אוסקה", "סאפורו", "אוקינאווה – נאהה"];
const ORDER = ["תאילנד", "לאוס", "וייטנאם", "קמבודיה", "הפיליפינים", "סרי לנקה", "הודו", "יפן"];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inS = (z, m) => z[0] <= z[1] ? m >= z[0] && m <= z[1] : m >= z[0] || m <= z[1];
const span = z => z[0] === z[1] ? MF[z[0]] : (z[1] + 1) % 12 === z[0] ? "כל השנה" : MF[z[0]] + "–" + MF[z[1]];
const temp = z => { const a = (z[2] * 2 + z[3]) / 3; return z[7] ? "קר, עם סיכוי לשלג" : a < 12 ? "קר" : a < 20 ? "קריר" : z[2] < 29 && z[3] < 21 ? "נעים" : z[3] < 18 ? "חם ביום, קריר בלילה" : "חם"; };
const rain = z => z[6] < 60 ? "יבש" : z[6] < 150 ? "קצת גשם" : z[6] < 250 ? "גשום" : "גשום מאוד";
const deg = n => "\u2066" + n + "°\u2069";
// הכמויות: לאדם, לפי כביסה פעם בשבוע
const list = (d, z) => {
  const [, , H, , N, X, P, snow] = z, jp = JP.includes(d), beach = BEACH.includes(d) && X >= 24, A = [], B = [], C = [];
  const short = X >= 29 ? 6 : X >= 23 ? 5 : X >= 17 ? 3 : 2, long = N >= 22 ? 1 : N >= 15 ? 2 : N >= 8 ? 3 : 4;
  A.push([short, "חולצות קצרות או גופיות", X >= 29 ? "כותנה דקה או בד מנדף" : X < 23 ? "כשכבה ראשונה" : ""]);
  A.push([long, "חולצות ארוכות", N >= 22 ? "דקה, למזגן באוטובוסים וליתושים" : ""]);
  if (X >= 24) A.push([H >= 28 ? 3 : 2, "מכנסיים קצרים או חצאיות", ""]);
  const ride = RIDE.includes(d); A.push([Math.min(3, (H >= 28 ? 1 : 2) + (ride ? 1 : 0)), "מכנסיים ארוכים", ride ? "אחד עבה יותר לרכיבה" : H >= 28 ? "דקים ואווריריים" : ""]);
  if (N < 20 && N >= 15) A.push([1, "סווטשירט או קפוצ׳ון דק", "לערבים"]);
  if (N < 15) A.push([N < 8 ? 2 : 1, "פליז או סוודר חם", ""]);
  if (N < 12 && N >= 4) A.push([1, "ז׳קט חם", "לערב ולבוקר"]);
  if (N < 4) A.push([1, "מעיל חורף", snow ? "עמיד למים" : ""]);
  if (N < 3) A.push([2, "סטים של ביגוד תרמי", "חולצה ומכנס"]);
  if (N < 4) A.push([1, "כובע צמר, צעיף וכפפות", "אחד מכל סוג"]);
  A.push([7, "תחתונים", ""]);
  A.push([N < 12 ? 6 : H >= 29 ? 3 : 4, "זוגות גרביים", N < 4 ? "2 מהם עבים" : ""]);
  A.push([1, "פיג׳מה", N < 12 ? "ארוכה" : "קצרה"]);
  if (beach) A.push([2, "בגדי ים", "אחד מתייבש כשהשני בשימוש"]); else if (X >= 27 && !jp && !["דלהי", "ורנאסי", "פושקר"].includes(d)) A.push([1, "בגד ים", "לבריכה או למפלים"]);
  if (!jp) A.push([1, "בגד שמכסה כתפיים וברכיים", "למקדשים. צעיף גדול מספיק"]);
  if (X >= 22) B.push([1, "סנדלים או כפכפים", "נוחים גם להליכה"]);
  B.push([1, snow ? "נעליים חמות ועמידות למים" : TREK.includes(d) ? "נעלי הליכה עם סוליה שלא מחליקה" : "נעלי הליכה סגורות", TREK.includes(d) && P >= 150 ? "השבילים בוציים בעונה הזאת" : ""]);
  if (BOAT.includes(d)) B.push([1, "נעלי מים", "לשונית, לסלעים ולסירות"]);
  if (P >= 150) { C.push([1, "פונצ׳ו או מעיל גשם דק", ""]); C.push([1, "מטרייה מתקפלת", ""]); C.push([1, "כיסוי גשם לתיק", ""]); C.push([1, "שקית אטומה לטלפון ולמסמכים", ""]); }
  else if (P >= 60 && !snow) C.push([1, "מעיל גשם דק או מטרייה מתקפלת", ""]);
  if (BOAT.includes(d) && P < 150) C.push([1, "שקית אטומה לטלפון ולמסמכים", "לשייט בין האיים"]);
  if (X >= 22) { C.push([1, "כובע", ""]); C.push([1, "משקפי שמש", ""]); C.push([beach ? 2 : 1, "קרם הגנה", "שפופרת מספיקה לשבוע–שבועיים"]); }
  else if (snow) C.push([1, "משקפי שמש", "השלג מסנוור"]);
  if (N >= 14 && (!jp || X >= 27)) C.push([1, "דוחה יתושים", P >= 150 ? "יש יותר יתושים בעונת הגשמים" : ""]);
  if (N < 8) C.push([1, "קרם לחות ושפתון לחות", "האוויר קר ויבש"]);
  const sm = smoke(d, z); if (sm.length) C.push([5, "מסכות N95", "ב" + sm.map(m => MF[m]).join(", ב") + " יש עשן או אובך"]);
  return [["בגדים", A], ["נעליים", B], ["לפי מזג האוויר", C]];
};
const SEA = window.__SEAS || {};
const smoke = (d, z) => { const w = (SEA[d] || {}).w || {}; return Object.keys(w).filter(k => /עשן|אובך|אביך|זיהום/.test(w[k])).map(k => +k - 1).filter(m => inS(z, m)); };
const LS = "pack.d1", load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }, save = o => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} };
const h2 = () => window.__hm2 || {};
const seasonFor = d => {
  let m = new Date().getMonth(), mine = false;
  try { const x = h2().getDestDates && h2().getDestDates(d); if (x && /^\d{4}-\d{2}/.test(x.in || "")) { m = +x.in.slice(5, 7) - 1; mine = true; } } catch (e) {}
  return [Math.max(0, CL[d].findIndex(z => inS(z, m))), mine];
};
if (!document.getElementById("pk-css")) {
  const s = document.createElement("style"); s.id = "pk-css";
  s.textContent = `
.pk{background:#fff;border:1px solid #ecd3b4;border-radius:18px;padding:16px;margin:12px 0 16px;text-align:right;color:#3b2716}
.pk h3{margin:0 0 4px;font-size:20px;line-height:1.3;color:#a5431a}
.pk p{margin:0;font-size:14px;line-height:1.5}
.pk label{display:block;font-size:14px;font-weight:600;margin:12px 0 4px}
.pk select{width:100%;min-height:46px;font:inherit;font-size:16px;color:#3b2716;background:#fff;border:1px solid #c9a27c;border-radius:12px;padding:0 12px}
.pk-s{display:flex;flex-wrap:wrap;gap:8px}
.pk-s button{min-height:44px;font:inherit;font-size:14px;line-height:1.25;color:#3b2716;background:#fff8ef;border:1px solid #ecd3b4;border-radius:12px;padding:6px 12px;cursor:pointer}
.pk-s button[aria-pressed=true]{background:#a5431a;border-color:#a5431a;color:#fff}
.pk-w{background:#fff3e2;border-radius:12px;padding:10px 12px;margin:14px 0 4px!important}
.pk h4{margin:16px 0 4px;font-size:16px;color:#a5431a}
.pk ul{list-style:none;margin:0;padding:0}
.pk li{border-bottom:1px solid #f4e6d3}.pk li:last-child{border-bottom:0}
.pk li button{display:grid;grid-template-columns:24px 34px 1fr;gap:8px;align-items:center;width:100%;min-height:46px;background:none;border:0;padding:6px 0;font:inherit;font-size:15px;line-height:1.35;color:inherit;text-align:right;cursor:pointer}
.pk-b{width:22px;height:22px;border:2px solid #c08a5c;border-radius:6px;display:grid;place-items:center;font-size:14px;line-height:1;color:#fff}
.pk li button[aria-pressed=true] .pk-b{background:#2f7a5b;border-color:#2f7a5b}
.pk li button[aria-pressed=true] .pk-t{text-decoration:line-through;opacity:.65}
.pk-n{font-weight:700;color:#a5431a;font-variant-numeric:tabular-nums;text-align:center}
.pk-t small{display:block;font-size:13px;color:#6b5a4c}
.pk .pk-k{font-size:13px;color:#6b5a4c;margin-top:12px}
.pk button:focus-visible,.pk select:focus-visible{outline:3px solid #2f7a5b;outline-offset:2px}
@media (min-width:900px){.pk{padding:20px 24px}.pk-g{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;gap:0 32px}.pk-g>div:first-child{grid-row:span 2}}
`;
  document.head.appendChild(s);
}
const st = load(); st.on = st.on || {}; let si = null;
const groups = () => { const G = {}; for (const d of Object.keys(CL)) { const c = (h2().ctryOf && h2().ctryOf(d)) || "יעדים"; (G[c] = G[c] || []).push(d); } return Object.entries(G).sort((a, b) => (ORDER.indexOf(a[0]) + 99) % 99 - (ORDER.indexOf(b[0]) + 99) % 99); };
const draw = box => {
  const d = CL[st.d] ? st.d : "", Z = d ? CL[d] : [];
  let body = `<p class="pk-k">בוחרים יעד, ומקבלים מה לקחת וכמה לפי העונה.</p>`;
  if (d) {
    const [def, mine] = seasonFor(d); if (si === null || !Z[si]) si = def; const z = Z[si], key = d + "|" + z[0] + "|", L = list(d, z);
    const all = L.flatMap(g => g[1]), n = all.filter(i => st.on[key + i[1]]).length;
    body = `<label id="pk-sl">מתי נוסעים</label><div class="pk-s" role="group" aria-labelledby="pk-sl">${Z.map((q, i) => `<button type="button" data-s="${i}" aria-pressed="${i === si}">${span(q)}</button>`).join("")}</div>
<p class="pk-w"><b>${temp(z)}, ${rain(z)}.</b> בממוצע ${deg(z[2])} ביום ו־${deg(z[3])} בלילה${z[3] - z[4] >= 3 ? `, ובחודש הכי קר בעונה ${deg(z[4])} בלילה` : ""}.${mine && si === def ? " לפי התאריכים שמילאתם ליעד." : ""}</p>
<div class="pk-g">${L.map(([t, I]) => `<div><h4>${t}</h4><ul>${I.map(([q, name, why]) => `<li><button type="button" data-k="${esc(key + name)}" aria-pressed="${!!st.on[key + name]}"><span class="pk-b" aria-hidden="true">✓</span><span class="pk-n">${q}</span><span class="pk-t">${esc(name)}${why ? `<small>${esc(why)}</small>` : ""}</span></button></li>`).join("")}</ul></div>`).join("")}</div>
<p class="pk-k"><span class="pk-c">${n} מתוך ${all.length} סומנו</span>. הכמויות לאדם אחד, כולל מה שלובשים בטיסה, לפי כביסה פעם בשבוע. גם לטיול ארוך לא צריך יותר.</p>
<p class="pk-k">מזג האוויר לפי ממוצע רב־שנתי${z[8] ? ", ובאזור הזה הוא הערכה כי אין תחנת מדידה קרובה" : ""}. כמה ימים לפני הנסיעה כדאי לבדוק תחזית.</p>`;
  }
  box.innerHTML = `<h3>רשימת אריזה לפי יעד ועונה</h3><label for="pk-d">לאן נוסעים</label><select id="pk-d"><option value="">בחירת יעד</option>${groups().map(([c, D]) => `<optgroup label="${esc(c)}">${D.map(x => `<option${x === d ? " selected" : ""}>${esc(x)}</option>`).join("")}</optgroup>`).join("")}</select>${body}`;
};
const bind = box => {
  box.addEventListener("change", e => { if (e.target.id !== "pk-d") return; st.d = e.target.value; si = null; save(st); draw(box); box.querySelector("#pk-d").focus({ preventScroll: true }); });
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s) { si = +b.dataset.s; draw(box); box.querySelector(`[data-s="${si}"]`).focus({ preventScroll: true }); return; }
    const k = b.dataset.k; if (!k) return; if (st.on[k]) delete st.on[k]; else st.on[k] = 1; save(st);
    b.setAttribute("aria-pressed", !!st.on[k]); const all = box.querySelectorAll("[data-k]"); box.querySelector(".pk-c").textContent = box.querySelectorAll("[data-k][aria-pressed=true]").length + " מתוך " + all.length + " סומנו";
  });
};
// בחלק "מה לארוז" בעמוד הראשי, וגם בראש עמוד רשימת האריזה
const place = () => {
  if (document.querySelector(".pk")) return;
  const h = [...document.querySelectorAll(".gd-wrap section h2, .gd-wrap h1")].find(x => /^מה לארוז/.test(x.textContent.trim())); if (!h) return;
  const box = document.createElement("div"); box.className = "pk"; draw(box); bind(box);
  if (h.tagName === "H1") h.closest(".gd-hero").after(box); else { const s = h.closest("section"), p = s.querySelector("p.gd-p"); p ? p.before(box) : s.appendChild(box); }
};
for (let i = 0; i < 60 && !(window.__hm2 && window.__hm2.ctryOf); i++) await new Promise(r => setTimeout(r, 100));
place(); let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; place(); }); }).observe(document.body, { childList: true, subtree: true });
return "pack ok " + Object.keys(CL).length;
