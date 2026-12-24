// "ליד הלינה שלכם" (Talia approved 16.12.2026): minutes from a chosen lodging, or from where you are now, to every recommendation,
// with "closest first". Coordinates: OpenStreetMap (Photon / Nominatim), kept only when the name matched and the place sat inside the destination.
(() => {
  if (window.__nearOn) return; window.__nearOn = 1;
  const XY = __NEARXY__;
  const KEY = "gdNear";
  const LG = () => window.__LODGE || {};
  const RECS = () => window.__RECS || {};
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const put = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  let here = null; // {la, lo} from the browser, only after a tap
  const km = (a, b, c, d) => { const p = Math.PI / 180, x = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
  // straight line × 1.3 for streets; walking 4.8 km/h, scooter or taxi ~25 km/h in town plus 3 minutes to get going
  const how = k => { const r = k * 1.3, w = Math.round(r / 4.8 * 60); if (w <= 2) return "ממש ליד, כ־2 דק׳ ברגל"; if (w <= 25) return `כ־${w} דק׳ ברגל`; const s = Math.round(r / 25 * 60 + 3); return s <= 90 ? `כ־${s} דק׳ בקטנוע או מונית` : `כ־${Math.round(k)} ק״מ`; };
  const short = n => String(n || "").replace(/(מחיר מצוין|הכי זול|מומלץ)$/, "").split(/[,(·]/)[0].trim();
  const destOf = rc => { const h = rc.closest(".gd-dest")?.querySelector("h3")?.textContent || ""; return Object.keys(RECS()).find(k => k.split("/").map(x => x.trim()).some(p => h.includes(p))); };
  if (!document.getElementById("nr-css")) {
    const s = document.createElement("style"); s.id = "nr-css";
    s.textContent = `.nr-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;padding:10px 12px;background:#fff6e8;border-radius:12px;font-size:14px;color:#5a4632}
.nr-bar b{color:#7a2a10}.nr-bar select{font:inherit;font-size:14px;border:1px solid #d9b48a;border-radius:10px;padding:5px 8px;background:#fff;color:#3b2716;max-width:100%}
.nr-bar button{border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer}
.nr-bar button.on{background:#7a2a10;color:#fff;border-color:#7a2a10}.nr-msg{flex-basis:100%;font-size:12px;color:#7b6852}
.rc-near{font-size:13px;color:#2f6b3a;font-weight:600}.rc-near.nr-none{color:#7b6852;font-weight:400}`;
    document.head.appendChild(s);
  }
  const from = (d, st) => {
    const c = st[d] || "0";
    if (c === "here") return here ? { la: here.la, lo: here.lo, name: "המקום שלכם עכשיו" } : null;
    const l = (LG()[d] || []).filter(x => x.la)[+c] || (LG()[d] || []).find(x => x.la);
    return l ? { la: l.la, lo: l.lo, name: short(l.n) } : null;
  };
  const addUpd = (cd, d) => {
    if (!cd.querySelector(".rc-upd")) { const ln = cd.querySelector(".rc-links"), nm = cd.querySelector(".rc-n")?.textContent || "";
        if (ln) { const u = document.createElement("a"); u.className = "rc-upd"; u.target = "_blank"; u.rel = "noopener noreferrer";
          u.href = "https://wa.me/972506769095?text=" + encodeURIComponent(`עדכון מהשטח על ${nm} (${d}):\nעדיין פתוח? כן / לא\nהמחיר היום: \nמה השתנה: `);
          u.textContent = "🔄 עדכון מהשטח"; u.title = "הייתם שם לאחרונה? ספרו לנו מה השתנה, ואנחנו נעדכן"; ln.appendChild(u); } }
  };
  const paint = rc => {
    const d = destOf(rc); if (!d) return;
    const body = rc.querySelector(".rc-body"); if (!body) return;
    const ls = (LG()[d] || []).filter(x => x.la);
    const known = (RECS()[d] || []).filter(x => XY[x.id]).length;
    if (!known) { rc.querySelectorAll(".rc-card[data-id]").forEach(cd => addUpd(cd, d)); return; }
    const st = get(), sort = !!st["s:" + d];
    let bar = body.querySelector(".nr-bar");
    if (!bar) {
      bar = document.createElement("div"); bar.className = "nr-bar";
      bar.innerHTML = `<b>📍 מרחק מ:</b><select aria-label="מאיפה למדוד מרחק">${ls.map((l, i) => `<option value="${i}">${esc(short(l.n))}</option>`).join("")}<option value="here">איפה שאני עכשיו</option></select><button type="button" class="nr-sort">הכי קרוב קודם</button><span class="nr-msg"></span>`;
      body.insertBefore(bar, body.querySelector(".rc-cats")?.nextSibling || body.firstChild);
      bar.querySelector("select").addEventListener("change", e => {
        const o = get(); o[d] = e.target.value; put(o);
        if (e.target.value === "here" && !here) {
          const m = bar.querySelector(".nr-msg"); m.textContent = "מאתרים את המיקום שלכם…";
          if (!navigator.geolocation) { m.textContent = "הדפדפן לא מאפשר מיקום."; return; }
          navigator.geolocation.getCurrentPosition(p => { here = { la: p.coords.latitude, lo: p.coords.longitude }; m.textContent = ""; all(); },
            () => { m.textContent = "לא קיבלנו הרשאת מיקום. אפשר לאשר בהגדרות הדפדפן, או לבחור לינה."; }, { timeout: 15000, maximumAge: 120000 });
          return;
        }
        all();
      });
      bar.querySelector(".nr-sort").addEventListener("click", () => { const o = get(); o["s:" + d] = !o["s:" + d]; put(o); all(); });
    }
    const sel = bar.querySelector("select"); if (sel.value !== (st[d] || "0")) sel.value = st[d] || "0";
    bar.querySelector(".nr-sort").classList.toggle("on", sort);
    const f = from(d, st);
    const m = bar.querySelector(".nr-msg");
    if (f && f.name === "המקום שלכם עכשיו") { const k = km(f.la, f.lo, ...centre(ls)); const mt = k > 40 ? `אתם כ־${Math.round(k)} ק״מ מכאן, אז המרחקים פחות שימושיים כרגע.` : ""; if (m.textContent !== mt) m.textContent = mt; }
    rc.querySelectorAll(".rc-card[data-id]").forEach(cd => {
      addUpd(cd, d);
      const p = XY[cd.dataset.id]; let el = cd.querySelector(".rc-near");
      if (!el) { el = document.createElement("span"); el.className = "rc-near"; const n = cd.querySelector(".rc-n"); n && n.after(el); }
      if (p && f) { const k = km(f.la, f.lo, p[0], p[1]); cd.dataset.km = k.toFixed(2); setT(el, "rc-near", `🛏 ${how(k)} מ${f.name === "המקום שלכם עכשיו" ? "המקום שלכם" : "־" + f.name}`); }
      else { cd.dataset.km = "9999"; setT(el, "rc-near nr-none", ""); }
    });
    rc.querySelectorAll(".rc-grid").forEach(g => {
      const cs = [...g.children];
      if (!g.__nrOrder) g.__nrOrder = cs.slice();
      const want = sort ? cs.slice().sort((a, b) => (+a.dataset.km || 9999) - (+b.dataset.km || 9999)) : g.__nrOrder.filter(x => x.parentNode === g);
      if (want.some((x, i) => cs[i] !== x)) want.forEach(x => g.appendChild(x));
    });
  };
  const setT = (el, c, t) => { if (el.className !== c) el.className = c; if (el.textContent !== t) el.textContent = t; };
  const centre = ls => ls.length ? [ls.reduce((s, x) => s + x.la, 0) / ls.length, ls.reduce((s, x) => s + x.lo, 0) / ls.length] : [0, 0];
  // Israelis, Chabad and kosher food in each South-East Asia destination (researched 16.12.2026; India and Japan already have it)
  const ISR = __ISR__;
  // in a closed card (Talia 16.12.2026: "הישראלים בתוך כרטיסיה סגורה"); India and Japan had it as an open fact, it moves in too
  const isr = () => document.querySelectorAll(".gd-dest").forEach(g => {
    if (g.querySelector(".nr-isr")) return;
    const h = g.querySelector("h3")?.textContent || ""; const k = Object.keys(ISR).find(x => x.split("/").map(y => y.trim()).some(y => h.includes(y)));
    const old = [...g.querySelectorAll(":scope > .gd-fact")].find(f => /^ישראלים/.test(f.querySelector("b")?.textContent || ""));
    const t = k ? ISR[k] : old ? old.querySelector("span")?.textContent || "" : "";
    if (!t) return;
    const f = document.createElement("details"); f.className = "gd-det nr-isr";
    f.innerHTML = `<summary>🇮🇱 ישראלים, חב״ד וכשרות</summary><p class="gd-p">${esc(t)}</p>`;
    const facts = [...g.querySelectorAll(":scope > .gd-fact")].filter(x => x !== old), at = facts.pop();
    if (old) old.remove();
    at ? at.after(f) : (g.querySelector(".gd-p") || g.firstChild).after(f);
  });
  // "📍 מה באזור שלנו" (Talia 16.12.2026): in the trip tab, under a destination whose lodging is marked "הזמנו", the nearest recommendations to it
  // line icons in the site's own style (Talia 16.12.2026: the emoji did not suit the design)
  const NI = {
    food: '<path d="M4 12h16a8 8 0 0 1-16 0z"/><path d="M14 3l-3 8M19 4l-5 7"/>',
    cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c-.6 1 .6 2-.1 3M12 3.5c-.6 1 .6 2-.1 3"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    beach: '<path d="M4 11a8 8 0 0 1 16 0z"/><path d="M12 11v6M3 20c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    spa: '<path d="M12 20c-4 0-7-3-7-7 3 0 5 1.5 7 4 2-2.5 4-4 7-4 0 4-3 7-7 7z"/><path d="M12 17c-1.5-2-2-4-1-8 .3-1.2.6-2 1-3 .4 1 .7 1.8 1 3 1 4 .5 6-1 8z"/>',
    gym: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    art: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-.9.7-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><path d="M7.5 11h.01M10 7.3h.01M14.5 7.3h.01"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'
  };
  const CATK = { "מסעדה": "food", "בית קפה": "cafe", "אטרקציה": "star", "חוף": "beach", "שוק": "bag", "ספא": "spa", "כושר": "gym", "סדנה": "art", "קניות": "bag", "מקום ליד": "compass" };
  const ni = k => `<span class="nr-ic"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${NI[k] || NI.pin}</svg></span>`;
  const rlNear = () => document.querySelectorAll("#mt-rl .rl-row").forEach(row => {
    const d = row.dataset.d, st = row.querySelector(".rl-st.ok"), old = row.querySelector(".nr-rl");
    const recs = (RECS()[d] || []).filter(x => XY[x.id]);
    if (!st || !recs.length) { if (old) old.remove(); return; }
    const bt = st.querySelector("span")?.textContent.trim() || "";
    const ls = (LG()[d] || []).filter(x => x.la);
    const li = ls.findIndex(l => { const n = short(l.n).toLowerCase(); return n.length > 2 && bt.toLowerCase().includes(n); });
    const f = li >= 0 ? { la: ls[li].la, lo: ls[li].lo, name: short(ls[li].n) } : null;
    const key = d + "|" + (f ? f.name : "");
    if (old && old.dataset.k === key) return;
    if (!f) { if (old) old.remove(); return; }
    const top = recs.map(x => ({ x, k: km(f.la, f.lo, XY[x.id][0], XY[x.id][1]) })).sort((a, b) => a.k - b.k).slice(0, 8);
    const el = document.createElement("details"); el.className = "gd-det nr-rl"; el.dataset.k = key;
    el.innerHTML = `<summary>${ni("pin")} מה באזור שלנו <small>ליד ${esc(f.name)}</small></summary><ul>${top.map(({ x, k }) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener noreferrer">${ni(CATK[x.cat])}<span><b>${esc(x.n)}</b> <small>${esc(x.cat)}</small></span><em>${how(k)}</em></a></li>`).join("")}</ul><button type="button" class="nr-rlall">כל ההמלצות לפי מרחק מהלינה</button>`;
    el.querySelector(".nr-rlall").addEventListener("click", () => { const o = get(); o[d] = String(li); o["s:" + d] = true; put(o); const g = row.querySelector(".rl-go"); g && g.click(); setTimeout(() => { const rc = [...document.querySelectorAll(".gd-dest")].find(e => e.getClientRects().length && d.split("/").map(y => y.trim()).some(y => (e.querySelector("h3")?.textContent || "").includes(y)))?.querySelector("details.rc"); if (rc) { rc.open = true; all(); setTimeout(() => rc.scrollIntoView({ behavior: "smooth", block: "start" }), 150); } }, 700); });
    old ? old.replaceWith(el) : st.after(el);
  });
  if (!document.getElementById("nr-css3")) { const s = document.createElement("style"); s.id = "nr-css3"; s.textContent = `.nr-rl{margin:10px 0 4px}.nr-rl summary small{font-weight:400;color:#7b6852;font-size:13px}
.nr-rl ul{list-style:none;margin:8px 0;padding:0;display:grid;gap:6px}.nr-rl li a{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid #ecd9bf;border-radius:12px;background:#fff;color:#3b2716;text-decoration:none;font-size:14px}
.nr-rl li a span{flex:1;min-width:0;overflow-wrap:anywhere}.nr-rl li a span.nr-ic{flex:0 0 auto}.nr-ic{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:#fbefe4;color:#a5431a;flex:none}.nr-rl summary .nr-ic{width:28px;height:28px;vertical-align:middle;margin-inline-end:4px}.nr-ic svg{width:18px;height:18px;overflow:visible}.nr-ic svg *{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.nr-rl li small{color:#7b6852;font-size:12px}.nr-rl li em{flex:0 0 auto;font-style:normal;color:#2f6b3a;font-size:12px;font-weight:600;white-space:nowrap}
.nr-rlall{border:1px solid #d9b48a;background:#fff;color:#7a2a10;border-radius:99px;padding:6px 14px;font:inherit;font-size:14px;cursor:pointer}`; document.head.appendChild(s); }
  let busy = 0;
  const all = () => { if (busy) return; busy = 1; try { isr(); document.querySelectorAll("details.rc").forEach(paint); rlNear(); } finally { busy = 0; } };
  let t = 0, q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; isr(); }); clearTimeout(t); t = setTimeout(all, 120); }).observe(document.body, { subtree: true, childList: true });
  all();
  const CC = { thailand: "תאילנד", laos: "לאוס", vietnam: "וייטנאם", philippines: "הפיליפינים", srilanka: "סרי לנקה", cambodia: "קמבודיה", india: "הודו", japan: "יפן" };
  const toast = t => { let e = document.querySelector(".nr-toast"); if (!e) { e = document.createElement("div"); e.className = "nr-toast"; e.setAttribute("role", "status"); document.body.appendChild(e); }
    e.textContent = t; clearTimeout(e.__t); e.__t = setTimeout(() => e.remove(), 6000); };
  if (!document.getElementById("nr-css2")) { const s = document.createElement("style"); s.id = "nr-css2"; s.textContent = ".nr-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:90px;z-index:10001;background:#3b2716;color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;max-width:90vw;text-align:center;box-shadow:0 6px 20px #0003}"; document.head.appendChild(s); }
  const wait = (f, ms = 4000) => new Promise(r => { const t0 = Date.now(); const k = () => { const v = f(); if (v || Date.now() - t0 > ms) r(v); else setTimeout(k, 80); }; k(); });
  // "📍 מה לידי עכשיו": find the guide destination nearest to you, open its recommendations sorted by distance from you
  const nearMe = () => new Promise(res => {
    if (!navigator.geolocation) { toast("הדפדפן לא מאפשר מיקום."); return res(false); }
    toast("מאתרים את המיקום שלכם…");
    navigator.geolocation.getCurrentPosition(async p => {
      here = { la: p.coords.latitude, lo: p.coords.longitude };
      let best = null;
      for (const [d, ls0] of Object.entries(LG())) { const ls = (ls0 || []).filter(x => x.la); if (!ls.length || !(RECS()[d] || []).length) continue; const k = km(here.la, here.lo, ...centre(ls)); if (!best || k < best.k) best = { d, k }; }
      if (!best) { toast("לא מצאנו יעד מהמדריך."); return res(false); }
      const pin = (window.__jmPins || []).find(x => best.d.split("/").map(y => y.trim()).some(y => x.n.includes(y) || y.includes(x.n)));
      const cn = pin && CC[pin.c];
      if (cn && window.__navA) window.__navA.country(cn);
      const dest = await wait(() => [...document.querySelectorAll(".gd-dest")].find(e => e.getClientRects().length && best.d.split("/").map(y => y.trim()).some(y => (e.querySelector("h3")?.textContent || "").includes(y))));
      if (!dest) { toast("לא הצלחנו לפתוח את " + best.d); return res(false); }
      try { dest.matches(".acc") && window.__accOpenEl && window.__accOpenEl(dest); } catch (e) {}
      const rc = await wait(() => dest.querySelector("details.rc"));
      if (rc) { rc.open = true; const o = get(); o[best.d] = "here"; o["s:" + best.d] = true; put(o); all(); }
      toast(best.k > 60 ? `היעד הכי קרוב במדריך: ${best.d}, כ־${Math.round(best.k)} ק״מ מכם.` : `אתם ב${best.d}. ההמלצות ממוינות לפי המרחק מכם.`);
      setTimeout(() => (rc || dest).scrollIntoView({ behavior: "smooth", block: "start" }), 120);
      res(true);
    }, () => { toast("לא קיבלנו הרשאת מיקום. אפשר לאשר בהגדרות הדפדפן."); res(false); }, { timeout: 15000, maximumAge: 120000 });
  });
  window.__near = { XY, how, all, nearMe };
  return "near " + Object.keys(XY).length;
})();
