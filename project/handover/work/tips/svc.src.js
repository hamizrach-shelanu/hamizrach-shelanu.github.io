// "שירותים לידי" (Talia 18.12.2026): after a tap and the browser's location permission, the 3 nearest useful places
// (7-Eleven, ATM with its fee, laundry, pharmacy...). Places: OpenStreetMap via the public Overpass API, called from the visitor's browser.
// The location goes only to Overpass, nothing is kept by us. ATM fees: researched 18.12.2026, see SRC below.
(() => {
  if (window.__svcOn) return; window.__svcOn = 1;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const km = (a, b, c, d) => { const p = Math.PI / 180, x = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  const how = k => { const r = k * 1.3, w = Math.round(r / 4.8 * 60); if (w <= 2) return "ממש ליד, כ־2 דק׳ ברגל"; if (w <= 25) return `כ־${w} דק׳ ברגל`; const s = Math.round(r / 25 * 60 + 3); return s <= 90 ? `כ־${s} דק׳ בקטנוע או מונית` : `כ־${Math.round(k)} ק״מ`; };
  const dist = k => k < 1 ? `${Math.round(k * 1000 / 10) * 10} מ׳` : `${k.toFixed(1)} ק״מ`;
  // line icons in the site's own style (same stroke look as near.js; Talia 18.12.2026: no emoji next to the places)
  const IC = {
    seven: '<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6"/><path d="M3 10c0 1.4 1.3 2.4 3 2.4S9 11.4 9 10c0 1.4 1.3 2.4 3 2.4s3-1 3-2.4c0 1.4 1.3 2.4 3 2.4s3-1 3-2.4"/><path d="M10 20v-4.5h4V20"/>',
    atm: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M3 9h18M7 13.5h4M12 17v3M9 20h6"/>',
    laundry: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16"/><circle cx="12" cy="14" r="4"/><path d="M7 5.3h.01M10 5.3h.01"/>',
    pharmacy: '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
    doctor: '<path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>',
    market: '<path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H6.4"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    exchange: '<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>',
    scooter: '<circle cx="6" cy="17" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M8.6 17h6.8l2.6-7.5h-3.5M15 5h2.5l1.2 4.5"/><path d="M6 14.4V11h5.5l2 6"/>',
    fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3.5 21h13M7.5 7h5v4h-5z"/><path d="M15 9h1.5a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9.5l-3-3"/>',
    sim: '<path d="M7 3h7l4 4v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><rect x="8.5" y="11" width="7" height="6" rx="1"/><path d="M12 11v6M8.5 14h7"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.8.6 1.1 1.4 1.1 2.2h5c0-.8.3-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    park: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><path d="M10.5 13.5V7h2.2a2 2 0 0 1 0 4h-2.2"/>'
  };
  const ic = (k, c = "sv-ic") => `<span class="${c}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[k] || IC.pin}</svg></span>`;
  const SEVEN = '["brand"~"7-Eleven|7-11|セブン",i]', SEVEN2 = '["name"~"7-Eleven|7-11|7 Eleven|เซเว่น|セブン",i]';
  const CATS = [
    { k: "seven", t: "7-Eleven", q: [`nwr${SEVEN}`, `nwr${SEVEN2}`], g: "7-Eleven", n: ["7-Eleven"] },
    { k: "atm", t: "כספומט", q: ['nwr["amenity"="atm"]', 'nwr["amenity"="bank"]["atm"="yes"]'], g: "ATM", n: ["atm"] },
    { k: "laundry", t: "מכבסה", q: ['nwr["shop"~"^(laundry|dry_cleaning)$"]'], g: "laundry", n: ["laundry"] },
    { k: "pharmacy", t: "בית מרקחת", q: ['nwr["amenity"="pharmacy"]', 'nwr["healthcare"="pharmacy"]'], g: "pharmacy", n: ["pharmacy"] },
    { k: "doctor", t: "רופא או בית חולים", q: ['nwr["amenity"~"^(hospital|clinic|doctors)$"]'], g: "clinic", n: ["clinic", "hospital"] },
    { k: "market", t: "מינימרקט וסופר", q: ['nwr["shop"~"^(convenience|supermarket)$"]'], g: "supermarket", n: ["supermarket", "convenience"] },
    { k: "fuel", t: "תחנת דלק", q: ['nwr["amenity"="fuel"]'], g: "gas station", n: ["fuel"] },
    { k: "scooter", t: "השכרת קטנוע", q: ['nwr["amenity"="motorcycle_rental"]', 'nwr["shop"="rental"]["rental"~"motorcycle|scooter"]', 'nwr["shop"="motorcycle_rental"]'], g: "scooter rental", n: ["motorcycle rental"] },
    { k: "exchange", t: "החלפת כסף", q: ['nwr["amenity"="bureau_de_change"]'], g: "currency exchange", n: ["bureau de change"] },
    { k: "sim", t: "סים וטלפונים", q: ['nwr["shop"~"^(mobile_phone|telecommunication)$"]'], g: "SIM card shop", n: ["mobile phone shop"] }
  ];
  // ATM operator fee for a card from abroad, per withdrawal. Only figures we could tie to a source; "≈" = traveller reports, not the bank's own page.
  // India: no reliable per-bank figure, so none is shown.
  const FEES = {
    TH: [[/kasikorn|kbank|k-bank|กสิกร/i, "≈220–250 באט", 220], [/krung ?thai|ktb|กรุงไทย/i, "≈220–250 באט", 220], [/aeon|อิออน/i, "≈150 באט", 150],
      [/bangkok bank|กรุงเทพ|siam commercial|\bscb\b|ไทยพาณิชย์|krungsri|ayudhya|กรุงศรี|\bttb\b|tmb|thanachart|ธนชาต|government savings|\bgsb\b|ออมสิน/i, "≈220 באט"]],
    VN: [[/vpbank|vp bank|thịnh vượng/i, "≈0, לפי מטיילים", 0], [/vietcombank|\bvcb\b/i, "≈50,000 דונג", 50000], [/tpbank|tiên phong|tienphong/i, "≈3.3% מהסכום", 150000]],
    LA: [[/bcel|ການຄ້າຕ່າງປະເທດ/i, "20,000–30,000 קיפ", 30000], [/\bldb\b|lao development|ພັດທະນາລາວ/i, "≈20,000–30,000 קיפ", 30000]],
    KH: [[/cambodian commercial|\bccb\b/i, "5$", 5], [/canadia|កាណាឌីយ៉ា/i, "≈5$", 5], [/acleda|អេស៊ីលីដា/i, "≈5$", 5], [/\baba\b|advanced bank of asia/i, "יקר יותר מהשאר", 9]],
    PH: [[/\bbdo\b|banco de oro/i, "250 פסו", 250], [/hsbc/i, "≈0, מעט מכשירים", 0]],
    LK: [[/bank of ceylon|\bboc\b|ලංකා බැංකුව|இலங்கை வங்கி/i, "≈500 רופי", 500]],
    JP: [[/japan post|ゆうちょ|郵便局/i, "עד 220 ין", 220], [/seven bank|セブン銀行|7-eleven|7-11|セブン/i, "≈110–220 ין", 220]]
  };
  const NUM = { "220 באט": 220, "≈220 באט": 220, "250 פסו": 250, "500 רופי": 500 };
  const feeOf = (cc, t) => { const s = [t.name, t["name:en"], t.brand, t.operator, t["brand:en"]].filter(Boolean).join(" | "); if (!s) return null;
    for (const [re, txt, n] of FEES[cc] || []) if (re.test(s)) return { txt, n: n ?? NUM[txt] ?? null }; return null; };
  const SRC = "מקורות: דפי העמלות של BDO, BCEL ו־Japan Post, ומדריכי מטיילים מ־2025–2026. סימן ≈ אומר שזה לפי מטיילים ולא לפי הבנק. העמלות משתנות, והמכשיר מציג את הסכום לפני המשיכה.";
  if (!document.getElementById("sv-css")) {
    const s = document.createElement("style"); s.id = "sv-css";
    s.textContent = `.sv-ov{position:fixed;inset:0;z-index:10000;background:#3b271655;display:flex;align-items:flex-end;justify-content:center}
.sv-sh{background:#fffaf3;width:100%;max-width:560px;max-height:88vh;overflow-y:auto;overflow-x:hidden;border-radius:20px 20px 0 0;padding:16px 16px 22px;box-shadow:0 -8px 30px #0003;color:#3b2716;direction:rtl;box-sizing:border-box}
.sv-hd{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.sv-hd b{font-size:18px;color:#7a2a10}
.sv-x{border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer}
.sv-p{font-size:13px;color:#7b6852;margin:4px 0 10px;line-height:1.5}
.sv-cats{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.sv-cats button{border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:6px 12px;font:inherit;font-size:14px;cursor:pointer}
.sv-cats button.on{background:#7a2a10;color:#fff;border-color:#7a2a10}
.sv-go{display:block;width:100%;border:0;background:#7a2a10;color:#fff;border-radius:14px;padding:12px;font:inherit;font-size:16px;cursor:pointer;margin:4px 0 8px}
.sv-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}.sv-it{border:1px solid #ecd9bf;border-radius:14px;background:#fff;padding:10px 12px;display:grid;gap:3px}
.sv-it.best{border-color:#2f6b3a;box-shadow:0 0 0 1px #2f6b3a inset}.sv-n{font-weight:700;font-size:15px;overflow-wrap:anywhere}.sv-d{font-size:13px;color:#2f6b3a;font-weight:600}
.sv-h{font-size:12px;color:#7b6852;overflow-wrap:anywhere}.sv-fee{font-size:13px;color:#5a4632}.sv-fee b{color:#2f6b3a}.sv-tag{display:inline-block;background:#e6f2e6;color:#2f6b3a;border-radius:99px;padding:1px 8px;font-size:12px;font-weight:700;margin-inline-start:6px}
.sv-nav{justify-self:start;margin-top:4px;border:1px solid #d9b48a;border-radius:99px;padding:5px 12px;color:#7a2a10;text-decoration:none;font-size:14px;background:#fff}
.sv-more,.sv-gm{display:inline-block;margin:10px 0 0;border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer;text-decoration:none}
.sv-ic{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#fbefe4;color:#a5431a;flex:none}
.sv-ic svg,.sv-ci svg,.sv-ii svg{overflow:visible}.sv-ic svg{width:20px;height:20px}.sv-ic svg *,.sv-ci svg *,.sv-ii svg *{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.sv-ci,.sv-ii{display:inline-flex;vertical-align:-3px;margin-inline-end:5px}.sv-ci svg,.sv-ii svg{width:17px;height:17px}
.sv-it{grid-template-columns:auto minmax(0,1fr);column-gap:10px}.sv-it>.sv-row{grid-row:1/span 5;align-self:start}.sv-it>*:not(.sv-row){grid-column:2}
.sv-h{display:flex;align-items:center}.sv-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:#f3e6d6;border-radius:14px;margin:4px 0 10px}.sv-seg button{border:0;background:transparent;border-radius:11px;padding:9px 6px;font:inherit;font-size:15px;font-weight:600;color:#7a2a10;cursor:pointer}.sv-seg button[aria-pressed=true]{background:#fff;box-shadow:0 1px 4px #0002}.sv-mrecs .sv-cats,.sv-mrecs .sv-park{display:none}.sv-cat{font-size:12px;color:#7b6852;font-weight:400}.sv-h.sv-on{color:#2f6b3a;font-weight:600}.sv-h.sv-off{color:#a3302b;font-weight:600}.sv-h.sv-unk{color:#9a8a76}
.sv-park{display:flex;gap:10px;align-items:flex-start;margin:14px 0 0;padding:12px;border:1px dashed #d9b48a;border-radius:14px;background:#fff6e8}.sv-park>div{display:grid;gap:3px;min-width:0}.sv-park small{font-size:13px;color:#7b6852}
.sv-pb{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.sv-pb .sv-nav{margin:0;font:inherit;font-size:14px;cursor:pointer}.sv-msg{font-size:14px;color:#5a4632;margin:8px 0}.sv-note{font-size:12px;color:#7b6852;margin:12px 0 0;line-height:1.5}.sv-note a{color:#7b6852}`;
    document.head.appendChild(s);
  }
  let here = null, ov = null, cat = "seven", shown = 3, cache = {}, cc = "";
  // several public Overpass servers, asked at the same time; the first good answer wins (18.12.2026: one server alone timed out on the phone)
  const EPS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  // country from the nearest reference town (no heavy "is_in" query on the server); only used for the ATM fee table
  const REF = { TH: [[13.75, 100.5], [18.79, 98.98], [7.88, 98.39], [9.5, 100.0], [10.1, 99.83], [17.4, 102.8], [19.36, 98.44], [15.24, 104.85]], LA: [[17.97, 102.6], [19.89, 102.13], [18.92, 102.45], [20.7, 102.67], [15.12, 105.8], [17.4, 104.8], [20.95, 101.4], [14.0, 105.92]],
    VN: [[21.03, 105.85], [20.25, 105.97], [20.66, 105.06], [22.34, 103.84], [22.82, 104.98], [16.46, 107.59], [15.88, 108.33], [10.78, 106.7], [10.03, 105.78], [10.2, 103.96]], KH: [[11.56, 104.92], [13.36, 103.86], [10.6, 104.18], [10.7, 103.25]],
    PH: [[14.6, 121.0], [11.2, 119.4], [12.0, 120.2], [11.97, 121.92], [10.3, 123.9]], LK: [[6.93, 79.85], [7.29, 80.63], [6.87, 81.05], [5.95, 80.45], [6.03, 80.22]],
    IN: [[28.6, 77.2], [30.1, 78.3], [26.49, 74.55], [24.58, 73.68], [25.3, 83.0], [15.6, 73.74], [15.01, 74.02], [14.55, 74.32], [15.33, 76.46], [8.73, 76.71], [32.24, 77.19], [32.0, 77.31], [32.25, 76.32], [32.05, 76.71]],
    JP: [[35.68, 139.7], [35.23, 139.1], [35.5, 138.76], [36.14, 137.25], [35.0, 135.77], [34.68, 135.82], [34.69, 135.5], [43.06, 141.35], [26.2, 127.68]] };
  const ccOf = (la, lo) => { let best = "", bd = 1e9; for (const k in REF) for (const [a, b] of REF[k]) { const d = km(la, lo, a, b); if (d < bd) { bd = d; best = k; } } return bd < 600 ? best : ""; };
  const query = (c, r) => `[out:json][timeout:12];(${c.q.map(f => `${f}(around:${r},${here.la},${here.lo});`).join("")});out center tags 60;`;
  const one = (u, q, ctl) => fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ctl.signal })
    .then(r => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))).then(j => j && Array.isArray(j.elements) ? j : Promise.reject(new Error("bad")));
  const fetchOP = (q, ms = 16000) => { const ctls = EPS.map(() => new AbortController()), tm = setTimeout(() => ctls.forEach(c => c.abort()), ms);
    return Promise.any(EPS.map((u, i) => one(u, q, ctls[i]))).then(j => { clearTimeout(tm); ctls.forEach(c => c.abort()); return j; }, e => { clearTimeout(tm); throw e; }); };
  // 18.12.2026: the Overpass servers often time out or answer with errors, so the OpenStreetMap search (Nominatim) is asked at the same time.
  // It is free, answers within a second, and its usage rules allow a search a person starts (one request a second, so the words are asked one after another).
  const pause = ms => new Promise(r => setTimeout(r, ms));
  let nLast = 0;
  const nomi = async (c, d) => { const out = [];
    for (const w of c.n || []) { const wait = nLast + 1100 - Date.now(); if (wait > 0) await pause(wait); nLast = Date.now();
      const u = "https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=40&extratags=1&namedetails=1&q=" + encodeURIComponent(w) + "&viewbox=" + [here.lo - d, here.la + d, here.lo + d, here.la - d].map(x => x.toFixed(5)).join(",");
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 12000);
      try { const r = await fetch(u, { signal: ctl.signal }); if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); if (!Array.isArray(j)) throw new Error("bad");
        j.forEach(x => { if (c.k === "atm" && x.type === "arts_centre") return; out.push({ type: "node", lat: +x.lat, lon: +x.lon, tags: Object.assign({}, x.extratags || {}, x.namedetails || {}, x.name ? { name: x.name } : {}) }); }); }
      finally { clearTimeout(tm); } }
    return { elements: out }; };
  // the first good answer of the two; an empty answer from one waits for the other
  const both = (c, r) => new Promise((ok, no) => { let left = 2, empty = null, err = null;
    const done = j => { if (j.elements.length) return ok(j); empty = empty || j; if (!--left) ok(empty); };
    const bad = e => { err = e; if (!--left) empty ? ok(empty) : no(err); };
    fetchOP(query(c, r), 20000).then(done, bad); nomi(c, r / 111000).then(done, bad); });
  const load = async c => {
    const key = c.k + "|" + here.la.toFixed(3) + "," + here.lo.toFixed(3); if (cache[key]) return cache[key];
    let items = [];
    cc = ccOf(here.la, here.lo) || cc;
    for (const r of [2000, 6000]) {
      let j; try { j = await both(c, r); } catch (e) { j = await both(c, r); }
      const seen = new Set();
      items = (j.elements || []).filter(e => e.type !== "area").map(e => { const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; return la == null ? null : { la, lo, t: e.tags || {}, k: km(here.la, here.lo, la, lo) }; })
        .filter(Boolean).filter(x => x.k <= r / 1000 * 1.45).filter(x => { const s = x.la.toFixed(4) + x.lo.toFixed(4); if (seen.has(s)) return false; seen.add(s); return true; }).sort((a, b) => a.k - b.k);
      if (items.length >= 3) break;
    }
    return (cache[key] = items);
  };
  // "פתוח עכשיו / סגור" from OSM opening_hours (common formats only; anything else shows the hours as written)
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const ohNow = (oh, d = new Date()) => {
    if (!oh) return null; oh = String(oh).trim(); if (/^24\/7$/.test(oh)) return { open: true, txt: "פתוח 24 שעות" };
    const day = d.getDay(), mins = d.getHours() * 60 + d.getMinutes(); let state = null, until = "", allDays = true;
    const dayIn = (spec, dd) => spec.split(",").some(p => { const m = p.trim().match(/^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?$/); if (!m) throw 0; const a = DAYS.indexOf(m[1]), b = m[2] ? DAYS.indexOf(m[2]) : a; return a <= b ? dd >= a && dd <= b : dd >= a || dd <= b; });
    const tm = t => { const m = t.match(/^(\d{1,2}):(\d{2})$/); if (!m) throw 0; return +m[1] * 60 + +m[2]; };
    try {
      for (let rule of oh.split(";")) { rule = rule.trim(); if (!rule || /^PH\b/.test(rule)) continue;
        let m = rule.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?,?)+)\s+(.+)$/), days = null, times = rule;
        if (m) { days = m[1]; times = m[2]; } else allDays = false;
        const todayHit = !days || dayIn(days, day), yHit = !days || dayIn(days, (day + 6) % 7);
        if (/^off$|^closed$/i.test(times)) { if (todayHit) { state = false; until = ""; } continue; }
        if (times === "24/7" || times === "00:00-24:00") { if (todayHit) { state = true; until = ""; } continue; }
        let hit = false, u = "";
        for (const r of times.split(",")) { const [a0, b0] = r.trim().split("-"); const a = tm(a0), b = tm(b0 === "24:00" ? "24:00" : b0);
          if (b > a) { if (todayHit && mins >= a && mins < b) { hit = true; u = b0; } }
          else { if ((todayHit && mins >= a) || (yHit && mins < b)) { hit = true; u = b0; } } }
        if (todayHit || (yHit && hit)) { state = hit; until = u; }
      }
    } catch (e) { return null; }
    if (state == null) { if (!allDays) return null; state = false; }
    return state ? { open: true, txt: until && until !== "24:00" ? `פתוח עכשיו · עד ${until}` : "פתוח עכשיו" } : { open: false, txt: "סגור עכשיו" };
  };
  const nm = (x, c) => x.t["name:he"] || x.t.name || x.t["name:en"] || x.t.brand || x.t.operator || c.t;
  const gm = c => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.g + (here ? ` near ${here.la.toFixed(4)},${here.lo.toFixed(4)}` : " near me"))}`;
  const gplace = (x, c) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((x.t.name || x.t["name:en"] || x.t.brand || c.g) + " " + x.la.toFixed(5) + "," + x.lo.toFixed(5))}`;
  const nav = x => `https://www.google.com/maps/dir/?api=1&destination=${x.la.toFixed(6)},${x.lo.toFixed(6)}&travelmode=walking`;
  const $ = s => ov && ov.querySelector(s);
  const body = () => $(".sv-body");
  const paintCats = () => { $(".sv-cats").innerHTML = CATS.map(c => `<button type="button" data-k="${c.k}" class="${c.k === cat ? "on" : ""}" aria-pressed="${c.k === cat}">${ic(c.k, "sv-ci")}<bdi>${c.t}</bdi></button>`).join(""); };
  const render = items => {
    const c = CATS.find(x => x.k === cat);
    const top = items.slice(0, shown);
    let best = null;
    if (cat === "atm") {
      items.forEach(x => { x.fee = feeOf(cc, x.t); });
      const lim = items.length ? Math.max(1.2, items[0].k * 2) : 0;
      const cand = items.filter(x => x.k <= lim && x.fee && x.fee.n != null);
      if (cand.length >= 2 && new Set(cand.map(x => x.fee.n)).size > 1) { best = cand.slice().sort((a, b) => a.fee.n - b.fee.n || a.k - b.k)[0]; if (!top.includes(best)) top.push(best); }
    }
    const li = x => `<li class="sv-it${x === best ? " best" : ""}">${ic(cat, "sv-ic sv-row")}<span class="sv-n"><bdi>${esc(nm(x, c))}</bdi>${x === best ? '<span class="sv-tag">העמלה הכי נמוכה בסביבה</span>' : ""}</span>
<span class="sv-d">${dist(x.k)} · ${how(x.k)}</span>${(() => { const o = ohNow(x.t.opening_hours); return o ? `<span class="sv-h sv-${o.open ? "on" : "off"}">${ic("clock", "sv-ii")}${o.txt}</span>` : x.t.opening_hours ? `<span class="sv-h">${ic("clock", "sv-ii")}<span dir="ltr">${esc(x.t.opening_hours)}</span></span>` : `<span class="sv-h sv-unk">${ic("clock", "sv-ii")}שעות לא ידועות</span>`; })()}
${x.fee ? `<span class="sv-fee">עמלת הכספומט לכרטיס מחו״ל: <b>${esc(x.fee.txt)}</b></span>` : cat === "atm" && cc !== "IN" ? '<span class="sv-fee">עמלה: לא ידועה לנו, תופיע במסך</span>' : ""}
<span class="sv-pb"><a class="sv-nav" href="${nav(x)}" target="_blank" rel="noopener noreferrer">${ic("nav", "sv-ii")}ניווט</a><a class="sv-nav sv-gr" href="${gplace(x, c)}" target="_blank" rel="noopener noreferrer">${ic("search", "sv-ii")}דירוג וביקורות בגוגל</a></span></li>`;
    body().innerHTML = (items.length ? `<p class="sv-msg">${items.length > 1 ? `${Math.min(shown, items.length)} הכי קרובים אליכם${best && !items.slice(0, shown).includes(best) ? ", ועוד אחד עם עמלה נמוכה יותר" : ""}:` : "הכי קרוב אליכם:"}</p><ul class="sv-list">${top.map(li).join("")}</ul>
${items.length > shown ? `<button type="button" class="sv-more">${items.length - shown === 1 ? "עוד אחד קרוב" : `עוד ${Math.min(5, items.length - shown)} קרובים`}</button> ` : ""}` : `<p class="sv-msg">לא מצאנו <bdi>${esc(c.t)}</bdi> עד 6 ק״מ מכם במפה הפתוחה. אפשר לחפש גם בגוגל מפות:</p>`)
      + `<a class="sv-gm" href="${gm(c)}" target="_blank" rel="noopener noreferrer">${ic("search", "sv-ii")}לחפש <bdi>${esc(c.t)}</bdi> בגוגל מפות</a>`
      + (cat === "atm" ? `<p class="sv-note">${ic("bulb", "sv-ii")}העמלה היא של הכספומט בלבד. הבנק או חברת האשראי שלכם בארץ גובים בנוסף. הסכום הקובע מופיע במסך לפני האישור. כשהמכשיר מציע להמיר לשקלים, לבחור חיוב במטבע המקומי, זה כמעט תמיד זול יותר. עמלה קבועה? משיכה אחת גדולה עדיפה על כמה קטנות.<br>${SRC}${cc === "IN" ? "<br>בהודו לא מצאנו מקור אמין לעמלות לפי בנק." : ""}</p>` : "");
    const m = $(".sv-more"); if (m) m.onclick = () => { shown += 5; render(items); };
  };
  const run = async () => {
    const c = CATS.find(x => x.k === cat);
    body().innerHTML = `<p class="sv-msg">מחפשים <bdi>${esc(c.t)}</bdi> לידכם…</p>`;
    try { const items = await load(c); if (ov && cat === c.k) render(items); }
    catch (e) { if (ov && cat === c.k) body().innerHTML = `<p class="sv-msg">המפה הפתוחה לא ענתה כרגע (אולי אין קליטה). אפשר לנסות שוב, או לחפש בגוגל מפות:</p><button type="button" class="sv-more sv-retry">לנסות שוב</button> <a class="sv-gm" href="${gm(c)}" target="_blank" rel="noopener noreferrer">${ic("search", "sv-ii")}לחפש <bdi>${esc(c.t)}</bdi> בגוגל מפות</a>`;
      const r = $(".sv-retry"); if (r) r.onclick = run; }
  };
  const locate = () => {
    if (!navigator.geolocation) { body().innerHTML = '<p class="sv-msg">הדפדפן לא מאפשר מיקום.</p>'; return; }
    body().innerHTML = '<p class="sv-msg">מאתרים את המיקום שלכם…</p>';
    navigator.geolocation.getCurrentPosition(p => { here = { la: p.coords.latitude, lo: p.coords.longitude }; cache = {}; if (ov) { show(); paintPark(); } },
      () => { if (ov) body().innerHTML = '<p class="sv-msg">לא קיבלנו הרשאת מיקום. אפשר לאשר בהגדרות הדפדפן ולנסות שוב.</p><button type="button" class="sv-go sv-loc">' + ic("pin", "sv-ii") + 'לנסות שוב</button>'; const b = $(".sv-loc"); if (b) b.onclick = locate; },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 120000 });
  };
  // the claude.ai preview blocks location and outside requests: there, send to the full site, and to Google Maps
  const live = () => window.__svcLive ?? /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  const paintOff = () => { const c = CATS.find(x => x.k === cat); body().innerHTML = `<p class="sv-msg">בתצוגה הזו הדפדפן לא נותן גישה למיקום. באתר המלא זה עובד:</p><a class="sv-go" style="text-align:center;text-decoration:none" href="https://hamizrach-shelanu.github.io/" target="_blank" rel="noopener noreferrer">לפתוח את האתר המלא</a><a class="sv-gm" href="${gm(c)}" target="_blank" rel="noopener noreferrer">${ic("search", "sv-ii")}או לחפש <bdi>${esc(c.t)}</bdi> בגוגל מפות</a>`; };
  // "איפה החנינו": keep where the scooter was parked, on this device only (Talia 18.12.2026)
  const PK = "gdPark";
  const getPk = () => { try { return JSON.parse(localStorage.getItem(PK) || "null"); } catch (e) { return null; } };
  const hm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const paintPark = () => { const el = $(".sv-park"); if (!el) return; const k = getPk();
    el.innerHTML = `${ic("park", "sv-ic")}<div><b>איפה החנינו את הקטנוע?</b>${k ? `<small>נשמר ב־${hm(k.t)}${here ? (km(here.la, here.lo, k.la, k.lo) < .02 ? ", ממש כאן" : `, ${dist(km(here.la, here.lo, k.la, k.lo))} מכם`) : ""}</small>` : "<small>שומרים את המקום כשמחנים, ומוצאים אותו אחר כך</small>"}
<span class="sv-pb">${k ? `<a class="sv-nav" href="${nav(k)}" target="_blank" rel="noopener noreferrer">${ic("nav", "sv-ii")}ניווט לקטנוע</a><button type="button" class="sv-nav sv-pdel">מחיקה</button>` : ""}<button type="button" class="sv-nav sv-psave">${k ? "לשמור מקום חדש" : "לשמור את המקום שלי עכשיו"}</button></span></div>`;
    el.querySelector(".sv-psave").onclick = () => { const m = el.querySelector("small"); m.textContent = "מאתרים…";
      navigator.geolocation.getCurrentPosition(p => { here = { la: p.coords.latitude, lo: p.coords.longitude }; try { localStorage.setItem(PK, JSON.stringify({ la: here.la, lo: here.lo, t: Date.now() })); } catch (e) {} paintPark(); },
        () => { m.textContent = "לא קיבלנו הרשאת מיקום."; }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }); };
    const d = el.querySelector(".sv-pdel"); if (d) d.onclick = () => { try { localStorage.removeItem(PK); } catch (e) {} paintPark(); }; };
  // "לידי" (Talia 18.12.2026: one tile, like Easy): two tabs, the guide's recommendations near you, and services from the open map
  let md = "recs";
  const paintRecs = () => {
    const X = (window.__near && window.__near.XY) || {}, R = window.__RECS || {}, out = [];
    for (const [d, ls] of Object.entries(R)) for (const x of ls || []) { const p = X[x.id]; if (p) { const k = km(here.la, here.lo, p[0], p[1]); if (k <= 25) out.push({ x, d, k, la: p[0], lo: p[1] }); } }
    out.sort((a, b) => a.k - b.k);
    const top = out.slice(0, shown + 5);
    body().innerHTML = top.length ? `<p class="sv-msg">ההמלצות מהמדריך שהכי קרובות אליכם:</p><ul class="sv-list">${top.map(({ x, k, la, lo }) => `<li class="sv-it">${ic("pin", "sv-ic sv-row")}<span class="sv-n"><bdi>${esc(x.n)}</bdi> <small class="sv-cat">${esc(x.cat || "")}</small></span>
<span class="sv-d">${dist(k)} · ${how(k)}</span><span class="sv-pb"><a class="sv-nav" href="${nav({ la, lo })}" target="_blank" rel="noopener noreferrer">${ic("nav", "sv-ii")}ניווט</a><a class="sv-nav sv-gr" href="${esc(x.u || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.n + " " + la + "," + lo)}`)}" target="_blank" rel="noopener noreferrer">${ic("search", "sv-ii")}דירוג וביקורות בגוגל</a></span></li>`).join("")}</ul>
${out.length > top.length ? `<button type="button" class="sv-more sv-rmore">עוד המלצות קרובות</button> ` : ""}<button type="button" class="sv-more sv-rall">כל ההמלצות של היעד, לפי מרחק</button>`
      : `<p class="sv-msg">אין המלצות מהמדריך עד 25 ק״מ מכם. אפשר לעבור ל"שירותים" למטה, או לראות את ההמלצות של היעד הכי קרוב:</p><button type="button" class="sv-more sv-rall">ליעד הכי קרוב במדריך</button>`;
    const m = $(".sv-rmore"); if (m) m.onclick = () => { shown += 5; paintRecs(); };
    const a = $(".sv-rall"); if (a) a.onclick = () => { close(); window.__near && window.__near.nearMe(); };
  };
  const show = () => { if (!here) return; md === "recs" ? paintRecs() : run(); };
  const paintMode = () => { ov.querySelectorAll(".sv-seg button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === md)));
    ov.classList.toggle("sv-mrecs", md === "recs"); $(".sv-p").textContent = md === "recs" ? "מסעדות, בתי קפה ואטרקציות מהמדריך, לפי המרחק מכם." : "מה צריך? בוחרים, ונראה את 3 המקומות הכי קרובים אליכם."; };
  const close = () => { if (!ov) return; ov.remove(); ov = null; document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  const open = k => {
    if (k && CATS.some(c => c.k === k)) { cat = k; md = "svc"; } else md = k === "svc" ? "svc" : "recs";
    close(); shown = 3;
    ov = document.createElement("div"); ov.className = "sv-ov";
    ov.innerHTML = `<div class="sv-sh" role="dialog" aria-modal="true" aria-label="לידי"><div class="sv-hd"><b>${ic("pin", "sv-ii")}לידי</b><button type="button" class="sv-x">סגירה ✕</button></div>
<div class="sv-seg" role="group" aria-label="מה לראות"><button type="button" data-m="recs">המלצות</button><button type="button" data-m="svc">שירותים</button></div>
<p class="sv-p">מה צריך? בוחרים, ונראה את 3 המקומות הכי קרובים אליכם.</p><div class="sv-cats"></div><div class="sv-body"></div><div class="sv-park"></div>
<p class="sv-note">${ic("lock", "sv-ii")}המיקום נשלח רק לשרת המפה הפתוחה (OpenStreetMap) כדי למצוא מקומות, ולא נשמר אצלנו. מקומות: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">תורמי OpenStreetMap</a>. המפה הפתוחה לא שלמה בכל מקום, ולכן יש גם חיפוש בגוגל מפות.</p></div>`;
    document.body.appendChild(ov); paintCats(); paintMode();
    ov.addEventListener("click", e => { if (e.target === ov || e.target.closest(".sv-x")) return close();
      const sg = e.target.closest(".sv-seg button"); if (sg) { md = sg.dataset.m; shown = 3; paintMode(); !live() ? paintOff() : show(); return; }
      const b = e.target.closest(".sv-cats button"); if (b) { cat = b.dataset.k; shown = 3; paintCats(); !live() ? paintOff() : here ? run() : null; } });
    document.addEventListener("keydown", onKey);
    if (!live()) { $(".sv-park").remove(); return paintOff(); }
    paintPark();
    if (here) show(); else { body().innerHTML = `<button type="button" class="sv-go sv-loc">${ic("pin", "sv-ii")}לאתר את המיקום שלי</button>`; $(".sv-loc").onclick = locate; }
    $(".sv-x").focus();
  };
  // for the assistant ("איזה 7-11 הכי קרוב אליי"): which place the question asks for, and the nearest ones
  const QK = [["seven", /7-?11|7-?eleven|סבן|סבנ אילבן|שבע אחת עשרה|seven/i], ["atm", /כספומט|\bATM\b|למשוך (כסף|מזומן)/i], ["laundry", /מכבס|כביס|laundry/i], ["pharmacy", /בית מרקחת|פארם|תרופ|pharmacy/i],
    ["doctor", /רופא|בית חולים|מרפאה|קליניק|hospital|clinic/i], ["fuel", /דלק|תדלק|בנזין|gas station/i], ["scooter", /(להשכיר|השכרת|לשכור|שוכרים) (קטנוע|אופנוע)|קטנוע להשכרה/], ["market", /סופר|מינימרקט|מכולת|supermarket/i],
    ["exchange", /החלפת כסף|להחליף כסף|צ׳יינג׳|ציינג|exchange/i], ["sim", /סים|e-?sim|כרטיס סים/i]];
  const match = q => { if (!/(קרוב|קרובה|לידי|ליד(י)? (המקום|אליי)|אליי|אלי |בסביבה|באזור שלי|near me|nearest)/i.test(q) || /לינה|מלון|הוסטל/.test(q)) return null; const m = QK.find(([, re]) => re.test(q)); return m ? m[0] : null; };
  const pos = () => new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error("nogeo")); navigator.geolocation.getCurrentPosition(p => { here = { la: p.coords.latitude, lo: p.coords.longitude }; res(here); }, e => rej(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 120000 }); });
  const nearest = async (k, n = 3) => { const c = CATS.find(x => x.k === k); if (!live()) return { c, off: true, gm: gm(c) };
    await pos(); const items = await load(c); items.forEach(x => { x.fee = k === "atm" ? feeOf(cc, x.t) : null; });
    return { c, cc, gm: gm(c), items: items.slice(0, n).map(x => ({ name: nm(x, c), dist: dist(x.k), how: how(x.k), hours: x.t.opening_hours || "", fee: x.fee ? x.fee.txt : "", nav: nav(x) })) }; };
  window.__svc = { open, CATS, FEES, feeOf, match, nearest };
  return "svc " + CATS.length;
})();
