// "דברים שיכולים לשמש": a closed card next to "מה עושים כאן" in each destination: apps, what things should cost (so nobody overcharges),
// trusted scooter rentals, local scams and small tips. Data: window.__TIPS (tips-data.js), checked in December 2026.
const T = window.__TIPS || { c: {}, d: {} };
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const st = window.__ufl || (window.__ufl = { open: {}, sec: {} });
const SECS = [["p", "כמה זה עולה"], ["g", "גלישה וסים"], ["a", "אפליקציות"], ["b", "אופנוע"], ["s", "עקיצות וטיפים"]];
if (!document.getElementById("ufl-css")) {
  const s = document.createElement("style"); s.id = "ufl-css";
  s.textContent = `
.ufl{margin-top:16px;border:1px solid #cfe0d6;border-radius:16px;background:#f8fcf9}
.ufl>summary{list-style:none;cursor:pointer;padding:13px 16px;font-weight:700;color:#1f5a43;display:flex;align-items:center;gap:8px}
.ufl>summary::-webkit-details-marker{display:none}
.ufl>summary::after{content:"▾";margin-inline-start:auto;font-size:.9em}
.ufl[open]>summary::after{content:"▴"}
.ufl>summary small{font-weight:400;color:#5c7468}
.ufl-body{padding:0 14px 14px;font-size:14px;line-height:1.55;color:#2f3a34}
.ufl-secs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.ufl-secs button{border:1px solid #9cc2ae;background:#fff;color:#1f5a43;border-radius:99px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer}
.ufl-secs button.on{background:#1f5a43;color:#fff;border-color:#1f5a43}
.ufl-pr{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.ufl-pr li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;padding:8px 2px;border-bottom:1px solid #e3eee8}
.ufl-pr li:last-child{border-bottom:0}
.ufl-pr .i{font-weight:600;color:#26362e}
.ufl-pr .v{font-weight:700;color:#1f5a43}
.ufl-pr .v bdi,.ufl-pr .v small{white-space:nowrap}
.ufl-pr .v small{font-weight:400;color:#5c7468}
.ufl-pr .n{flex-basis:100%;font-size:13px;color:#5c7468}
.ufl-box{background:#fff;border:1px solid #e3eee8;border-radius:12px;padding:9px 12px;margin-bottom:10px}
.ufl-box b{color:#1f5a43}
.ufl-warn{background:#fff6e8;border-color:#f0dcc0}
.ufl-warn b{color:#a5431a}
.ufl-apps{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.ufl-app{background:#fff;border:1px solid #e3eee8;border-radius:12px;padding:8px 12px;display:flex;flex-direction:column;gap:2px}
.ufl-app a,.ufl-app b{font-weight:700;color:#1f5a43}
.ufl-app em{font-style:normal;font-size:11px;background:#e3f1e9;color:#1f5a43;border-radius:99px;padding:0 7px;align-self:flex-start}
.ufl-h{font-weight:700;color:#1f5a43;margin:12px 0 6px}
.ufl-l{margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:5px}
.ufl-shop{background:#fff;border:1px solid #e3eee8;border-radius:12px;padding:9px 12px;margin-bottom:8px;display:flex;flex-direction:column;gap:3px}
.ufl-shop a{color:#a5431a;font-weight:600;font-size:13px}
.ufl-src{margin-top:12px;font-size:12px;color:#6b7d73}
.ufl-src summary{cursor:pointer}
.ufl-src a{color:#6b7d73;word-break:break-all}`;
  document.head.appendChild(s);
}
// prices are kept in the local currency; next to them, about how much it is in shekels (same rates as the currency calculator)
const CUR = { THB: 0.0969, USD: 3.0, VND: 0.000115, LAK: 0.00014, KHR: 0.00074, PHP: 0.052, LKR: 0.01 };
const rate = c => { try { const r = (JSON.parse(localStorage.getItem("gdExp")) || {}).rates || {}; if (+r[c] > 0) return +r[c]; } catch (e) {} return CUR[c]; };
const num = s => { const k = /k$/i.test(s); const n = parseFloat(s.replace(/k$/i, "").replace(/,/g, "")); return k ? n * 1000 : n; };
const nis = v => v < 10 ? Math.max(1, Math.round(v)) : v < 100 ? Math.round(v) : Math.round(v / 5) * 5;
function shekel(p) {
  const m = String(p).match(/\$?\s*([\d][\d,.]*k?)(?:\s*[–\-]\s*\$?\s*([\d][\d,.]*k?))?\s*(THB|USD|VND|LAK|KHR|PHP|LKR|\$)?/i);
  let c = m && (m[3] || (/\$/.test(p) ? "USD" : "")); if (!m || !c) return "";
  c = c === "$" ? "USD" : c.toUpperCase(); if (!CUR[c]) return "";
  const a = num(m[1]) * rate(c), b = m[2] ? num(m[2]) * rate(c) : 0;
  if (!(a > 0)) return "";
  const x = nis(a), y = b > 0 ? nis(b) : 0;
  return y && y !== x ? `כ־${x}–${y} ₪` : `כ־${x} ₪`;
}
const tx = s => esc(s).replace(/(\$?\d[\d,.]*k?%?\s*[–\-]\s*\$?\d[\d,.]*k?%?(?:\s*(?:THB|USD|VND|LAK|KHR|PHP|LKR|\$))?)/g, '<bdi dir="ltr">$1</bdi>');
// the number and currency stay left-to-right (so a range never reads backwards), the Hebrew around them stays as written
const money = p => { const m = String(p).match(/^(.*?)((?:\$\s*)?\d[\d,.]*k?(?:\s*[–\-]\s*\$?\s*\d[\d,.]*k?)?\s*(?:THB|USD|VND|LAK|KHR|PHP|LKR|\$)?)(.*)$/i);
  return m ? `${esc(m[1])}<bdi dir="ltr">${esc(m[2].trim())}</bdi>${m[3] ? " " + esc(m[3].trim()) : ""}` : esc(p); };
