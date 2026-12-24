// "תבנה לי מסלול" in the assistant (Talia 18.12.2026): "תבנה לי מסלול ללאוס", with a length or "בלי מגבלת זמן",
// and it sends back a finished route: stops with dates and nights, the transfers, and for each stop the site's best-rated
// lodging with a link that opens on those exact dates. Built only from the site's own planner (window.__PLAN.plan) and the
// site's vetted lodgings (window.__LODGE): nothing invented. Live availability cannot be read from here (no open API),
// so each link opens the booking page on the right dates, and the text says so plainly.
(() => {
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const P = () => window.__PLAN;
  const LODGE = () => window.__LODGE || {};
  const CTRY = [["תאילנד", /תאילנד|תאי(?![א-ת])/], ["לאוס", /לאוס/], ["וייטנאם", /וי?יטנאם|ויאטנם|וויטנאם/], ["הפיליפינים", /פיליפינ/], ["סרי לנקה", /סרי ?לנקה|ציילון/], ["קמבודיה", /קמבודי/], ["הודו", /הודו/], ["יפן", /יפן/]];
  const MONS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];
  const ctries = q => CTRY.map(([c, re]) => { const m = re.exec(q); return m ? [m.index, c] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter(c => P() && P().C[c]);
  const match = q => /מסלול/.test(q) && !/(איך|כמה עולה|מה המרחק)/.test(q);
  // length: "16 ימים", "שבועיים", "3 שבועות", "חודש"; or no limit
  const daysIn = q => {
    if (/בלי מגבל|ללא מגבל|אין מגבל|לא משנה כמה|כמה שצריך|בלי הגבל/.test(q)) return "free";
    let m = q.match(/(\d{1,3})\s*(ימים|יום|לילות|לילה)/); if (m) return +m[1];
    m = q.match(/(\d{1,2})\s*שבועות/); if (m) return 7 * m[1];
    m = q.match(/(\d{1,2})\s*חודשים/); if (m) return 30 * m[1];
    if (/שלושה שבועות/.test(q)) return 21; if (/ארבעה שבועות/.test(q)) return 28;
    if (/שבועיים/.test(q)) return 14; if (/חודשיים/.test(q)) return 60; if (/שבוע/.test(q)) return 7; if (/חודש/.test(q)) return 30;
    return 0;
  };
  // start date: "מ־20.1", "ב־20/1/27", or a month name (the 1st of the next such month)
  const dateIn = q => {
    const t = new Date(), y0 = t.getFullYear(), iso = P().iso;
    let m = q.match(/(?<![\d.])(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?(?![\d.])/);
    if (m) { const dd = +m[1], mm = +m[2]; if (dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12) { let y = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : y0; let d = new Date(y, mm - 1, dd); if (!m[3] && d < t) d = new Date(y0 + 1, mm - 1, dd); return iso(d); } }
    const i = MONS.findIndex(x => q.includes("ב" + x) || q.includes("מ" + x) || q.includes(x));
    if (i >= 0) { let d = new Date(y0, i, 1); if (d < t) d = new Date(y0 + 1, i, 1); return iso(d); }
    return "";
  };
  // the same date link rules as the lodging cards (Agoda / Booking / Airbnb)
  const dated = (orig, a, b, n) => {
    let u; try { u = new URL(orig); } catch (e) { return orig; }
    const h = u.hostname;
    if (/(^|\.)agoda\.com$/.test(h)) { const ck = u.searchParams.has("checkIn") ? "checkIn" : "checkin"; u.searchParams.set(ck, a); u.searchParams.set("los", String(n)); u.searchParams.set("adults", "2"); u.searchParams.set("rooms", "1"); }
    else if (/(^|\.)booking\.com$/.test(h)) { u.searchParams.set("checkin", a); u.searchParams.set("checkout", b); u.searchParams.set("group_adults", "2"); u.searchParams.set("no_rooms", "1"); u.searchParams.set("group_children", "0"); }
    else if (/(^|\.)airbnb\.[a-z.]+$/.test(h) && /\/rooms\//.test(u.pathname)) { u.searchParams.set("check_in", a); u.searchParams.set("check_out", b); u.searchParams.set("adults", "2"); }
    return u.toString();
  };
  const keyOf = n => { const L = LODGE(); if (L[n]) return n; const p = n.split("/").map(x => x.trim()); return Object.keys(L).find(k => k.split("/").map(x => x.trim()).some(x => p.includes(x))) || ""; };
  const num = v => { const m = String(v ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/); return m ? +m[0] : 0; };
  // "most recommended" = the site's own vetted list, best review score first, then more reviews
  const price = l => { const m = String(l.p || "").replace(/,/g, "").match(/\d+/); return m ? +m[0] : 0; };
  const LP = [["cheap", "הכי זול שעבר את הבדיקה"], ["score", "הכי מומלץ (ציון גבוה)"], ["lux", "פינוק"]];
  const LPH = { cheap: "🛏️ הכי זולה באתר:", score: "🛏️ הכי מומלצת באתר:", lux: "🛏️ הכי מפנקת באתר:" };
  const best = (n, lp) => { const L = (LODGE()[keyOf(n)] || []).filter(l => l && l.n).slice(), byS = (a, b) => (num(b.s) - num(a.s)) || (num(b.r) - num(a.r));
    if (lp === "cheap") L.sort((a, b) => ((price(a) || 1e9) - (price(b) || 1e9)) || byS(a, b)); else if (lp === "lux") L.sort((a, b) => (price(b) - price(a)) || byS(a, b)); else L.sort(byS);
    return L.slice(0, 2); };
  // pace: "slow" = fewer transfers, longer stays (every in-season stop is a heart: the planner drops the least important ones first and stretches the rest)
  const PACE = [["slow", "פחות מעברים, יותר זמן בכל מקום"], ["many", "לראות כמה שיותר מקומות"]];
  const hearts = (c, s) => { const r = P().plan(base(c, s)), v = {}; r.all.filter(o => o.v !== "skip").forEach(o => { v[o.n] = "love"; }); return v; };
  const base = (c, s) => ({ c, d: 21, s, v: {}, y: [], rev: {} });
  const nightsOf = r => r.sel.reduce((x, o) => x + o.nights, 0);
  const span = r => Math.round((r.end - r.S) / 864e5);
  // no limit: every stop gets the middle of its recommended range (the season-wrong ones stay out)
  const freeDays = (c, s, pace) => { const p = P().plan({ ...base(c, s), d: 999 }); const travel = span(p) - nightsOf(p); return p.sel.reduce((x, o) => x + (pace === "slow" ? o.hi : o.mid), 0) + travel; };

  function build(c, d, s, pace, lp) {
    const X = P(), st = { ...base(c, s), d: d === "free" ? freeDays(c, s, pace) : d };
    if (pace === "slow") st.v = hearts(c, s);
    // fewer transfers: while a stop would get less than its recommended middle, drop the least important stop (at least 2 stay)
    const cutSlow = [];
    if (pace === "slow" && d !== "free") for (let k = 0; k < 15; k++) { const r0 = X.plan(st); if (r0.sel.length <= 2 || !r0.sel.some(o => o.nights < o.mid)) break; const w = r0.sel.slice().sort((a, b) => b.pr - a.pr)[0]; st.v = { ...st.v, [w.n]: "skip" }; cutSlow.push(w.n); }
    const r = X.plan(st), fd = X.fd, iso = X.iso;
    const D = x => `<bdi>${fd(x)}</bdi>`;
    const days = span(r), txt = [];
    let h = `<b>🗺️ מסלול ${c.map(x => "ל" + x).join(" ול")}</b><br>${days} ימים · מ־${D(r.S)} עד ${D(r.end)}${d === "free" ? " · בלי מגבלת זמן, בקצב נוח" : ""}${pace === "slow" ? " · פחות מעברים" : ""}${lp ? " · לינה: " + (LP.find(x => x[0] === lp) || ["", ""])[1] : ""}`;
    txt.push(`מסלול ${c.join(" ו")} · ${days} ימים · ${fd(r.S)} עד ${fd(r.end)}`);
    if (!r.sel.length) return { h: h + "<br>לא נשאר יעד שמתאים לחודש הזה. נסו תאריך אחר.", st, t: "" };
    const first = r.sel[0], C0 = X.C[first.c];
    if (C0 && C0.start) { const t0 = C0.start(first.n); h += `<br><br>✈️ ${esc(t0)}`; txt.push("✈️ " + t0); }
    r.sel.forEach((o, k) => {
      if (k && o.c !== r.sel[k - 1].c) { const t0 = (X.C[o.c].start || (() => ""))(o.n); h += `<br><br><b>${esc(o.c)}</b>${t0 ? "<br>✈️ " + esc(t0) : ""}`; txt.push("", o.c, t0 ? "✈️ " + t0 : ""); }
      if (o.legT) { h += `<br><br>🚌 ${esc(o.legT)}${o.legFull ? " (יום מעבר)" : ""}`; txt.push("🚌 " + o.legT); }
      const a = X.bIn(o), nn = Math.round((o.out - a) / 864e5), sz = X.season(o.n, o.mon);
      // on a full travel day you arrive in the evening and already sleep there, so the stay starts that night
      const eve = a < o.in ? " (מגיעים בערב)" : "", nl = nn === 1 ? "לילה" : "לילות";
      h += `<br><br><b>${k + 1}. ${esc(o.n)}</b> · ${D(a)} עד ${D(o.out)} · ${nn} ${nl}${eve}`;
      txt.push(`${k + 1}. ${o.n} · ${fd(a)} עד ${fd(o.out)} · ${nn} ${nl}${eve}`);
      if (sz && sz.s === "O" && sz.note) h += `<br>⚠️ ${esc(sz.note)}`;
      const B = best(o.n, lp);
      if (B.length) {
        B.forEach((l, i) => {
          const u = l.u ? dated(l.u, iso(a), iso(o.out), nn) : "";
          h += `<br>${i ? "או" : LPH[lp] || LPH.score} <b><bdi>${esc(l.n)}</bdi></b>${l.p ? " · " + esc(l.p) : ""}${l.s ? " · ציון " + esc(l.s) : ""}${u ? ` · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">לבדוק זמינות מ־${D(a)} עד ${D(o.out)}</a>` : ""}`;
          txt.push(`${i ? "   או" : "   🛏️"} ${l.n}${l.p ? " · " + l.p : ""}${u ? " · " + u : ""}`);
        });
      } else { const u = X.bkUrl(o); h += `<br>🛏️ אין עדיין לינה מומלצת באתר ליעד הזה · <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">חיפוש לינה בתאריכים</a>`; txt.push("   🛏️ " + u); }
    });
    if (r.tail) { h += `<br><br>✈️ ${esc(r.tail[0])}`; txt.push("✈️ " + r.tail[0]); }
    const out = r.skipped.map(o => o.n).filter(n => !cutSlow.includes(n)), cut = r.dropped.map(o => o.n);
    if (cutSlow.length) h += `<br><br>כדי שיהיו פחות מעברים ויותר זמן בכל מקום, לא נכנסו: ${esc(cutSlow.join(", "))}.`;
    if (out.length) h += `<br><br>לא נכנסו כי זו לא העונה שלהם בתאריכים האלה: ${esc(out.join(", "))}.`;
    if (cut.length) h += `<br>לא נכנסו כי אין מספיק ימים: ${esc(cut.join(", "))}.`;
    if (d !== "free" && days < d) h += `<br>המסלול יוצא ${days} ימים מתוך ${d}, כי חלק מהנסיעות לוקחות רק חצי יום. את הימים שנשארו אפשר להוסיף ב״בונים מסלול״.`;
    else if (r.left > 0) h += `<br>נשארו ${r.left} ימים פנויים, אפשר להוסיף לילות ב״בונים מסלול״.`;
    h += `<br><br><small>הקישורים נפתחים על התאריכים של כל יעד, ושם רואים מיד אם יש חדר פנוי ובכמה. מכאן אי אפשר לבדוק זמינות אוטומטית, ואין הזמנה דרכנו. אם אין מקום, לכל יעד יש באתר עוד לינות שנבדקו.</small>`;
    return { h, st, t: txt.filter(x => x !== "").join("\n") };
  }

  const LENS = [["שבוע", 7], ["10 ימים", 10], ["שבועיים", 14], ["3 שבועות", 21], ["חודש", 30], ["חודשיים", 60]];
  function form(out, box, c0, d0, s0, pace0, lp0) {
    const X = P(), s = s0 || X.defStart(); let pace = pace0 || "", lp = lp0 || "";
    out.innerHTML = `<b>🗺️ בונים מסלול</b>${c0.length ? "" : `<br>לאיזו מדינה? <small>(אפשר כמה)</small><div class="ar-cs">${Object.keys(X.C).map(c => `<label><input type="checkbox" value="${esc(c)}"><span>${esc(c)}</span></label>`).join("")}</div>`}`
      + `<br>לכמה זמן?<div class="ar-ds">${LENS.map(([t, n]) => `<button type="button" data-d="${n}"${d0 === n ? ' aria-pressed="true"' : ""}>${t}</button>`).join("")}<button type="button" data-d="free"${d0 === "free" ? ' aria-pressed="true"' : ""}>בלי מגבלת זמן</button></div>`
      + `<label class="ar-dt">או מספר ימים <input type="number" class="ar-n" inputmode="numeric" min="3" max="120" value="${typeof d0 === "number" && d0 ? d0 : ""}"></label>`
      + `<label class="ar-dt">יוצאים ב־<input type="date" class="ar-s" value="${esc(s)}"></label>`
      + `<br>מה הקצב?<div class="ar-ps">${PACE.map(([k, t]) => `<button type="button" data-p="${k}"${pace === k ? ' aria-pressed="true"' : ""}>${t}</button>`).join("")}</div>`
      + `מה הכי חשוב בלינה?<div class="ar-ls">${LP.map(([k, t]) => `<button type="button" data-l="${k}"${lp === k ? ' aria-pressed="true"' : ""}>${t}</button>`).join("")}</div>`
      + `<button type="button" class="ar-go">לבנות את המסלול</button><div class="ar-err" role="alert"></div>`;
    let d = d0;
    out.querySelectorAll(".ar-ds button").forEach(b => b.onclick = () => { d = b.dataset.d === "free" ? "free" : +b.dataset.d; out.querySelectorAll(".ar-ds button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); out.querySelector(".ar-n").value = ""; });
    out.querySelectorAll(".ar-ps button").forEach(b => b.onclick = () => { pace = b.dataset.p; out.querySelectorAll(".ar-ps button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    out.querySelectorAll(".ar-ls button").forEach(b => b.onclick = () => { lp = b.dataset.l; out.querySelectorAll(".ar-ls button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    out.querySelector(".ar-n").oninput = e => { const n = +e.target.value; if (n) { d = n; out.querySelectorAll(".ar-ds button").forEach(x => x.setAttribute("aria-pressed", "false")); } };
    out.querySelector(".ar-go").onclick = () => {
      const c = c0.length ? c0 : [...out.querySelectorAll(".ar-cs input:checked")].map(i => i.value), err = out.querySelector(".ar-err");
      const sv = out.querySelector(".ar-s").value;
      if (!c.length) { err.textContent = "בחרו לפחות מדינה אחת."; return; }
      if (!d || (d !== "free" && (d < 3 || d > 120))) { err.textContent = "בחרו לכמה זמן (בין 3 ל־120 ימים), או ״בלי מגבלת זמן״."; return; }
      if (!X.pd(sv)) { err.textContent = "בחרו תאריך יציאה."; return; }
      show(out, box, c, d, sv, pace || "many", lp || "score");
    };
  }
  let last = null; try { last = JSON.parse(localStorage.getItem("aiRouteLast") || "null"); } catch (e) {}
  function show(out, box, c, d, s, pace, lp) {
    last = { c, d, s, pace, lp }; try { localStorage.setItem("aiRouteLast", JSON.stringify(last)); } catch (e) {}
    const r = build(c, d, s, pace, lp);
    out.innerHTML = r.h + `<br><small>אפשר לכתוב לי למשל ״פחות מעברים״, ״לינות הכי זולות״, ״בלי מגבלת זמן״ או ״שבועיים״, ואעדכן את המסלול.</small><div class="ar-act"><button type="button" class="ar-open">לפתוח ולשנות ב״בונים מסלול״</button><button type="button" class="ar-copy">להעתיק את המסלול</button><button type="button" class="ar-edit">לשנות משך או תאריך</button></div>`;
    out.querySelector(".ar-open").onclick = () => { const p = document.querySelector(".ai-p"); if (p) { p.classList.remove("on"); const f = document.querySelector(".ai-fab"); if (f) f.style.display = ""; } P().openWith(r.st); };
    out.querySelector(".ar-copy").onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(r.t); b.textContent = "הועתק ✓"; } catch (x) { b.textContent = "לא הצלחתי להעתיק"; } };
    out.querySelector(".ar-edit").onclick = () => form(out, box, c, d, s, pace, lp);
    box.scrollTop = box.scrollHeight;
  }
  function run(q, out, box) {
    if (!P() || !P().plan) { out.textContent = "בונה המסלולים עוד נטען. נסו שוב בעוד רגע."; return; }
    // ask first (Talia 22.12.2026): countries, length, date, pace and lodging preference, filled in from the question
    const c = ctries(q), d = daysIn(q), s = dateIn(q), f = prefs(q);
    if (c.length && d && /בלי שאלות|ישר|מהר/.test(q)) show(out, box, c, d, s || P().defStart(), f.pace || "many", f.lp || "score");
    else form(out, box, c, d, s, f.pace, f.lp);
  }
  const prefs = q => ({ pace: /פחות מעברים|פחות מקומות|פחות יעדים|פחות נסיעות|יותר זמן ב|יותר לאט|בקצב רגוע|בלי לרוץ/.test(q) ? "slow" : /יותר מקומות|יותר יעדים|כמה שיותר|הרבה מקומות/.test(q) ? "many" : "",
    lp: /זול|חסכונ|תקציב/.test(q) ? "cheap" : /פינוק|מפנק|יוקר|יוקרת/.test(q) ? "lux" : /ציון|הכי מומלצ|הכי טוב/.test(q) ? "score" : "" });
  // a follow-up on the last route: "מעדיפה פחות מעברים", "לינות זולות", "שבועיים", "לפי התשובות שלי"
  const ANS = /לפי התשובות|כמו שעניתי|מה שעניתי|השאלון|לפי מה שבחרתי|לפי מה שעניתי/;
  function follow(q, out, box) {
    const f = prefs(q), d = daysIn(q), s = dateIn(q), c = ctries(q), ans = ANS.test(q);
    if (!(f.pace || f.lp || ans || ((d || s) && last && !/[?？]/.test(q) && q.length < 30 && !/מזג|ויזה|עונה|גשם|טיס|חם|קר/.test(q)))) return false;
    if (/מסלול/.test(q) && !last) return false;
    if (!P() || !P().plan) return false;
    if (!/מסלול/.test(q) && window.__aiDest && window.__aiDest(q)) return false; // aichat: a question about a place
    if (!last) { if (!f.pace && !ans) return false; form(out, box, c, d, s, f.pace, f.lp); return true; }
    if (f.lp && !f.pace && !ans && !d && !s && !/מסלול|לינ|לישון|מלון|הוסטל|מעבר/.test(q)) return false;
    show(out, box, c.length ? c : last.c, d || last.d, s || last.s, f.pace || last.pace, f.lp || last.lp);
    return true;
  }
  const st = document.createElement("style");
  st.textContent = `.ai-b .ar-cs,.ai-b .ar-ds,.ai-b .ar-ps,.ai-b .ar-ls,.ai-b .ar-act{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.ai-b .ar-cs label{display:flex;align-items:center;gap:4px;border:1px solid #e3c9a6;border-radius:999px;padding:4px 10px;background:#fff;min-height:36px}
.ai-b .ar-ds button,.ai-b .ar-ps button,.ai-b .ar-ls button,.ai-b .ar-act button,.ai-b .ar-go{border:1px solid #e3c9a6;background:#fff;color:#7a4a1e;border-radius:999px;padding:6px 12px;font:14px inherit;font-family:inherit;cursor:pointer;min-height:38px}
.ai-b .ar-ds button[aria-pressed="true"],.ai-b .ar-ps button[aria-pressed="true"],.ai-b .ar-ls button[aria-pressed="true"]{background:#3b2716;color:#fff8ef;border-color:#3b2716}
.ai-b .ar-go{display:block;margin-top:8px;background:#a5431a;color:#fff;border-color:#a5431a;font-weight:600}
.ai-b .ar-dt{display:flex;align-items:center;gap:8px;margin-top:6px}.ai-b .ar-dt input{font:15px inherit;font-family:inherit;border:1px solid #e3c9a6;border-radius:10px;padding:6px 8px;background:#fff;color:#3b2716}.ai-b .ar-n{width:80px}
.ai-b .ar-err{color:#a3302b;font-size:14px;margin-top:4px}.ai-b small{color:#8a7760;font-size:13px}`;
  document.head.appendChild(st);
  window.__aRoute = { match, run, build, daysIn, dateIn, ctries, follow, prefs };
  return "aroute";
})();
