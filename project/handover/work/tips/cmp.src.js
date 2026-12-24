// Price comparison links on every lodging card (she approved 2026-12-12): each opens a search for the same place,
// so the price shown is live, for the dates the traveller enters there. Google's hotel search also lists the
// hotel own site when it has one. Cards whose name is only a Hebrew description (an Airbnb flat) have nothing to search, so they keep their own link.
const EN = { "בנגקוק": "Bangkok", "קו פנגן": "Koh Phangan", "קו טאו": "Koh Tao", "צ׳יאנג מאי": "Chiang Mai", "פאי": "Pai", "אל נידו": "El Nido", "קורון": "Coron", "בורקאי": "Boracay", "שירגאו": "General Luna, Siargao", "ויינטיאן": "Vientiane", "ואנג ויינג": "Vang Vieng", "לואנג פרבאנג": "Luang Prabang", "נונג קיאו": "Nong Khiaw", "סיאם ריפ": "Siem Reap", "פנום פן": "Phnom Penh", "קמפוט": "Cambodia", "קנדי": "Kandy", "אלה": "Ella", "מיריסה": "Sri Lanka", "קולומבו": "Colombo", "האנוי": "Hanoi", "הא ג׳יאנג": "Ha Giang", "סאפה": "Sapa", "מאי צ׳או": "Mai Chau", "נין בין": "Ninh Binh", "הואה": "Hue", "הוי אן": "Hoi An", "הו צ׳י מין": "Ho Chi Minh City", "קאן תו": "Can Tho", "פו קווק": "Phu Quoc", "דאלאת": "Da Lat, Vietnam", "לואנג נאמתה": "Luang Namtha, Laos", "הלופ של טאקק": "Thakhek, Laos", "הלופ של פקסה / רמת בולאבן": "Pakse, Laos", "דון דט / 4000 האיים": "Don Det, Laos", "דלהי": "Delhi, India", "רישיקש": "Rishikesh, India", "פושקר": "Pushkar, India", "אודייפור": "Udaipur, India", "ורנאסי": "Varanasi, India", "צפון גואה – ארמבול": "Arambol, India", "דרום גואה – פלולם": "Palolem, India", "גוקרנה": "Gokarna, India", "המפי": "Hampi, India", "ורקלה": "Varkala, India", "מנאלי העתיקה": "Old Manali, India", "קסול ועמק פרווטי": "Kasol, India", "דרמקוט ומקלאוד גאנג׳": "Dharamkot, India", "ביר": "Bir, India", "טוקיו": "Tokyo, Japan", "הקונה": "Hakone, Japan", "פוג׳י – קוואגוצ׳יקו": "Kawaguchiko, Japan", "טקאיאמה": "Takayama, Japan", "קיוטו": "Kyoto, Japan", "נארה": "Nara, Japan", "אוסקה": "Osaka, Japan", "סאפורו": "Sapporo, Japan", "אוקינאווה – נאהה": "Naha, Japan" };
if (!document.getElementById("cmp-css")) { const s = document.createElement("style"); s.id = "cmp-css"; s.textContent = `
.gd-cmp{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 4px;font-size:13px;color:#5a4632}
.gd-cmp>span{font-weight:600;margin-inline-end:2px}
.gd-cmp a{display:inline-block;border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:4px 11px;font-weight:600;text-decoration:none;line-height:1.3}
.gd-cmp a:active{background:#fbe3d6}
.gd-cmp small{flex-basis:100%;font-size:11.5px;color:#8a7760}`; document.head.appendChild(s); }
const nameOf = l => {
  const h = l.querySelector("h4"); if (!h) return "";
  const b = h.querySelector("bdi"); let t = b ? b.textContent : [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(" ");
  t = t.replace(/\(.*?\)/g, " ").split(/[,·]/)[0].replace(/[֐-׿״׳"']+/g, " ").replace(/\s+/g, " ").trim();
  return /[A-Za-z]{3}/.test(t) ? t : "";
};
const apply = () => {
  document.querySelectorAll(".gd-lodge").forEach(l => {
    if (l.querySelector(".gd-cmp")) return;
    const plat = (l.querySelector(".gd-plat")?.textContent || "").trim();
    const n = nameOf(l); if (!n) return;
    const d = l.closest(".gd-dest"), h = d?.querySelector("h3")?.textContent || "";
    const k = Object.keys(EN).find(x => h.includes(x)); const city = k ? EN[k] : "";
    const q = encodeURIComponent((n + " " + city).trim());
    const box = document.createElement("div"); box.className = "gd-cmp";
    box.innerHTML = `<span>השוואת מחירים:</span>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.booking.com/searchresults.html?ss=${q}">Booking</a>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent("Agoda " + n + " " + city)}">Agoda</a>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.trip.com/hotels/list?keyword=${q}">Trip.com</a>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.expedia.com/Hotel-Search?destination=${q}">Expedia</a>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent("Airbnb " + n + " " + city)}">Airbnb</a>`
      + `<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/travel/search?q=${q}">Google</a>`
      + `<small>מכניסים שם את התאריכים ורואים מחיר עדכני. ב־Google מופיעים כמה אתרים זה לצד זה, ולפעמים גם האתר של המקום עצמו.</small>`;
    const at = l.querySelector(".gd-lodge-meta") || l.querySelector(".gd-lodge-top");
    at.after(box);
  });
};
window.__cmpApply = apply; apply();
if (!window.__cmpObs) { let t = 0; window.__cmpObs = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; try { apply(); } catch (e) {} }, 200); }); window.__cmpObs.observe(document.body, { childList: true, subtree: true }); }
/* ta-x */ (() => {
  const CATS = new Set(["אטרקציה", "סיור", "סדנה"]);
  const idx = () => { if (window.__taIdx) return window.__taIdx; const m = {}; for (const L of Object.values(window.__RECS || {})) for (const r of L) m[r.id] = r; return (window.__taIdx = m); };
  const qOf = r => { try { const u = new URL(r.u || ""); const q = u.searchParams.get("query"); if (q) return q; } catch (e) {} return r.n || ""; };
  const paint = () => document.querySelectorAll(".rc-card[data-id]:not([data-ta])").forEach(cd => {
    cd.dataset.ta = "1"; const r = idx()[cd.dataset.id]; if (!r || !CATS.has(r.cat)) return;
    const L = cd.querySelector(".rc-links"); if (!L) return;
    const a = document.createElement("a"); a.className = "ta-x"; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.href = "https://www.tripadvisor.com/Search?q=" + encodeURIComponent(qOf(r)); a.textContent = "סיורים וכרטיסים";
    a.title = "סיורים, כרטיסים והזמנה מראש ב־Tripadvisor";
    const m = L.querySelector("a"); m ? m.after(a) : L.prepend(a);
  });
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(paint, 200); }).observe(document.body, { subtree: true, childList: true });
  paint();
})();
return "cmp ok";
