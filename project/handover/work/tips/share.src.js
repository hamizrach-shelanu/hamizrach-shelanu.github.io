// "ההמלצות שלי" (28.12.2026): דף המלצות אישי לכל יעד, שנשלח לחברים בקישור. הכול בתוך הקישור, בלי שרת ובלי הרשמה.
// מי שפותח קישור שומר מקומות ב⭐ למועדפים שלו, והדף נשאר אצלו בעמוד היעד. קישור חדש מאותו אדם מעדכן אותו ומסמן מה חדש.
if (window.__shr) return "share again";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// מפתחות שמתחילים ב־"t." נשארים אישיים בטלפון הזה, ולא מתערבבים עם טיול משותף
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const KM = "t.me.recs", KF = "t.me.friends";
const me = () => { const m = rd(KM, null) || { i: Math.random().toString(36).slice(2, 12), n: "", d: {} }; if (!m.d) m.d = {}; return m; };
const RX = d => (window.__RECS || {})[d] || [], H = () => window.__hm2;
const CN = { "חוף": "חוף וטבע", "אטרקציה": "מה עושים", "מקום ליד": "יום טיול", "מסעדה": "אוכל", "ספא": "עיסוי וספא", "כושר": "כושר ויוגה" };
const cut = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const info = (d, id) => { if (id.startsWith("l:")) return { n: id.slice(2), cat: "לינה", l: 1 }; const r = RX(d).find(x => x.id === id); return r ? { n: r.n, cat: CN[r.cat] || r.cat, raw: r.cat, t: r.d } : null; };
const day = () => { const x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const ago = s => { const n = Math.round((Date.parse(day()) - Date.parse(s)) / 864e5); return !(n > 0) ? "היום" : n === 1 ? "אתמול" : n < 7 ? `לפני ${n} ימים` : n < 14 ? "לפני שבוע" : n < 31 ? `לפני ${Math.floor(n / 7)} שבועות` : (([y, m, x]) => `${+x}.${+m}.${y}`)(s.split("-")); };
const cnt = n => n === 1 ? "המלצה אחת" : n + " המלצות";
const ttl = p => p.n ? `${esc(p.d)}, ההמלצות של ${esc(p.n)}` : `${esc(p.d)}, המלצות ממטיילים`;
const base = () => /^(localhost|127\.)/.test(location.hostname) ? location.origin + "/" : "https://hamizrach-shelanu.github.io/";
const mkey = (d, id) => id.startsWith("l:") ? d + "|" + id.slice(2) : "r|" + d + "|" + id;
const saved = (d, id) => !!(H().data.marks[mkey(d, id)] || {}).fav;
const keep = (p, x, on) => {
  const M = H().data.marks, k = mkey(p.d, x[0]), f = info(p.d, x[0]);
  if (on) M[k] = Object.assign({ d: p.d, n: f.n }, f.l ? {} : { r: 1, id: x[0], cat: f.cat, c: H().ctryOf(p.d) }, M[k], { fav: 1 }, x[1] ? { by: p.n, tip: x[1] } : {});
  else if (M[k]) { M[k].fav = 0; if (!M[k].bk) delete M[k]; }
  H().setDates({});   // שומר ומרענן
};
const clean = o => {   // מה שמגיע מקישור: רק יעדים ומקומות שקיימים באתר, ובאורך סביר
  if (!o || o.v !== 1 || !Array.isArray(o.r) || !RX(o.d).length) return null; const seen = new Set();
  const r = o.r.slice(0, 60).filter(x => Array.isArray(x) && typeof x[0] === "string" && x[0].length < 90 && !seen.has(x[0]) && seen.add(x[0]) && info(o.d, x[0])).map(x => [x[0], cut(x[1], 160), /^\d{4}-\d\d-\d\d$/.test(x[2]) ? x[2] : day()]);
  return r.length ? { i: cut(o.i, 14), n: cut(o.n, 24), d: o.d, t: +o.t || 0, r } : null;
};

const st = document.createElement("style"); st.id = "rs-css";
st.textContent = `.rs-d{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.gd-dest:not(.open).acc>.rs-d{display:none}
.rs-d button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}
.rs-d .fr{background:#e8f1e5;border-color:#a9c7a3;color:#22532d}
#rs{position:fixed;inset:0;z-index:2147483000;background:#fdfcfb;color:#3b2716;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;font:16px/1.5 fb,sans-serif;outline:0}
#rs *{box-sizing:border-box;min-width:0}#rs button,#rs input{font:inherit}#rs button,#rs a{cursor:pointer;touch-action:manipulation}
#rs :focus-visible{outline:3px solid #2f6b3a;outline-offset:2px}
#rs .w{max-width:620px;margin:0 auto;padding:calc(10px + env(safe-area-inset-top)) 12px calc(28px + env(safe-area-inset-bottom))}
#rs .tb{position:sticky;top:calc(8px + env(safe-area-inset-top));z-index:3;display:flex;align-items:center;justify-content:space-between;background:#bb4f1d;color:#fff;border-radius:99px;padding:4px 16px 4px 5px;font:800 16px fh,sans-serif}
#rs .tb button{min-height:42px;padding:0 16px;border-radius:99px;border:1px solid #ffffff70;background:#ffffff26;color:#fff;font:700 15px fb,sans-serif}
#rs .bd{margin-top:12px;background:#ffe7cc;border:1px solid #f0cfa8;border-radius:28px;padding:20px 12px 18px;display:grid;gap:12px}
#rs .hd{text-align:center;display:grid;gap:4px;justify-items:center}#rs h1{font:700 28px/1.15 fh,sans-serif;color:#a5431a;margin:0;text-wrap:balance;overflow-wrap:anywhere}#rs h2{font:700 19px/1.3 fh,sans-serif;color:#a5431a;margin:0}#rs p{margin:0;color:#3b2716}
#rs .go{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 24px;border:0;border-radius:99px;background:#a5431a;color:#fff;font-weight:700;text-decoration:none}#rs .go.on{background:#fff;color:#2f6b3a;box-shadow:inset 0 0 0 1.5px #2f6b3a}
#rs .bt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}#rs .go.s{background:#fff;color:#a5431a;box-shadow:inset 0 0 0 1px #d9b48a}
#rs .lk{min-height:44px;border:0;background:none;color:#a5431a;font-weight:700;text-decoration:underline;text-underline-offset:4px;padding:0 8px}
#rs .it,#rs .bx{background:#fff;border:1px solid #ecd9c2;border-radius:16px;padding:12px 14px}#rs .bx{display:grid;gap:10px}
#rs .it{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:start}#rs .it>p{grid-column:1/-1;font-size:16.5px;color:#2e1c12;margin-top:4px;overflow-wrap:anywhere}#rs .it>p.x{font-size:15px;color:#5a4632}
#rs .nm{display:block;width:100%;min-height:44px;margin:-6px 0;padding:6px 0;border:0;background:none;text-align:start;font:600 19px/1.25 fh,sans-serif;color:#3b2716;overflow-wrap:anywhere;text-decoration:underline;text-decoration-color:#d9b48a;text-underline-offset:4px}#rs b.nm{text-decoration:none;min-height:0;margin:0;padding:0}
#rs small{display:block;font-size:14px;color:#6d5341}#rs .nw{display:inline-block;margin-inline-start:8px;background:#2f6b3a;color:#fff;border-radius:99px;padding:1px 10px;font:700 13px/1.5 fb,sans-serif;vertical-align:middle}
#rs .sr{width:46px;height:46px;border-radius:50%;border:1px solid #ecd9c2;background:#fff;font-size:19px;filter:grayscale(1);opacity:.85;padding:0}#rs .sr[aria-pressed=true]{filter:none;opacity:1;background:#fff3c4;border-color:#d9a21b}
#rs input{width:100%;min-height:48px;border:1px solid #d9b48a;border-radius:12px;padding:6px 12px;background:#fff;color:#3b2716;font-size:16px}#rs input::placeholder{color:#7b6852;opacity:1}#rs label{font-weight:700;display:grid;gap:6px}
#rs .it input{grid-column:1/-1;margin-top:6px}
#rs .rs-ch{display:flex;gap:7px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -14px;padding:3px 14px}#rs .rs-ch::-webkit-scrollbar{display:none}#rs .rs-ch button{flex:none;white-space:nowrap;min-height:44px;border:1px solid #f0cfa8;border-radius:99px;padding:4px 14px;background:#fff1de;color:#8f3812;font-weight:700;font-size:15px;text-align:start}
button.rs-b{font:inherit;font-size:13px;border:1px solid #d9c3ad;background:#fff;color:#5f544b;border-radius:999px;padding:4px 11px;min-height:34px;cursor:pointer}.rs-b[aria-pressed=true]{background:#e8f1e5;border-color:#8fb589;color:#22532d;font-weight:600}
.rc-card .rs-b{align-self:flex-start;width:max-content;min-height:40px;padding:4px 14px;margin:4px 0 2px;font-size:14px}
#rs-t{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:2147482000;max-width:420px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#3a2a22;color:#fff;border-radius:16px;padding:8px;padding-inline-start:16px;font:600 15px/1.4 fb,sans-serif;box-shadow:0 6px 22px #0004}
#rs-t[hidden]{display:none}
#rs-t button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:99px;background:#fff;color:#8f3812;font:inherit;font-weight:700;cursor:pointer}
@media print{.rs-d,.rs-b,#rs-t{display:none}}`;
document.head.appendChild(st);

// ---------- המסך ----------
let P = null, mode = "", back = false, last = null;   // P: הדף שמוצג. back: תצוגה מקדימה של הדף שלי
const TB = t => `<div class="tb"><span>המזרח שלנו</span><button type="button" data-r="${t ? "edit" : "close"}">${t || "סגירה"}</button></div>`;
const show = (html, lbl) => {
  let o = $("#rs"); const nw = !o;
  if (nw) { last = document.activeElement; o = document.createElement("div"); o.id = "rs"; o.tabIndex = -1; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); document.body.appendChild(o); document.documentElement.style.overflow = "hidden"; }
  o.setAttribute("aria-label", lbl); const y = o.scrollTop; o.innerHTML = `<div class="w">${html}</div>`; o.scrollTop = y; if (nw) o.focus({ preventScroll: true }); return o;
};
const close = () => { const o = $("#rs"); if (o) o.remove(); document.documentElement.style.overflow = ""; mode = ""; back = false; if (/^#rec=/.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} if (last && last.isConnected) last.focus({ preventScroll: true }); all(); };
const view = () => {
  mode = "view"; const nw = new Set(P.nw || []), done = P.r.every(x => saved(P.d, x[0]));
  show(`${TB(back ? "חזרה לעריכה" : "")}<div class="bd"><div class="hd"><h1>${ttl(P)}</h1><p>${cnt(P.r.length)} · עודכן ${ago(P.r.map(x => x[2]).sort().pop())}</p><div class="bt"><button type="button" class="go ${done ? "on" : ""}" data-r="all">${done ? "הכול שמור אצלכם ✓" : "לשמור הכול אצלי"}</button></div></div>
${P.r.map(x => { const f = info(P.d, x[0]), s = saved(P.d, x[0]); return `<article class="it"><div><button type="button" class="nm" data-r="open" data-k="${esc(x[0])}"><bdi>${esc(f.n)}</bdi>${nw.has(x[0]) ? '<span class="nw">חדש</span>' : ""}</button><small>${esc(f.cat)} · ${ago(x[2])}</small></div><button type="button" class="sr" data-r="star" data-k="${esc(x[0])}" aria-pressed="${s}" aria-label="${s ? "להסיר מהמועדפים" : "לשמור במועדפים"}: ${esc(f.n)}">⭐</button>${x[1] ? `<p>${esc(x[1])}</p>` : f.t ? `<p class="x">${esc(f.t)}</p>` : ""}</article>`; }).join("")}
<div class="hd"><p>מה ששומרים נמצא ב״שמורים״.${back ? "" : ` הדף עצמו נשאר בעמוד של ${esc(P.d)}.`}</p><div class="bt"><button type="button" class="go s" data-r="dest">לעמוד של ${esc(P.d)}</button><button type="button" class="go s" data-r="mine">לפתוח דף המלצות משלי</button></div>${back || !P.i ? "" : '<button type="button" class="lk" data-r="drop">להסיר את הדף הזה</button>'}</div></div>`, "המלצות מחברים");
};

// ---------- הדף שלי ----------
let D = "", q = "", ask = false, url = "";
const mine = d => { const m = me(); return { v: 1, i: m.i, n: m.n, d, t: (m.d[d] || {}).t || 0, r: ((m.d[d] || {}).r || []).filter(x => info(d, x[0])) }; };
const put = (d, r) => { const m = me(); if (r.length) m.d[d] = { t: Date.now(), r }; else delete m.d[d]; wr(KM, m); };
const pool = () => {
  const have = new Set(mine(D).r.map(x => x[0])), M = H().data.marks, L = [];
  const dd = $$(".gd-dest").find(x => (($(".gd-dest-head h3", x) || {}).textContent || "").trim() === D);
  const lo = new Set([...Object.values(M).filter(v => v && !v.r && v.d === D && v.n).map(v => v.n), ...(dd ? $$(".gd-lodge:not(.ml-card) h4", dd).map(h => cut(h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.nodeValue : h.textContent, 85)) : [])]);
  RX(D).forEach(r => L.push([r.id, r.n, CN[r.cat] || r.cat])); lo.forEach(n => n && L.push(["l:" + n, n, "לינה"]));
  const F = L.filter(x => !have.has(x[0])), s = q.trim().toLowerCase();
  return s ? F.filter(x => (x[1] + " " + x[2]).toLowerCase().includes(s)).slice(0, 12) : F.map((x, i) => [x, saved(D, x[0]) ? 0 : 1, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 8).map(x => x[0]);
};
const chips = () => { const L = pool(); return L.length ? L.map(x => `<button type="button" data-r="add" data-k="${esc(x[0])}">＋ <bdi>${esc(x[1])}</bdi></button>`).join("") : `<p>${q.trim() ? "לא מצאנו מקום כזה באתר." : "הוספתם את כל המקומות."}</p>`; };
let un = 0;
const link = async () => {   // הקישור מוכן מראש, כדי שהלחיצה תפתח את וואטסאפ מיד
  const p = mine(D), n = ++un; url = ""; const a = $("#rs .wa"); if (!p.r.length || !a) return;
  const u = base() + "#rec=" + await window.__jy.pack(p); if (n !== un) return; url = u;
  const b = $("#rs .wa"); if (b) b.href = "https://wa.me/?text=" + encodeURIComponent(`ההמלצות שלי ל${D}, כולל טיפים. אפשר לשמור מה שאהבתם:\n${u}`);
};
const edit = () => {
  mode = "edit"; const p = mine(D), ok = p.r.length;
  show(`${TB("")}<div class="bd"><div class="hd"><h1>ההמלצות שלי ל${esc(D)}</h1><p>${ok ? cnt(ok) : "בוחרים מה היה שווה, ושולחים לחברים בקישור אחד."}</p>
${ok ? `<div class="bt"><a class="go wa" target="_blank" rel="noopener">לשלוח בוואטסאפ</a><button type="button" class="go s" data-r="copy">להעתיק קישור</button></div><button type="button" class="lk" data-r="see">לראות מה החברים יראו</button><p id="rs-m" role="status"></p>` : ""}</div>
<div class="bx"><h2>מה היה שווה?</h2><input id="rs-q" type="search" value="${esc(q)}" placeholder="חיפוש: שם או סוג, למשל בית קפה" aria-label="חיפוש מקום ב${esc(D)}" autocomplete="off"><div class="rs-ch">${chips()}</div></div>
${p.r.map(x => { const f = info(D, x[0]); return `<article class="it"><div><b class="nm"><bdi>${esc(f.n)}</bdi></b><small>${esc(f.cat)}</small></div><button type="button" class="lk" data-r="del" data-k="${esc(x[0])}" aria-label="להסיר את ${esc(f.n)}">להסיר</button><input data-tip="${esc(x[0])}" maxlength="160" value="${esc(x[1])}" placeholder="למה שווה? משפט אחד, לא חובה" aria-label="טיפ על ${esc(f.n)}" autocomplete="off"></article>`; }).join("")}
${ok ? `<div class="bx"><label>השם שיופיע בראש הדף<input id="rs-n" maxlength="24" value="${esc(me().n)}" placeholder="שם פרטי, לא חובה" autocomplete="given-name"></label><p>הוספתם מקומות אחרי ששלחתם? שולחים את הקישור שוב, והחדשים יסומנו אצל החברים.</p></div>` : ""}</div>`, "ההמלצות שלי");
  link();
};
const openMine = d => { D = d; q = ""; back = false; const o = $("#rs"); if (o) o.scrollTop = 0; edit(); };

// ---------- פתיחת קישור ----------
const fkey = p => p.i + "|" + p.d;
const fromHash = async () => {
  const h = location.hash; if (!/^#rec=[01][A-Za-z0-9_-]+$/.test(h)) return false;
  let p = null; try { p = clean(await window.__jy.unpack(h.slice(5))); } catch (e) {}
  back = false;
  if (!p) { mode = "bad"; show(`${TB("")}<div class="bd"><div class="hd"><h1>הקישור לא נפתח</h1><p>נראה שהוא נקטע בדרך. אפשר לבקש ששולחים אותו שוב.</p><div class="bt"><button type="button" class="go" data-r="close">לאתר</button></div></div></div>`, "הקישור לא נפתח"); return true; }
  if (p.i && p.i !== me().i) {
    const F = rd(KF, {}), o = F[fkey(p)];
    if (o && o.t >= p.t) p = o; else { if (o) { const was = new Set(o.r.map(x => x[0])); p.nw = p.r.map(x => x[0]).filter(k => !was.has(k)); } F[fkey(p)] = p; wr(KF, F); }
  }
  P = p; view(); $("#rs").scrollTop = 0; return true;
};

document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-r]"); if (!t || !t.closest("#rs,.rs-d,#rs-t") && !t.matches(".rs-b")) return; e.stopPropagation();
  const a = t.dataset.r, k = t.dataset.k;
  if (a === "tog") {
    const d = t.dataset.d, L = mine(d).r, on = !L.some(x => x[0] === k); put(d, on ? [[k, "", day()], ...L] : L.filter(x => x[0] !== k)); all();
    return toast(on ? "נוסף להמלצות שלי" : "ירד מההמלצות שלי", on ? d : "");
  }
  if (a === "me") { toast(""); return openMine(t.dataset.d); }
  if (a === "fr") { P = rd(KF, {})[k]; if (P) { back = false; view(); } return; }
  if (a === "close") return close();
  if (a === "edit") return edit();
  if (a === "mine") return openMine(P.d);
  if (a === "star") { const x = P.r.find(y => y[0] === k); keep(P, x, !saved(P.d, k)); view(); const b = $(`#rs .sr[data-k="${CSS.escape(k)}"]`); if (b) b.focus({ preventScroll: true }); return; }
  if (a === "all") { P.r.forEach(x => { if (!saved(P.d, x[0])) keep(P, x, true); }); return view(); }
  if (a === "open" || a === "dest") { const c = H().ctryOf(P.d); last = null; close(); if (a === "dest") H().goDest(c, P.d); else if (k.startsWith("l:")) H().goLodge(c, P.d, k.slice(2)); else H().goRec(c, P.d, k); return; }
  if (a === "drop") { const F = rd(KF, {}); delete F[fkey(P)]; wr(KF, F); return close(); }
  if (a === "add") { const r = mine(D).r; r.unshift([k, "", day()]); put(D, r); q = ""; edit(); const i = $(`#rs [data-tip="${CSS.escape(k)}"]`); if (i) i.focus(); return; }
  if (a === "del") { put(D, mine(D).r.filter(x => x[0] !== k)); return edit(); }
  if (a === "see") { P = mine(D); back = true; view(); $("#rs").scrollTop = 0; return; }
  if (a === "copy") { const m = $("#rs-m"); let ok = false; if (!url) await link(); try { await navigator.clipboard.writeText(url); ok = true; } catch (er) {} if (m) { m.textContent = ok ? "הקישור הועתק ✓" : "לא הצלחנו להעתיק. אפשר לשלוח בוואטסאפ."; } }
}, true);
document.addEventListener("input", e => {
  const t = e.target; if (!t.closest || !t.closest("#rs")) return;
  if (t.id === "rs-q") { q = t.value; { const c = $("#rs .rs-ch"); c.innerHTML = chips(); c.scrollLeft = 0; }; }
  else if (t.id === "rs-n") { const m = me(); m.n = cut(t.value, 24); wr(KM, m); link(); }
  else if (t.dataset.tip) { const r = mine(D).r, x = r.find(y => y[0] === t.dataset.tip); if (x) { x[1] = cut(t.value, 160); put(D, r); link(); } }
});
document.addEventListener("keydown", e => {
  const o = $("#rs"); if (!o) return;
  if (e.key === "Escape") { e.stopPropagation(); return back ? edit() : close(); }
  if (e.key === "Tab") { const L = $$("button,a[href],input", o); if (!L.length) return; const f = L[0], z = L[L.length - 1], c = document.activeElement; if (e.shiftKey && (c === f || c === o)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && c === z) { e.preventDefault(); f.focus(); } }
}, true);
addEventListener("hashchange", () => { fromHash(); });

// ---------- השורה בעמוד היעד ----------
const row = d => {
  const j = $(":scope>.wy-j", d), rc = $(":scope>details.rc", d); if (!j || !rc) return; const k = rc.dataset.k; if (!RX(k).length) return;
  const at = $(":scope>.tp", d) || j; let r = $(":scope>.rs-d", d); if (!r) { r = document.createElement("div"); r.className = "rs-d"; }
  const n = mine(k).r.length, h = Object.entries(rd(KF, {})).filter(([, p]) => p && p.d === k).map(([i, p]) => `<button type="button" class="fr" data-r="fr" data-k="${esc(i)}">${p.n ? "ההמלצות של " + esc(p.n) : "המלצות שקיבלתם"}</button>`).join("") + `<button type="button" data-r="me" data-d="${esc(k)}">${n ? `ההמלצות שלי (${n})` : "הייתם כאן? להמליץ לחברים"}</button>`;
  if (r.dataset.h !== h) { r.dataset.h = h; r.innerHTML = h; } if (at.nextElementSibling !== r) at.after(r);
};
// כפתור בכל כרטיס: בלינות ליד ⭐ ו־✅, ובמקומות בתוך הכרטיס הפתוח
let MY = new Set();
const btn = (box, before, d, k, n) => {
  let b = $(":scope>.rs-b", box); if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "rs-b"; b.dataset.r = "tog"; if (before) before.before(b); else box.append(b); }
  const on = String(MY.has(k)); if (b.dataset.k === k && b.getAttribute("aria-pressed") === on) return;
  b.dataset.k = k; b.dataset.d = d; b.setAttribute("aria-pressed", on); b.textContent = on === "true" ? "💌 בהמלצות שלי ✓" : "💌 להמלצות שלי";
  b.setAttribute("aria-label", (on === "true" ? "להסיר מההמלצות שלי: " : "להוסיף להמלצות שלי: ") + n);
};
const cards = e => {
  const rc = $(":scope>details.rc", e), d = rc && rc.dataset.k; if (!d || !RX(d).length) return; MY = new Set(mine(d).r.map(x => x[0]));
  $$(".gd-lodge:not(.ml-card)>.hm2-mk", e).forEach(m => { const h = $("h4", m.parentElement); if (!h) return; const n = cut(h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.nodeValue : h.textContent, 85); if (n) btn(m, null, d, "l:" + n, n); });
  $$(".rc-card[data-id]", rc).forEach(c => { const i = $(":scope>.rc-in", c), l = i && $(":scope>.rc-links", i), f = info(d, c.dataset.id); if (l && f) btn(i, l, d, c.dataset.id, f.n); });
};
let tt = 0;
const toast = (m, d) => {
  clearTimeout(tt); let o = $("#rs-t"); if (!o) { if (!m) return; o = document.createElement("div"); o.id = "rs-t"; o.setAttribute("role", "status"); document.body.appendChild(o); }
  o.hidden = !m; if (!m) return;
  o.innerHTML = `<span>${m}</span>${d ? `<button type="button" data-r="me" data-d="${esc(d)}">לפתוח ולשלוח</button>` : ""}`; tt = window.setTimeout(() => toast(""), 4500);
};
const all = () => $$(".gd-dest").forEach(e => { row(e); cards(e); });
window.__shr = { openMine, fromHash };
let t = 0; new MutationObserver(m => { if (m.every(x => x.target.closest && x.target.closest("#rs,.rs-d,.rs-b,#rs-t"))) return; if (!t) t = setTimeout(() => { t = 0; all(); }, 90); }).observe(document.body, { subtree: true, childList: true });
all(); await fromHash();
return "share ok";
