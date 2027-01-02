// מידע מעשי: מעברי גבול, ימים בכל מדינה, סים, ביטוח (2.1.2027)
(() => {
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const lk = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(t)}</a>`;
  const st = document.createElement("style"); st.id = "if-css";
  st.textContent = `.if-h{display:block;font-size:16.5px;color:#7a2a10;margin:16px 0 6px;font-weight:700}
.if-t{width:100%;border-collapse:collapse;font-size:14.5px;line-height:1.4;background:#fff;border:1px solid #ecd9c2;border-radius:12px;overflow:hidden;border-spacing:0}
.if-t th,.if-t td{padding:8px 9px;text-align:start;vertical-align:top;border-top:1px solid #f3e6d6}.if-t thead th{background:#f8e7d4;color:#7a2a10;font-size:13.5px;border:0}.if-t tbody th{font-weight:700;color:#3b2716}
.if-t td small{display:block;color:#6b625a;font-size:12.5px}
.if-u{margin:8px 0;padding-inline-start:20px;display:grid;gap:6px;font-size:15px;line-height:1.5}
.bz-sh{margin:0 0 8px;font-size:15px;line-height:1.5}.bz-sh>b{color:#a5431a}.bz-sh ul,.if-u{list-style:disc outside!important}.bz-sh li,.if-u li{list-style:disc outside;display:list-item}.bz-sh ul{margin:3px 0 0;padding-inline-start:20px;display:grid;gap:3px}
.sw-box p{margin:8px 0;font-size:15.5px;line-height:1.55}.sw-box>b{color:#7a2a10;font-size:16.5px}.sw-box a{color:#a5431a;font-weight:700;display:inline-block;min-height:32px}.sw-box small{color:#6b625a;font-size:12.5px}
.gd-mob{display:block;margin-top:5px;font-size:13px;color:#5a4632}
.tp-ch{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px}.tp-ch button{font:600 13px/1.2 inherit;font-family:inherit;min-height:36px;padding:5px 12px;border-radius:999px;border:1px solid #e3c9a6;background:#fff;color:#7a2a10;cursor:pointer}.tp-ch button[aria-pressed=true]{background:#7a2a10;border-color:#7a2a10;color:#fff}
.tp-m{display:flex;flex-direction:column;gap:6px}.tp-g{display:inline-block;border:1px solid #c98a5a;color:#7a2a10;border-radius:99px;font-size:11px;padding:0 8px;margin-inline-start:6px;vertical-align:middle}`;
  document.head.appendChild(st);
  const VIS = () => (window.__U2DATA || {}).visa || {};
  const ORD = ["תאילנד", "לאוס", "וייטנאם", "קמבודיה", "הפיליפינים", "סרי לנקה", "הודו", "יפן"];
  const DAY = {
    "תאילנד": ["30", "בלי ויזה. טופס TDAC בחינם", "עד 30 יום נוספים, 1,900 באט"],
    "לאוס": ["30", "ויזה בהגעה או אלקטרונית", "אפשר, במשרד ההגירה"],
    "וייטנאם": ["עד 90", "ויזה אלקטרונית מראש, לפי התאריכים שבה", ""],
    "קמבודיה": ["30", "ויזה בהגעה או אלקטרונית", ""],
    "הפיליפינים": ["59", "בלי ויזה. טופס eTravel בחינם", ""],
    "סרי לנקה": ["30", "אישור ETA מראש, בחינם", "אפשר, בתשלום"],
    "הודו": ["30 או עד 90 ברצף", "ויזה אלקטרונית: לחודש או לשנה", "אי אפשר"],
    "יפן": ["90", "בלי ויזה", "אי אפשר"] };
  const days = () => `<b class="if-h">כמה ימים אפשר להיות בכל מדינה</b><table class="if-t"><thead><tr><th>מדינה</th><th>ימים</th><th>מה צריך</th></tr></thead><tbody>${ORD.map(c => `<tr><th scope="row">${c}</th><td>${DAY[c][0]}</td><td>${DAY[c][1]}${DAY[c][2] ? `<small>הארכה: ${DAY[c][2]}</small>` : ""}</td></tr>`).join("")}</tbody></table><p class="gd-src">לדרכון ישראלי ולתיירות. הכללים משתנים, אז בודקים שוב באתר הרשמי לפני שטסים.</p>`;
  const bord = () => `<div class="gd-tag">גבולות ביבשה</div><h2 class="gd-h2">מה להראות בכל מעבר, ועם מי לעבור</h2><p class="gd-p">בכל מעבר: המסמכים להכין, כמה זמן, כמה עולה ואיזו חברה מומלצת.</p><div class="bz-bl">${((window.__U2DATA || {}).borders || []).map(b => `<details><summary>${esc(b.t)}${b.shut ? ' <span class="bz-x">סגור</span>' : ""}</summary><div>${window.__BZB(b)}</div></details>`).join("")}</div><p class="gd-src">מקורות: ${lk("https://laoevisa.gov.la/faq", "ויזה אלקטרונית ללאוס")} · ${lk("https://immigration.gov.la/en/checkpoint", "מעברי הגבול של לאוס")} · ${lk("https://mizrahnik.co.il/guide/laos-flight-border/", "המזרחניק")}. מעברים נסגרים ונפתחים, אז בודקים שוב לפני שיוצאים.</p>`;
  const sim = () => { const T = (window.__TIPS || {}).c || {}; return `<div class="gd-tag">אינטרנט</div><h2 class="gd-h2">סים לכל מדינה</h2><p class="gd-p">איזו חברה לקחת, כמה זה עולה ואיפה קונים. בכל מדינה צריך את הדרכון בקנייה.</p><div class="bz-bl">${ORD.filter(c => T[c] && T[c].sim).map(c => { const s = T[c].sim; return `<details><summary>${c}</summary><div><p>${esc(s.best)}</p>${s.plans && s.plans.length ? `<ul class="if-u">${s.plans.map(x => `<li><b>${esc(x.i)}</b>: <bdi>${esc(x.p)}</bdi></li>`).join("")}</ul>` : ""}${s.esim ? `<p class="bz-l"><b>eSIM:</b> ${esc(s.esim)}</p>` : ""}</div></details>`; }).join("")}</div>`; };
  const INS = [["הפניקס", "66.5", "199", "15", "בלי הגבלה", "180 יום"], ["כלל", "69", "207", "13.8", "בלי הגבלה", "365 יום"], ["הראל", "69", "207", "15", "5 מיליון $", "365 יום"], ["מגדל", "72.6", "218", "18", "5 מיליון $", "180 יום"], ["פספורטכארד", "90", "270", "15", "5 מיליון $", "180 יום"]];
  const ins = () => `<b class="if-h">השוואת ביטוחי נסיעות לאסיה</b><p class="gd-p">מחירים בדולרים לאדם בן 22, לפוליסת בסיס שכוללת איתור וחילוץ. כבודה וביטול נסיעה בתוספת תשלום.</p><table class="if-t"><thead><tr><th>חברה</th><th>30 יום</th><th>90 יום</th><th>כיסוי רפואי</th></tr></thead><tbody>${INS.map(r => `<tr><th scope="row">${r[0]}</th><td>$${r[1]}<small>ספורט אתגרי: +$${r[3]}</small></td><td>$${r[2]}</td><td>${r[4]}<small>עד ${r[5]}</small></td></tr>`).join("")}<tr><th scope="row">SafetyWing Essential</th><td>$62.72<small>ל־28 יום, גילאי 10–39</small></td><td>משלמים כל 4 שבועות</td><td>250,000 $<small>עד 364 יום</small></td></tr></tbody></table>
<b class="if-h">אז מה הכי משתלם?</b><ul class="if-u"><li><b>עד חצי שנה:</b> הפניקס היא הזולה מבין החמש הישראליות שבטבלה, וגם הכיסוי הרפואי שלה בלי הגבלה.</li><li><b>יותר מחצי שנה:</b> כלל והראל מבטחות עד שנה, באותו מחיר. בכלל הכיסוי הרפואי בלי הגבלה.</li><li><b>טרקים:</b> בהפניקס, במגדל ובפספורטכארד טרק דורש תוספת ספורט אתגרי. בהראל ובכלל הליכה רגילה לא ברשימה, אבל טיפוס עם חבלים כן.</li><li><b>בלי השתתפות עצמית:</b> פספורטכארד ו־SafetyWing. בפספורטכארד משלמים לרופא בכרטיס של החברה.</li><li><b>SafetyWing:</b> משלמים כל 4 שבועות, אבל תקרת הכיסוי הרפואי נמוכה בהרבה מאשר בחברות הישראליות.</li><li><b>חיילים משוחררים:</b> בקופות החולים יש עד 90 ימי ביטוח בחינם, פעם אחת ולנסיעה אחת.</li></ul>
<b class="if-h">קטנוע: בלי רישיון מתאים אין כיסוי</b><p class="gd-p">בכל חמש החברות הישראליות רכיבה בלי רישיון שמתאים לסוג הקטנוע לא מכוסה. בהראל נדרש רישיון ישראלי לאופנוע. נזק שעשיתם לאדם אחר לא מכוסה באף אחת מהן. גם ב־SafetyWing צריך רישיון מתאים וקסדה.</p>
<p class="gd-src">מקורות: ${lk("https://www.supermarker.themarker.com/BituachNesiot/TravelInsuranceBackpackers.aspx", "TheMarker, מחירים ונוסחי הפוליסות")} · ${lk("https://travel1.co.il/price", "Travel1, תקרות הכיסוי")} · ${lk("https://safetywing.com/nomad-insurance/", "SafetyWing")}. המחירים מדצמבר 2026 ומשתנים לפי גיל, יעד ותוספות. מה שקובע הוא הפוליסה עצמה.</p>`;
  const SW = `<div class="sw-box" style="border:1px solid #f0cfa8;border-radius:14px;padding:14px 16px;background:#fffaf2;margin:18px 0">
  <b>ביטוח לנסיעה</b>
  <p>אנחנו נוסעים עם SafetyWing Essential: טיפול רפואי חירום עד 250,000$ לתקופה, בלי השתתפות עצמית, וביטול עם החזר מלא לפני תחילת הכיסוי.</p>
  <p>שתי מגבלות שחשוב להכיר לפני שקונים: רכיבה על קטנוע מעל 50 סמ״ק דורשת את תוספת הספורט האתגרי, ותרופות קבועות או טיפול נפשי אינם מכוסים.</p>
  <p><a href="https://safetywing.com/nomad-insurance?referenceID=26672564&utm_source=26672564&utm_medium=Ambassador" target="_blank" rel="noopener sponsored">לבדיקת מחיר ותנאים ←</a></p>
  <small>קישור שותפים: אם קונים דרכו, האתר מקבל עמלה קטנה, בלי תוספת מחיר.</small>
</div>`;
  // נקרא מתוך הכרטיס "לפני הנסיעה" בכל עדכון, ומוסיף רק מה שחסר
  window.__ifPut = ft => {
    const mk = (id, h, after) => { let e = document.getElementById(id); if (!e) { e = document.createElement("section"); e.id = id; e.className = "gd-sec bt-t bt-x"; e.innerHTML = h(); after.after(e); } return e; };
    const b = mk("bt-bord", bord, ft); mk("bt-sim", sim, b);
    if (!ft.querySelector(".if-days")) { const d = document.createElement("div"); d.className = "if-days"; d.innerHTML = days(); const v = ft.querySelector(".ft-visa"); v ? v.after(d) : ft.appendChild(d); }
    const h = document.querySelector(".gd-wrap>section[data-pf=health]");
    if (h && !h.querySelector(".sw-box")) { const d = document.createElement("div"); d.className = "if-ins"; d.innerHTML = ins() + SW; h.appendChild(d); }
  };
  // דרכים לעבור: הכי זול, הכי מהיר, הכי נוח
  window.__tpCh = L => L.length < 2 || !L.some(o => o.k) ? "" : `<div class="tp-ch" role="group" aria-label="סידור לפי">${[["c", "הכי זול", L.some(o => o.k && o.k[0] != null)], ["t", "הכי מהיר", L.some(o => o.k && o.k[1] != null)], ["b", "הכי נוח", L.some(o => o.best)]].filter(x => x[2]).map(x => `<button type="button" data-tps="${x[0]}" aria-pressed="false">${x[1]}</button>`).join("")}</div>`;
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button[data-tps]"); if (!b) return;
    const on = b.getAttribute("aria-pressed") !== "true", m = b.closest(".tp-list").querySelector(".tp-m");
    b.parentElement.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(on && x === b)));
    const v = x => { if (!on) return +x.dataset.i; const q = x.dataset[b.dataset.tps]; return q === "" || q == null ? 1e9 : +q; };
    [...m.children].sort((p, q) => v(p) - v(q) || p.dataset.i - q.dataset.i).forEach(x => m.appendChild(x));
  });
})();
