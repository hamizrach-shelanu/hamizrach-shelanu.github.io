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
// חודש ברירת המחדל ליעד: לפי התאריכים שמולאו, אחרת כמו היעד הקודם שנבחר, אחרת החודש הנוכחי
const monthFor = d => {
  try { const x = h2().getDestDates && h2().getDestDates(d); if (x && /^\d{4}-\d{2}/.test(x.in || "")) return +x.in.slice(5, 7) - 1; } catch (e) {}
  return st.L.length ? st.L[st.L.length - 1].m : new Date().getMonth();
};
const zone = e => CL[e.d].find(z => inS(z, e.m)) || CL[e.d][0];
const names = D => D.length > 1 ? D.slice(0, -1).join(", ") + " ו" + (/^[\u05d0-\u05ea]/.test(D[D.length - 1]) ? "" : "־") + D[D.length - 1] : D[0];
// פריט שמחליף פריט אחר כשהרשימה מאוחדת לכמה יעדים
const OVER = [["נעלי הליכה עם סוליה שלא מחליקה", "נעלי הליכה סגורות"], ["נעליים חמות ועמידות למים", "נעלי הליכה עם סוליה שלא מחליקה"], ["נעליים חמות ועמידות למים", "נעלי הליכה סגורות"], ["פונצ׳ו או מעיל גשם דק", "מעיל גשם דק או מטרייה מתקפלת"], ["מעיל חורף", "ז׳קט חם"], ["פליז או סוודר חם", "סווטשירט או קפוצ׳ון דק"], ["בגדי ים", "בגד ים"]];
const merge = E => {
  const all = E.map(e => [e.d, list(e.d, zone(e))]); if (all.length === 1) return all[0][1];
  const has = {}; all.forEach(([d, L]) => L.forEach(g => g[1].forEach(i => { has[i[1]] = has[i[1]] || []; has[i[1]].push(d); })));
  for (const [x, y] of OVER) if (has[x] && has[y]) { has[x] = E.map(e => e.d).filter(d => has[x].includes(d) || has[y].includes(d)); delete has[y]; }
  const out = [0, 1, 2].map(n => {
    const M = new Map(); all.forEach(([, L]) => L[n][1].forEach(i => { if (!has[i[1]]) return; const o = M.get(i[1]); if (!o || i[0] > o[0]) M.set(i[1], i.slice()); }));
    return [all[0][1][n][0], [...M.values()].map(i => {
      if (i[1] === "פיג׳מה" && new Set(all.map(([, L]) => L[0][1].find(x => x[1] === i[1])[2])).size > 1) i[2] = "ארוכה ודקה, מתאימה גם לחם וגם לקור";
      if (i[1] === "מסכות N95") i[2] = "ב" + [...new Set(E.flatMap(e => smoke(e.d, zone(e))))].map(m => MF[m]).join(", ב") + " יש עשן או אובך";
      if (has[i[1]].length < E.length) i[2] = (i[2] ? i[2] + ". " : "") + "בשביל " + names(has[i[1]]);
      return i;
    })];
  });
  // חם וקר באותו טיול: החולצות הארוכות מחליפות חלק מהקצרות
  const A = out[0][1], sh = A.find(i => /^חולצות קצרות/.test(i[1])), lo = A.find(i => i[1] === "חולצות ארוכות"); sh[0] = Math.max(3, Math.min(sh[0], 8 - lo[0]));
  const RK = ["חולצות", "מכנסיים קצרים", "מכנסיים ארוכים", "סווטשירט", "פליז", "ז׳קט", "מעיל", "סטים", "כובע צמר", "תחתונים", "זוגות", "פיג׳מה", "בגד"], rk = i => RK.findIndex(k => i[1].startsWith(k)); A.sort((x, y) => rk(x) - rk(y));
  return out;
};
if (!document.getElementById("pk-css")) {
  const s = document.createElement("style"); s.id = "pk-css";
  s.textContent = `
.pk{background:#fff;border:1px solid #ecd3b4;border-radius:18px;padding:16px;margin:12px 0 16px;text-align:right;color:#3b2716}
.pk h3{margin:0 0 4px;font-size:20px;line-height:1.3;color:#a5431a}
.pk p{margin:0;font-size:14px;line-height:1.5}
.pk label{display:block;font-size:14px;font-weight:600;margin:12px 0 4px}
.pk select{width:100%;min-height:46px;font:inherit;font-size:16px;color:#3b2716;background:#fff;border:1px solid #c9a27c;border-radius:12px;padding:0 12px}
.pk .pk-l{display:grid;gap:8px;margin:14px 0 4px}
.pk .pk-w{background:#fff3e2;border:0;border-radius:12px;padding:8px 12px}
.pk-r{display:grid;grid-template-columns:1fr auto 44px;gap:8px;align-items:center;font-size:16px}
.pk .pk-r select{width:auto;max-width:170px;min-height:44px;font-size:16px;padding:0 8px}
.pk .pk-w .pk-x{display:grid;place-items:center;width:44px;min-height:44px;background:none;border:0;font-size:18px;color:#a5431a;cursor:pointer;padding:0}
.pk-0{background:none;border:0;font:inherit;color:#a5431a;text-decoration:underline;min-height:44px;padding:0 4px;cursor:pointer}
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
@media (min-width:900px){.pk .pk-l{grid-template-columns:1fr 1fr}.pk{padding:20px 24px}.pk-g{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto 1fr;gap:0 32px}.pk-g>div:first-child{grid-row:span 2}}
`;
  document.head.appendChild(s);
}
const st = load(); st.on = st.on || {}; st.L = (Array.isArray(st.L) ? st.L : []).filter(e => e && CL[e.d]);
const groups = () => { const G = {}; for (const d of Object.keys(CL)) { const c = (h2().ctryOf && h2().ctryOf(d)) || "יעדים"; (G[c] = G[c] || []).push(d); } return Object.entries(G).sort((a, b) => (ORDER.indexOf(a[0]) + 99) % 99 - (ORDER.indexOf(b[0]) + 99) % 99); };
const draw = box => {
  const E = st.L; let body = "";
  if (E.length) {
    const L = merge(E), all = L.flatMap(g => g[1]), n = all.filter(i => st.on[i[1]]).length, est = E.filter(e => zone(e)[8]).map(e => e.d);
    body = `<ul class="pk-l">${E.map((e, i) => { const z = zone(e); return `<li class="pk-w"><div class="pk-r"><b>${esc(e.d)}</b><select data-m="${i}" aria-label="מתי נוסעים ל${esc(e.d)}">${CL[e.d].map(q => `<option value="${q[0]}"${q === z ? " selected" : ""}>${span(q)}</option>`).join("")}</select><button type="button" class="pk-x" data-x="${i}" aria-label="להסיר את ${esc(e.d)}">✕</button></div><p>${temp(z)}, ${rain(z)}. ${deg(z[2])} ביום ו־${deg(z[3])} בלילה${z[3] - z[4] >= 3 ? `, ובחודש הכי קר ${deg(z[4])} בלילה` : ""}.</p></li>`; }).join("")}</ul>
${E.length > 1 ? `<p class="pk-k">רשימה אחת לכל ${E.length} היעדים. מה שצריך רק בחלק מהם מסומן בשם היעד.</p>` : ""}
<div class="pk-g">${L.map(([t, I]) => `<div><h4>${t}</h4><ul>${I.map(([q, name, why]) => `<li><button type="button" data-k="${esc(name)}" aria-pressed="${!!st.on[name]}"><span class="pk-b" aria-hidden="true">✓</span><span class="pk-n">${q}</span><span class="pk-t">${esc(name)}${why ? `<small>${esc(why)}</small>` : ""}</span></button></li>`).join("")}</ul></div>`).join("")}</div>
<p class="pk-k"><span class="pk-c">${n} מתוך ${all.length} סומנו</span>. <button type="button" class="pk-0">לנקות סימונים</button></p>
<p class="pk-k">הכמויות לאדם אחד, כולל מה שלובשים בטיסה, לפי כביסה פעם בשבוע. גם לטיול ארוך לא צריך יותר.</p>
<p class="pk-k">מזג האוויר לפי ממוצע רב־שנתי${est.length ? (E.length > 1 ? `. ב${names(est)} זו הערכה, כי אין תחנת מדידה קרובה` : ", ובאזור הזה הוא הערכה כי אין תחנת מדידה קרובה") : ""}. כמה ימים לפני הנסיעה כדאי לבדוק תחזית.</p>`;
  }
  const on = new Set(E.map(e => e.d));
  box.innerHTML = `<h3>רשימת אריזה לפי יעד ועונה</h3>${E.length ? "" : `<p class="pk-k">בוחרים יעד אחד או כמה, ומקבלים מה לקחת וכמה לפי העונה.</p>`}<label for="pk-d">${E.length ? "הוספת עוד יעד" : "לאן נוסעים"}</label><select id="pk-d"><option value="">בחירת יעד</option>${groups().map(([c, D]) => { const R = D.filter(x => !on.has(x)); return R.length ? `<optgroup label="${esc(c)}">${R.map(x => `<option>${esc(x)}</option>`).join("")}</optgroup>` : ""; }).join("")}</select>${body}`;
};
const bind = box => {
  const redo = sel => { save(st); draw(box); const f = box.querySelector(sel); f && f.focus({ preventScroll: true }); };
  box.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "pk-d" && CL[t.value]) { st.L.push({ d: t.value, m: monthFor(t.value) }); redo("#pk-d"); }
    else if (t.dataset.m) { st.L[+t.dataset.m].m = +t.value; redo(`[data-m="${t.dataset.m}"]`); }
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.x) { st.L.splice(+b.dataset.x, 1); return redo("#pk-d"); }
    if (b.className === "pk-0") { st.on = {}; return redo(".pk-0"); }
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
