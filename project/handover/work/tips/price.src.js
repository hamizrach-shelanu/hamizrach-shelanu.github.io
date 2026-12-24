// price level next to each recommendation (Talia 18.12.2026): green cheap, orange mid, red expensive, from the price line written in it.
// Local prices go to shekels at rough rates; per person when the line says "for two". No price line, no mark.
(() => {
  if (window.__plOn) return; window.__plOn = 1;
  const RATE = [[/ש["״]?ח|₪|שקל/, 1], [/באט|฿|THB/i, 0.105], [/דונג|VND/i, 0.000145], [/קיפ|LAK/i, 0.00017], [/פסו|פזו|PHP/i, 0.064], [/₹|INR/i, 0.043], [/רופי|LKR/i, 0], [/ין|JPY|¥/i, 0.024], [/\$|דולר|USD/i, 3.65], [/ריאל|KHR/i, 0.0009]];
  const RUP = { srilanka: 0.0121, india: 0.043 };
  // ₪ per person: [cheap up to, mid up to]
  const LIM = { "מסעדה": [35, 90], "בית קפה": [25, 60], "שוק": [30, 80], "ספא": [90, 220], "אטרקציה": [40, 150], "סדנה": [80, 250], "כושר": [40, 120], "חוף": [20, 80], "קניות": [60, 200] };
  const W = { cheap: ["pl-g", "זול"], mid: ["pl-o", "בינוני"], high: ["pl-r", "יקר"], free: ["pl-p", "כניסה חופשית"] };
  const level = (p, cat, ctry) => {
    p = String(p || ""); const lim = LIM[cat]; if (!p || !lim) return null;
    if (/^\s*(הכניסה |כניסה )?(חינם|בחינם|ללא תשלום|חופשית)/.test(p)) return "free";
    if (/^\s*(כניסה )?(סמלית|בתרומה|בתשלום קטן)/.test(p)) return "cheap";
    const nums = [];
    for (const m of p.matchAll(/(\d[\d,.]*)(?:\s*[-–]\s*(\d[\d,.]*))?\s*(אלף|K)?\s*([^\d\s,.;()]{0,6}(?:\s?[^\d\s,.;()]{0,6})?)/g)) {
      const a = parseFloat(m[1].replace(/,/g, "")), b = m[2] ? parseFloat(m[2].replace(/,/g, "")) : a; let v = (a + b) / 2; if (m[3]) v *= 1000;
      const aft = p.slice(m.index, m.index + m[0].length + 2), pre = p.slice(Math.max(0, m.index - 2), m.index);
      let r = null; for (const t of [aft, pre]) { for (const [re, x] of RATE) if (re.test(t)) { r = x || RUP[ctry] || 0.0121; break; } if (r != null) break; }
      if (r == null || /^(דק|שע|ק"מ|ק״מ|קומ|מטר|%|ימ|לילו|ס"מ)/.test((m[4] || "").trim())) continue;
      nums.push({ v: v * r, sh: r === 1, two: /לשניים|לזוג|לשני אנשים/.test(p.slice(m.index, m.index + m[0].length + 14)) });
    }
    if (nums.length) { const n = nums.find(x => x.sh) || nums[0]; const v = n.two ? n.v / 2 : n.v; return v <= lim[0] ? "cheap" : v <= lim[1] ? "mid" : "high"; }
    if (/יקר/.test(p)) return "high"; if (/זול|זולים|זולה/.test(p)) return "cheap"; if (/סביר|בינוני|ממוצע/.test(p)) return "mid";
    return null;
  };
  window.__pl = { level, W };
  if (typeof document === "undefined") return "pl";
  if (!document.getElementById("pl-css")) { const s = document.createElement("style"); s.id = "pl-css";
    s.textContent = ".pl{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;border-radius:99px;padding:1px 9px 1px 8px;margin-inline-start:6px;vertical-align:2px;white-space:nowrap}.pl::before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}.pl-g{color:#2f6b3a;background:#e6f2e6}.pl-o{color:#a5560f;background:#fcebd6}.pl-r{color:#a3261b;background:#f9e0dc}.pl-p{color:#a3306b;background:#fbe4ef}";
    document.head.appendChild(s); }
  const ctryOf = el => { const t = el.closest(".gd-country,[data-country]"); const h = (t && (t.dataset.country || "")) || ""; return /סרי|srilanka/i.test(h) ? "srilanka" : /הודו|india/i.test(h) ? "india" : ""; };
  const byId = () => { if (window.__plIdx) return window.__plIdx; const m = {}; for (const [d, L] of Object.entries(window.__RECS || {})) for (const r of L) m[r.id] = r; return (window.__plIdx = m); };
  const paint = () => document.querySelectorAll(".rc-card[data-id]:not([data-pl])").forEach(cd => {
    cd.dataset.pl = "1"; const r = byId()[cd.dataset.id]; if (!r) return;
    const k = level(r.p, r.cat, r.ctry || ctryOf(cd)); if (!k) return;
    const n = cd.querySelector(".rc-n"); if (!n) return;
    const e = document.createElement("span"); e.className = "pl " + W[k][0]; e.textContent = W[k][1]; e.title = "לפי המחיר שכתוב בהמלצה: " + r.p;
    n.appendChild(e);
  });
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(paint, 150); }).observe(document.body, { subtree: true, childList: true });
  paint();
  return "pl";
})();