const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : `<b>${esc(t)}</b>`;
function sec(key, s) {
  const d = T.d[key] || {}, c = T.c[d.cc] || {};
  if (s === "p") return `${c.money ? `<div class="ufl-box"><b>כסף:</b> ${tx(c.money)}</div>` : ""}<ul class="ufl-pr">${(d.prices || []).map(x => { const z = shekel(x.p);
    return `<li><span class="i">${esc(x.i)}</span><span class="v">${money(x.p)}${z ? ` <small>(${z})</small>` : ""}</span>${x.n ? `<span class="n">${tx(x.n)}</span>` : ""}</li>`; }).join("")}</ul>
<p class="ufl-src">מחירים הוגנים לפי מקורות מ־2025–2026. שווה להתמקח בשווקים ובמוניות בלי מונה, ולא במסעדות ובחנויות עם מחיר כתוב.</p>`;
  if (s === "g") { const g = c.sim; if (!g) return "<p>עוד אין כאן מידע על גלישה.</p>";
    return `<div class="ufl-box"><b>הכי משתלם:</b> ${tx(g.best)}</div>${d.sim ? `<div class="ufl-box"><b>כאן ביעד:</b> ${tx(d.sim)}</div>` : ""}<ul class="ufl-pr">${g.plans.map(x => { const z = shekel(x.p);
    return `<li><span class="i">${esc(x.i)}</span><span class="v">${money(x.p)}${z ? ` <small>(${z})</small>` : ""}</span>${x.n ? `<span class="n">${tx(x.n)}</span>` : ""}</li>`; }).join("")}</ul>
<div class="ufl-box ufl-warn"><b>מה צריך:</b> ${tx(g.need)}</div>${g.esim ? `<div class="ufl-box"><b>eSIM:</b> ${tx(g.esim)}</div>` : ""}
<p class="ufl-src">המחירים נבדקו בדצמבר 2026 מול אתרי החברות ומדריכים עדכניים. מחירים ומבצעים משתנים, אז כדאי לוודא בקופה.</p>`; }
  if (s === "a") {
    const app = (x, here) => `<div class="ufl-app">${here ? "<em>רק כאן</em>" : ""}${link(x.u, x.n)}<span>${tx(x.d)}</span></div>`;
    return `<div class="ufl-apps">${(d.apps || []).map(x => app(x, true)).join("")}${(c.apps || []).map(x => app(x, false)).join("")}</div>`;
  }
  if (s === "b") return `${c.bike ? `<div class="ufl-box ufl-warn"><b>לפני ששוכרים:</b> ${tx(c.bike)}</div>` : ""}${(d.bikes || []).length
    ? `<div class="ufl-h">השכרות עם שם טוב</div>${d.bikes.map(x => `<div class="ufl-shop"><b>${esc(x.n)}</b><span>${tx(x.d)}</span>${x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">במפה</a>` : ""}</div>`).join("")}`
    : `<p>כאן לא מצאנו השכרה שאפשר להמליץ עליה בביטחון, או שעדיף לא לרכוב (ראו בטיפים).</p>`}
<div class="ufl-h">בכל השכרה</div><ul class="ufl-l"><li>לצלם סרטון של כל האופנוע מכל הצדדים לפני שיוצאים, כולל השעה והמונה.</li><li>לא להשאיר דרכון. עדיף פיקדון במזומן, ולקבל עליו קבלה.</li><li>קסדה לשניכם, תמיד. רוב העוקצים והקנסות מתחילים בלי קסדה.</li></ul>`;
  return `${(d.scams || []).length ? `<div class="ufl-h">עקיצות שכדאי להכיר כאן</div><ul class="ufl-l">${d.scams.map(x => `<li>${tx(x)}</li>`).join("")}</ul>` : ""}
${(d.tips || []).length ? `<div class="ufl-h">טיפים קטנים</div><ul class="ufl-l">${d.tips.map(x => `<li>${tx(x)}</li>`).join("")}</ul>` : ""}`;
}
function fill(box, key) {
  const d = T.d[key], c = T.c[d.cc] || {};
  const cur = st.sec[key] || "p";
  const src = [...new Set([...(d.src || []), ...(c.src || []), ...((cur === "g" && c.sim && c.sim.src) || [])])].filter(u => /^https?:\/\//.test(u));
  box.querySelector(".ufl-body").innerHTML = `<div class="ufl-secs">${SECS.map(([k, t]) => `<button type="button" data-s="${k}" class="${cur === k ? "on" : ""}">${t}</button>`).join("")}</div>
<div class="ufl-sec">${sec(key, cur)}</div>${src.length ? `<details class="ufl-src"><summary>מקורות (${src.length})</summary>${src.map(u => `<div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a></div>`).join("")}</details>` : ""}`;
}
const keyFor = h => Object.keys(T.d).find(k => k.split("/").map(x => x.trim()).some(p => h.includes(p)));
window.__uflApply = () => {
  document.querySelectorAll(".gd-dest").forEach(dd => {
    const key = keyFor(dd.querySelector("h3")?.textContent || "");
    let box = dd.querySelector(":scope > details.ufl");
    if (!key) { box?.remove(); return; }
    const rc = dd.querySelector(":scope > details.rc");
    if (box && box.dataset.k === key && (rc ? box.nextElementSibling === rc : box === dd.lastElementChild)) return;
    if (!box || box.dataset.k !== key) {
      box?.remove();
      box = document.createElement("details"); box.className = "ufl"; box.dataset.k = key; box.open = !!st.open[key];
      box.innerHTML = `<summary>דברים שיכולים לשמש <small>מחירים, סים וגלישה, אפליקציות, אופנוע</small></summary><div class="ufl-body"></div>`;
      box.addEventListener("toggle", () => { st.open[key] = box.open; if (box.open && !box.querySelector(".ufl-secs")) fill(box, key); });
      box.addEventListener("click", ev => { const b = ev.target.closest(".ufl-secs button"); if (!b) return; st.sec[key] = b.dataset.s; fill(box, key); });
      if (box.open) fill(box, key);
    }
    if (rc) dd.insertBefore(box, rc); else dd.appendChild(box);
  });
};
if (!window.__uflObs) {
  let t = 0;
  window.__uflObs = new MutationObserver(muts => { if (muts.every(m => m.target.closest && m.target.closest("details.ufl"))) return; clearTimeout(t); t = setTimeout(() => { try { window.__uflApply(); } catch (e) { console.warn("ufl", e); } }, 160); });
  window.__uflObs.observe(document.body, { childList: true, subtree: true });
}
window.__uflApply();
return "ufl ok " + Object.keys(T.d).length;
