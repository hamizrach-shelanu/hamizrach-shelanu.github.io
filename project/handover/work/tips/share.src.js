// "ההמלצות שלי" (28.12.2026): דף המלצות אישי לכל יעד, שנשלח לחברים בקישור. בלי הרשמה.
// הקישור מתעדכן לבד: אחרי השליחה הדף נשמר מוצפן ב־Firestore, ומפתח הפענוח נמצא רק בקישור. עותק של הרשימה נמצא גם בקישור עצמו, למקרה שאין חיבור.
// קישור אחד לכל ההמלצות: דף נוסף ("*") שמכיל רק את שמות היעדים ואת המזהים של הרשימות שלהם.
// מי שפותח קישור שומר מקומות ב⭐ למועדפים שלו, והדף נשאר אצלו בעמוד היעד. מה שנוסף מאז הביקור הקודם מסומן "חדש".
if (window.__shr) return "share again";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// מפתחות שמתחילים ב־"t." נשארים אישיים בטלפון הזה, ולא מתערבבים עם טיול משותף
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const KM = "t.me.recs", KF = "t.me.friends", KG = "t.me.all";
const me = () => { const m = rd(KM, null) || { i: Math.random().toString(36).slice(2, 12), n: "", d: {} }; if (!m.d) m.d = {}; return m; };
const RX = d => (window.__RECS || {})[d] || [], H = () => window.__hm2;
const CN = { "חוף": "חוף וטבע", "אטרקציה": "מה עושים", "מקום ליד": "יום טיול", "מסעדה": "אוכל", "ספא": "עיסוי וספא", "כושר": "כושר ויוגה" };
const COL = { "אטרקציה": "#b45309", "חוף": "#0e7490", "מקום ליד": "#4d7c0f", "בית קפה": "#7a5230", "מסעדה": "#c2410c", "שוק": "#be185d", "ספא": "#0f766e", "סדנה": "#7c3aed", "כושר": "#2563eb" };
const GT = { "אטרקציה": "מה עושים", "בית קפה": "בתי קפה", "מסעדה": "איפה אוכלים", "שוק": "שווקים", "סדנה": "סדנאות", "מקום ליד": "ימי טיול" };
const cut = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
// מקום שלא נמצא באתר: "x:סוג:שם". קישור רק למפות, כדי שדרך רשימה של מישהו לא יגיעו לאתרים אחרים
const XC = [["מסעדה", "איפה אוכלים"], ["בית קפה", "בית קפה"], ["אטרקציה", "מה עושים"], ["חוף", "חוף וטבע"], ["לינה", "איפה לישון"], ["קניות", "קניות"], ["ספא", "עיסוי וספא"], ["מקום ליד", "יום טיול"]];
const mapU = u => { try { const x = new URL(String(u || "").trim()), h = x.hostname; return x.protocol === "https:" && x.href.length < 500 && (h === "maps.app.goo.gl" || h === "maps.google.com" || h === "maps.apple.com" || /^(www\.)?google\.(com|co\.il|co\.th)$/.test(h) && /^\/maps/.test(x.pathname) || h === "goo.gl" && /^\/maps/.test(x.pathname)) ? x.href : ""; } catch (e) { return ""; } };
const infoX = (d, id) => { const m = /^x:([^:]+):(.+)$/.exec(id), c = m && XC.find(y => y[0] === m[1]); return c ? { n: m[2], cat: c[1], raw: c[0], l: c[0] === "לינה" ? 1 : 0, x: 1, u: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(m[2] + " " + d) } : null; };
const info = (d, id) => { if (id.startsWith("x:")) return infoX(d, id); if (id.startsWith("l:")) return { n: id.slice(2), cat: "לינה", l: 1 }; const r = RX(d).find(x => x.id === id); return r ? { n: r.n, cat: CN[r.cat] || r.cat, raw: r.cat, t: r.d, u: r.u, id: r.id, m: r.m } : null; };
const rate = f => { const v = (window.__RVD || {})[f.id], m = v && v[0] ? v : (/(\d\.\d)\D{1,4}([\d,]+)/.exec(f.m || "") || []).slice(1); return m[0] ? `⭐ ${m[0]} · ${(+String(m[1]).replace(/,/g, "")).toLocaleString("en-US")} ביקורות` : ""; };
const groups = p => {   // לפי סוג, בסדר קבוע. לינות בסוף
  const G = new Map(), O = Object.keys(COL); p.r.forEach(x => { const f = info(p.d, x[0]), k = f.l ? "לינה" : f.raw; if (!G.has(k)) G.set(k, []); G.get(k).push([x, f.x && x[3] ? { ...f, u: x[3] } : f]); });
  const at = k => k === "לינה" ? 99 : O.includes(k) ? O.indexOf(k) : 50; return [...G].sort((a, b) => at(a[0]) - at(b[0])).map(([k, L]) => ({ t: k === "לינה" ? "איפה לישון" : GT[k] || CN[k] || k, c: COL[k] || "#7a2a10", L }));
};
const msg = (p, u) => {   // ההודעה בוואטסאפ: לפי סוג, שורה לכל מקום, והקישור בסוף
  const R0 = "\u200f"; let n = 0; const G = groups(p).map(g => { const L = g.L.slice(0, Math.max(0, 14 - n)); n += L.length; return L.length ? `${R0}*${g.t}*\n` + L.map(([x, f]) => `${R0}• ${f.n}${x[1] ? ": " + x[1] : ""}`).join("\n") : ""; }).filter(Boolean);
  return `${R0}*${p.n ? `ההמלצות של ${p.n} ל${p.d}` : `ההמלצות שלי ל${p.d}`}* 💌\n\n${G.join("\n\n")}${p.r.length > n ? `\n\n${R0}ועוד ${p.r.length - n} בקישור` : ""}\n\n${R0}מפה, פרטים ושמירה של מה שאהבתם:\n${u}`;
};
const day = () => { const x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const ago = s => { const n = Math.round((Date.parse(day()) - Date.parse(s)) / 864e5); return !(n > 0) ? "היום" : n === 1 ? "אתמול" : n < 7 ? `לפני ${n} ימים` : n < 14 ? "לפני שבוע" : n < 31 ? `לפני ${Math.floor(n / 7)} שבועות` : (([y, m, x]) => `${+x}.${+m}.${y}`)(s.split("-")); };
const dst = n => n === 1 ? "יעד אחד" : n + " יעדים";
const cnt = n => n === 1 ? "המלצה אחת" : n + " המלצות";
const nameOf = s => cut(cut(s, 40).replace(/^(?:ה?המלצות\s+)?של\s+|^ה?המלצות(?:\s+שלי)?(?:\s+|$)/, ""), 24);   // גם מי שכותב "ההמלצות של נועה" מקבל כותרת תקינה
const ttl = p => p.n ? `${esc(p.d)}, ההמלצות של ${esc(p.n)}` : `${esc(p.d)}, המלצות ממטיילים`;
const base = () => /^(localhost|127\.)/.test(location.hostname) ? location.origin + "/" : "https://hamizrach-shelanu.github.io/";
const mkey = (d, id) => id.startsWith("l:") ? d + "|" + id.slice(2) : "r|" + d + "|" + id;
const saved = (d, id) => !!(H().data.marks[mkey(d, id)] || {}).fav;
const keep = (p, x, on) => {
  const M = H().data.marks, k = mkey(p.d, x[0]), f = info(p.d, x[0]);
  if (on) M[k] = Object.assign({ d: p.d, n: f.n }, f.l && !f.x ? {} : { r: 1, id: x[0], cat: f.cat, c: H().ctryOf(p.d) }, f.x ? { u: mapU(x[3]) || f.u } : {}, M[k], { fav: 1 }, x[1] ? { by: p.n, tip: x[1] } : {});
  else if (M[k]) { M[k].fav = 0; if (!M[k].bk) delete M[k]; }
  H().setDates({});   // שומר ומרענן
};
const clean = o => {   // מה שמגיע מקישור: רק יעדים ומקומות שקיימים באתר, ובאורך סביר
  if (!o || o.v !== 1 || !Array.isArray(o.r) || !RX(o.d).length) return null; const live = /^[A-Za-z0-9_-]{22}$/.test(o.s || ""); const seen = new Set();
  const r = o.r.slice(0, 60).filter(x => Array.isArray(x) && typeof x[0] === "string" && x[0].length < 90 && !seen.has(x[0]) && seen.add(x[0]) && info(o.d, x[0])).map(x => [x[0], cut(x[1], 160), /^\d{4}-\d\d-\d\d$/.test(x[2]) ? x[2] : day(), ...(x[0].startsWith("x:") && mapU(x[3]) ? [mapU(x[3])] : [])]);
  return r.length || live ? { i: cut(o.i, 14), n: nameOf(o.n), d: o.d, t: +o.t || 0, r, ...(live ? { s: o.s } : {}) } : null;
};

const ID = /^[A-Za-z0-9_-]{22}$/;
const cleanA = o => {
  if (!o || o.v !== 1 || !Array.isArray(o.L) || !ID.test(o.s || "")) return null; const was = new Set();
  return { all: 1, i: cut(o.i, 14), n: nameOf(o.n), t: +o.t || 0, s: o.s, L: o.L.slice(0, 80).filter(x => Array.isArray(x) && typeof x[0] === "string" && RX(x[0]).length && ID.test(x[1] || "") && !was.has(x[0]) && was.add(x[0])).map(x => [x[0], x[1]]) };
};

// ---------- הדף המעודכן: מוצפן, וחתום כך שרק הטלפון שיצר אותו יכול לשנות ----------
const API = "https://firestore.googleapis.com/v1/projects/hamizrach-trips/databases/(default)/documents/trips/", AK = "AIzaSyBgybWnqI3FslCJ4ZjbL8m3GXotS8kfijQ";
const LIVE = /^(localhost|127\.)/.test(location.hostname) || location.hostname === "hamizrach-shelanu.github.io";
const te = new TextEncoder(), C = window.crypto && crypto.subtle, EC = { name: "ECDSA", namedCurve: "P-256" }, SG = { name: "ECDSA", hash: "SHA-256" };
const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), unb = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
const b64u = u => b64(u).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha = async x => new Uint8Array(await C.digest("SHA-256", typeof x === "string" ? te.encode(x) : x)), hex = u => [...u].map(x => x.toString(16).padStart(2, "0")).join("");
const place = async s => ({ u: API + hex(await sha("rec-id|" + s)) + "/k/k" + hex(await sha("rec-doc|" + s)).slice(0, 31), k: await C.importKey("raw", await sha("rec-key|" + s), "AES-GCM", false, ["encrypt", "decrypt"]) });
const pull = async s => {   // הגרסה האחרונה של הדף, או null
  if (!LIVE || !C || !s) return null;
  const { u, k } = await place(s), q = await fetch(u + "?key=" + AK, { cache: "no-store" }); if (!q.ok) return null;
  const c = unb((await q.json()).fields.c.stringValue), o = JSON.parse(new TextDecoder().decode(await C.decrypt({ name: "AES-GCM", iv: c.slice(0, 12) }, k, c.slice(12))));
  const pub = unb(o.k); if (b64u((await sha(pub)).slice(0, 16)) !== s) return null;
  if (!await C.verify(SG, await C.importKey("raw", pub, EC, false, ["verify"]), unb(o.g), te.encode(o.p))) return null;
  const j = JSON.parse(o.p), p = j && j.all ? cleanA(j) : clean(j); return p && p.s === s ? p : null;
};
const ent = (m, d) => d === "*" ? m.a : m.d[d];
const ensure = async d => {   // מפתח קבוע לכל דף, נוצר פעם אחת בטלפון הזה
  let m = me(); if ((ent(m, d) || {}).s || !C) return;
  const kp = await C.generateKey(EC, true, ["sign", "verify"]), j = await C.exportKey("jwk", kp.privateKey), pub = await C.exportKey("raw", kp.publicKey), id = b64u((await sha(pub)).slice(0, 16));
  m = me(); if (d === "*" && !m.a) m.a = {}; const e = ent(m, d); if (!e || e.s) return; e.t = e.t || Date.now(); Object.assign(e, { s: id, j, k: b64(pub) }); wr(KM, m);
};
let upT = {}, upB = {};
const say = d => { const o = $("#rs-u"); if (!o || D !== d) return; const e = me().d[d] || {}; if (e.up >= e.t && url.length > 80) link(); o.textContent = !e.sh ? "" : e.up >= e.t ? "הקישור ששלחתם מעודכן ✓" : upB[d] ? "מעדכנים את הקישור…" : "הקישור יתעדכן כשיהיה חיבור לאינטרנט."; };
const push = async d => {
  window.clearTimeout(upT[d]); upT[d] = 0; const e = ent(me(), d); if (!LIVE || !C || !e || !e.s || e.up >= e.t) return say(d);
  if (upB[d]) { upT[d] = window.setTimeout(() => push(d), 1500); return; }
  upB[d] = 1; say(d);
  try {
    const t = e.t, p = JSON.stringify(d === "*" ? mineA() : mine(d)), key = await C.importKey("jwk", e.j, EC, false, ["sign"]), g = b64(await C.sign(SG, key, te.encode(p))), { u, k } = await place(e.s);
    const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await C.encrypt({ name: "AES-GCM", iv }, k, te.encode(JSON.stringify({ p, k: e.k, g })))), c = new Uint8Array(12 + ct.length); c.set(iv); c.set(ct, 12);
    const q = await fetch(u + "?key=" + AK, { method: "PATCH", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: { c: { stringValue: b64(c) }, t: { integerValue: String(t) } } }) });
    if (!q.ok) throw 0; const m = me(); if (ent(m, d)) { ent(m, d).up = t; wr(KM, m); }
  } catch (er) {}
  upB[d] = 0; say(d);
};
const soon = d => { if (!(ent(me(), d) || {}).s) return; window.clearTimeout(upT[d]); upT[d] = window.setTimeout(() => push(d), 1200); };
const shared = async d => { await ensure(d); const m = me(); if (!m.d[d]) return; if (!m.d[d].sh) { m.d[d].sh = 1; wr(KM, m); } push(d); };
const flush = () => { Object.keys(me().d).forEach(d => { if (me().d[d].s) push(d); }); if (me().a) { root(); push("*"); } };
// הדף של הכול: מתעדכן כשנוסף יעד, כשיעד התרוקן או כשהשם משתנה
const full = m => Object.keys(m.d).filter(d => RX(d).length && mine(d).r.length);
const mineA = () => { const m = me(), a = m.a || {}; return { v: 1, all: 1, i: m.i, n: nameOf(m.n), t: a.t || 0, s: a.s, L: full(m).filter(d => m.d[d].s).map(d => [d, m.d[d].s]) }; };
const root = async () => {
  if (!(me().a || {}).s) return; for (const d of full(me())) if (!me().d[d].s) { await ensure(d); push(d); }
  const m = me(), a = mineA(), g = JSON.stringify([a.n, a.L]); if (m.a.g === g) return; m.a.g = g; m.a.t = Math.max(Date.now(), (m.a.t || 0) + 1); wr(KM, m); soon("*");
};
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") Object.keys(upT).forEach(d => { if (upT[d]) push(d); }); });
addEventListener("online", flush);

// דפים של חברים: ממזגים גרסה חדשה וזוכרים מה עוד לא ראיתם
const take = p => {
  const F = rd(KF, {}), i = p.i + "|" + p.d, o = F[i]; let x = p;
  if (o && o.t >= p.t) { x = o; if (p.s && !o.s) x.s = p.s; } else if (o) { const was = new Set(o.r.map(y => y[0])), now = new Set(p.r.map(y => y[0])); x.nw = [...(o.nw || []).filter(k => now.has(k)), ...p.r.map(y => y[0]).filter(k => !was.has(k))]; if (!p.s && o.s) x.s = o.s; }
  if (o && o !== x) { if (o.f) x.f = 1; if (o.c) x.c = o.c; }
  F[i] = x; wr(KF, F); return x;
};
const seen = p => { const F = rd(KF, {}), i = p.i + "|" + p.d; if (F[i] && (F[i].nw || []).length) { F[i].nw = []; wr(KF, F); } };
const wait = (p, ms) => Promise.race([p.catch(() => null), new Promise(z => window.setTimeout(() => z(undefined), ms))]);
// רשימות שעוקבים אחריהן: בודקים בכל כניסה לאתר, בחזרה אליו וכל כמה דקות. הודעה רק על מה שנוסף עכשיו
const news = () => Object.values(rd(KF, {})).reduce((n, p) => n + (p && p.f ? (p.nw || []).length : 0), 0);
let busy = false;
// כל ההמלצות של חבר: שומרים את רשימת היעדים, ומושכים כל רשימה. מחזיר מה נוסף
const syncA = async (n, got = []) => {
  const G = rd(KG, {}), g0 = G[n.i], o = g0 && !g0.n0 ? g0 : null; if (!o || n.t >= o.t) G[n.i] = { ...n, f: o ? o.f : 0 }; if (G[n.i].f || !o) G[n.i].c = Date.now(); wr(KG, G);
  if (o && n.t > o.t) { const F = rd(KF, {}), on = new Set(n.L.map(x => x[0])), X = o.L.filter(([d]) => !on.has(d)); if (X.length) { X.forEach(([d]) => delete F[n.i + "|" + d]); wr(KF, F); } }   // יעד שהשולח רוקן
  await Promise.all(G[n.i].L.map(async ([d, z]) => {
    const p = await wait(pull(z), 8000); if (!p || p.all || p.i !== n.i || p.d !== d) return; const k = fkey(p), h = rd(KF, {})[k]; take(p); const F = rd(KF, {}), a = rd(KG, {})[n.i] || {}; F[k].c = Date.now();
    if (!h) { if (a.f) F[k].f = 1; if (o) { F[k].nw = p.r.map(x => x[0]); if (a.f && p.r.length) got.push([k, p, p.r.length, 1]); } }
    else if (h.f) { const w = new Set(h.r.map(x => x[0])), q = p.r.filter(x => !w.has(x[0])).length; if (q) got.push([k, p, q]); }
    wr(KF, F);
  })); return got;
};
const fresh = async () => {
  if (busy || document.visibilityState === "hidden") return; busy = true; const got = [];
  try {
    for (const a of Object.values(rd(KG, {})).filter(a => a && a.f).slice(0, 12)) {
      if (Date.now() - (a.c || 0) < 9e4) continue; const n = await wait(pull(a.s), 8000); if (n === undefined) break;
      if (n && n.all && n.i === a.i && rd(KG, {})[a.i]) await syncA(n, got);
    }
    const Q = Object.entries(rd(KF, {})).filter(([, p]) => p && p.f && p.s && Date.now() - (p.c || 0) >= 9e4).slice(0, 40);
    for (let z = 0; z < Q.length; z += 5) await Promise.all(Q.slice(z, z + 5).map(async ([i, p]) => {
      const n = await wait(pull(p.s), 8000); if (n === undefined) return;
      if (n && n.i === p.i && n.d === p.d && rd(KF, {})[i]) { const was = new Set(p.r.map(x => x[0])); take(n); const k = n.r.filter(x => !was.has(x[0])).length; if (k) got.push([i, n, k]); }
      const F = rd(KF, {}); if (F[i]) { F[i].c = Date.now(); wr(KF, F); }
    }));
  } catch (e) {}
  busy = false; if (!got.length) return; if (!$("#rs")) all(); else if (mode === "hub") { const h = $("#rs .rs-h"); if (h) h.innerHTML = hubH(); }
  const [i, p, k, z] = got[0], by = p.n ? ` של ${esc(p.n)}` : "";
  if (got.length > 1) toast(`יש המלצות חדשות ב־${got.length} רשימות שאתם עוקבים אחריהן`, "", "", 1); else toast(z ? `יעד חדש בהמלצות${by}: ${esc(p.d)}` : `${k === 1 ? "נוספה המלצה" : `נוספו ${k} המלצות`} ל${esc(p.d)}${by ? ` ברשימה${by}` : ""}`, "", i);
};
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") window.setTimeout(fresh, 800); });
window.setInterval(fresh, 3e5);

const st = document.createElement("style"); st.id = "rs-css";
st.textContent = `.rs-d{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.gd-dest:not(.open).acc>.rs-d{display:none}
.rs-d button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}
.rs-h{display:grid;gap:10px;font-size:16px;color:#3b2716}.rs-h .hb{background:#fff;border:1px solid #ecd9c2;border-radius:16px;padding:12px 14px;display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center}
.rs-h .hb b{display:block;font:700 18px/1.3 fh,sans-serif}.rs-h .hb small{font-size:14px;color:#6d5341}.rs-h .hb p{grid-column:1/-1;order:3;margin:0;font-size:15px;color:#5a4632;overflow-wrap:anywhere}
.rs-h .hb button{min-height:44px;padding:0 16px;border:0;border-radius:99px;background:#a5431a;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.rs-h .hc{display:grid;gap:10px}.rs-h .hc[hidden]{display:none}.rs-h .hx{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#f6dcc0;border-radius:99px;padding:4px}
.rs-h .hx button{min-height:44px;border:0;border-radius:99px;background:none;color:#5a3a22;font:inherit;font-weight:700;cursor:pointer}.rs-h .hx [aria-pressed=true]{background:#a5431a;color:#fff}
.rs-h .hf{display:grid;grid-template-columns:1fr auto 14px;gap:2px 10px;align-items:center;width:100%;min-height:68px;padding:11px 16px;text-align:start;background:#fff;border:1px solid #ecd9c2;border-radius:16px;color:#3b2716;font:inherit;cursor:pointer}
.rs-h .hf b{font:700 18px/1.3 fh,sans-serif;grid-column:1}.rs-h .hf span{grid-column:1;font-size:15px;color:#5a4632;overflow-wrap:anywhere}.rs-h .hf em{grid-column:2;grid-row:1/3;font-style:normal;font-size:13.5px;font-weight:700;background:#2c6b40;color:#fff;border-radius:99px;padding:3px 10px}.rs-h .hf i{grid-column:3;grid-row:1/3;font-style:normal;font-size:22px;color:#a5431a}
.rs-h .ha{min-height:50px;border:0;border-radius:99px;background:#a5431a;color:#fff;font:inherit;font-weight:700;cursor:pointer;padding:0 18px}#rs [aria-disabled=true]{opacity:.55}
#rs .xf{display:grid;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #ecd9c2}#rs .xf label{display:grid;gap:4px;font-weight:700}#rs .xf select{width:100%;min-height:48px;border:1px solid #d9b48a;border-radius:12px;background:#fff;color:#3b2716;font:inherit;padding:0 12px}#rs-xe{color:#a02318;font-weight:700}#rs-xe:empty{display:none}
.rs-h .hf strong{color:#22532d}#rs .fw{font-size:15px;margin-top:10px}#rs .bt [aria-pressed=true]{background:#e8f1e5;box-shadow:inset 0 0 0 1px #8fb589;color:#22532d}
.rs-h h4{margin:10px 2px 0;font:700 18px fh,sans-serif;color:#a5431a}.rs-h .hp{margin:0;line-height:1.5}.rs-h .hs{display:grid;gap:6px;font-weight:700}.rs-h select{width:100%;min-height:48px;border:1px solid #d9b48a;border-radius:12px;background:#fff;color:#3b2716;font:inherit;font-size:16px;padding:0 12px}
.rs-d [aria-busy=true],.rs-h [aria-busy=true]{opacity:.55}.rs-d .fr{background:#e8f1e5;border-color:#a9c7a3;color:#22532d}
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
#rs .ct{display:flex;align-items:center;gap:9px;margin:10px 4px -2px;font-size:20px}#rs .ct::before{content:"";width:12px;height:12px;border-radius:50%;background:var(--c)}#rs .ct span{font:400 15px fb,sans-serif;color:#6d5341}
#rs .it.v{padding:14px 16px 6px;border-inline-start:4px solid var(--c)}#rs .it.v .nm{text-decoration:none}#rs .it.v>p{margin-top:6px}
#rs .it.v>p.q{background:#fff3e3;border-radius:4px 14px 14px 14px;padding:9px 13px;margin-top:9px}#rs .q b{color:#8f3812}
#rs .ls{grid-column:1/-1;display:flex;gap:18px;margin-top:4px}#rs .ls>*{display:inline-flex;align-items:center;min-height:44px;border:0;background:none;padding:0;color:#a5431a;font-weight:700;font-size:15px;text-decoration:none}
#rs .sr{width:46px;height:46px;border-radius:50%;border:1px solid #ecd9c2;background:#fff;font-size:19px;filter:grayscale(1);opacity:.85;padding:0}#rs .sr[aria-pressed=true]{filter:none;opacity:1;background:#fff3c4;border-color:#d9a21b}
#rs input{width:100%;min-height:48px;border:1px solid #d9b48a;border-radius:12px;padding:6px 12px;background:#fff;color:#3b2716;font-size:16px}#rs input::placeholder{color:#7b6852;opacity:1}#rs label{font-weight:700;display:grid;gap:6px}
#rs .it input{grid-column:1/-1;margin-top:6px}
#rs .rs-ch{display:flex;gap:7px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -14px;padding:3px 14px}#rs .rs-ch::-webkit-scrollbar{display:none}#rs .rs-ch button{flex:none;white-space:nowrap;min-height:44px;border:1px solid #f0cfa8;border-radius:99px;padding:4px 14px;background:#fff1de;color:#8f3812;font-weight:700;font-size:15px;text-align:start}
button.rs-b{font:inherit;font-size:13px;border:1px solid #d9c3ad;background:#fff;color:#5f544b;border-radius:999px;padding:4px 11px;min-height:34px;cursor:pointer}.rs-b[aria-pressed=true]{background:#e8f1e5;border-color:#8fb589;color:#22532d;font-weight:600}
.rc-card .rs-b{align-self:flex-start;width:max-content;min-height:40px;padding:4px 14px;margin:4px 0 2px;font-size:14px}
#rs-t{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:2147482000;max-width:420px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:10px;background:#3a2a22;color:#fff;border-radius:16px;padding:8px;padding-inline-start:16px;font:600 15px/1.4 fb,sans-serif;box-shadow:0 6px 22px #0004}
#rs-t[hidden]{display:none}
#rs-t button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:99px;background:#fff;color:#8f3812;font:inherit;font-weight:700;cursor:pointer}
.rs-j{margin-top:8px}.rs-j .rs-b{min-height:44px;padding:4px 14px;font-size:14.5px}
.rs-j .jf{display:grid;gap:10px;background:#fff3e3;border:1px solid #f0cfa8;border-radius:14px;padding:12px}.rs-j label{display:grid;gap:4px;font-weight:700;font-size:15px}.rs-j select{width:100%;min-width:0;min-height:48px;border:1px solid #d9b48a;border-radius:12px;background:#fff;color:#3b2716;font:inherit;font-weight:400;font-size:16px;padding:0 12px}
.rs-j .je{margin:0;color:#a02318;font-weight:700}.rs-j .je:empty{display:none}.rs-j .jb{display:flex;flex-wrap:wrap;gap:8px}.rs-j .jb button{min-height:44px;padding:0 16px;border-radius:99px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;font:inherit;font-size:15px;font-weight:700;cursor:pointer}.rs-j .jb .p{background:#a5431a;border-color:#a5431a;color:#fff}
@media print{.rs-d,.rs-b,.rs-j,#rs-t{display:none}}`;
document.head.appendChild(st);

// ---------- המסך ----------
let P = null, mode = "", back = false, last = null;   // P: הדף שמוצג. back: תצוגה מקדימה של הדף שלי
const TB = (t, r) => `<div class="tb"><span>המזרח שלנו</span><button type="button" data-r="${t ? r || "edit" : "close"}">${t || "סגירה"}</button></div>`;
let from = "";   // הרשימה נפתחה מתוך הדף של כל ההמלצות של חבר
const show = (html, lbl) => {
  let o = $("#rs"); const nw = !o;
  if (nw) { last = document.activeElement; o = document.createElement("div"); o.id = "rs"; o.tabIndex = -1; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); document.body.appendChild(o); document.documentElement.style.overflow = "hidden"; }
  o.setAttribute("aria-label", lbl); const y = o.scrollTop; o.innerHTML = `<div class="w">${html}</div>`; o.scrollTop = y; if (nw) o.focus({ preventScroll: true }); return o;
};
const close = () => { const o = $("#rs"); if (o) o.remove(); document.documentElement.style.overflow = ""; mode = ""; back = false; if (/^#rec=/.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} if (last && last.isConnected) last.focus({ preventScroll: true }); all(); };
const fol = () => back || !P.s || !P.i || P.i === me().i ? "" : `<button type="button" class="go s" data-r="fol" aria-pressed="${!!P.f}">${P.f ? "עוקבים ✓" : "לעקוב אחרי הרשימה"}</button>`;
const view = () => {
  mode = "view"; const nw = new Set(P.nw || []), done = P.r.every(x => saved(P.d, x[0]));
  show(`${back ? TB("חזרה לעריכה") : from ? TB("לכל היעדים", "toall") : TB("")}<div class="bd"><div class="hd"><h1>${ttl(P)}</h1>${P.r.length ? `<p>${cnt(P.r.length)} · עודכן ${ago(P.r.map(x => x[2]).sort().pop())}</p><div class="bt"><button type="button" class="go ${done ? "on" : ""}" data-r="all">${done ? "הכול שמור אצלכם ✓" : "לשמור הכול אצלי"}</button>${fol()}</div>${P.f && !back ? `<p class="fw">כשתתווסף המלצה, תופיע הודעה בכניסה לאתר.</p>` : ""}` : `<p>אין כאן המלצות כרגע.</p><div class="bt">${fol()}</div>`}</div>
${groups(P).map(g => `<h2 class="ct" style="--c:${g.c}">${esc(g.t)} <span>${g.L.length}</span></h2>` + g.L.map(([x, f]) => { const s = saved(P.d, x[0]), k = esc(x[0]), m = f.l || f.x ? "" : rate(f); return `<article class="it v" style="--c:${g.c}"><div>${f.x ? '<b class="nm">' : `<button type="button" class="nm" data-r="open" data-k="${k}">`}<bdi>${esc(f.n)}</bdi>${nw.has(x[0]) ? '<span class="nw">חדש</span>' : ""}${f.x ? "</b><small>הוספה אישית, לא מהמדריך</small>" : "</button>"}${m ? `<small>${m}</small>` : ""}</div><button type="button" class="sr" data-r="star" data-k="${k}" aria-pressed="${s}" aria-label="${s ? "להסיר מהמועדפים" : "לשמור במועדפים"}: ${esc(f.n)}">⭐</button>${f.t ? `<p class="x">${esc(f.t)}</p>` : ""}${x[1] ? `<p class="q">${P.n ? `<b>${esc(P.n)}:</b> ` : ""}${esc(x[1])}</p>` : ""}<div class="ls">${f.u ? `<a href="${esc(f.u)}" target="_blank" rel="noopener">במפה</a>` : ""}${f.x ? "" : `<button type="button" data-r="open" data-k="${k}">עוד פרטים</button>`}</div></article>`; }).join("")).join("")}
<div class="hd"><p>${back ? "מה ששומרים נמצא ב״שמורים״." : `הרשימה כולה נשמרה אצלכם. מקומות שמסמנים ⭐ נמצאים ב״שמורים״.`}</p><div class="bt">${back ? "" : '<button type="button" class="go s" data-r="frs">רשימות של חברים</button>'}<button type="button" class="go s" data-r="dest">לעמוד של ${esc(P.d)}</button><button type="button" class="go s" data-r="mine">לפתוח דף המלצות משלי</button></div>${back || !P.i ? "" : '<button type="button" class="lk" data-r="drop">להסיר את הדף הזה</button>'}</div></div>`, "המלצות מחברים");
};

// ---------- כל ההמלצות של חבר: רק היעדים. נכנסים לכל רשימה בלחיצה ----------
const newB = w => w ? `<em>${w === 1 ? "אחת חדשה" : w + " חדשות"}</em>` : "";
const viewA = i => {
  const a = rd(KG, {})[i]; if (!a) return hub(); mode = "all"; from = i; back = false; const F = rd(KF, {}), L = a.L.map(([d]) => [d, F[i + "|" + d]]).filter(([, p]) => !p || p.r.length), n = L.reduce((x, [, p]) => x + (p ? p.r.length : 0), 0), co = d => H().ctryOf(d) || "";
  return show(`${TB("")}<div class="bd"><div class="hd"><h1>${a.n ? "ההמלצות של " + esc(a.n) : "המלצות ממטיילים"}</h1><p>${dst(L.length)}${n && L.every(x => x[1]) ? " · " + cnt(n) : ""}</p><div class="bt"><button type="button" class="go${a.f ? " s" : ""}" data-r="fola" aria-pressed="${!!a.f}">${a.f ? "עוקבים אחרי הכול ✓" : "לעקוב אחרי הכול"}</button></div><p class="fw">${a.f ? "כשיתווספו המלצה או יעד, תופיע הודעה בכניסה לאתר." : "בוחרים יעד ונכנסים להמלצות."}</p></div>
<div class="rs-h">${L.map(([d, p]) => `<button type="button" class="hf" data-r="fr" data-k="${esc(i + "|" + d)}"><b>${esc(d)}</b><span>${esc(co(d))}${p ? (co(d) ? " · " : "") + cnt(p.r.length) : ""}</span>${newB(p ? (p.nw || []).length : 0)}<i aria-hidden="true">‹</i></button>`).join("") || '<p class="hp">אין כאן המלצות כרגע.</p>'}</div>
<div class="hd"><p>הכול נשמר אצלכם ב״רשימות של חברים״.</p><div class="bt"><button type="button" class="go s" data-r="frs">רשימות של חברים</button><button type="button" class="go s" data-r="close">למדריך המלא</button></div><button type="button" class="lk" data-r="dropa">להסיר את הרשימות האלה</button></div></div>`, "כל ההמלצות של חבר");
};

// ---------- לשלוח את כל ההמלצות שלי ----------
let urlA = "";
const hrefA = () => { const m = me(), L = full(m), n = nameOf(m.n), R0 = "\u200f", b = $("#rs-wa"); if (b && urlA) b.href = "https://wa.me/?text=" + encodeURIComponent(`${R0}*${n ? `ההמלצות של ${n}` : "ההמלצות שלי"}* 💌\n${R0}${L.slice(0, 8).join(", ")}${L.length > 8 ? ` ועוד ${L.length - 8}` : ""}\n\n${R0}נכנסים, בוחרים יעד ורואים הכול:\n${urlA}`); };
const send = async () => {
  mode = "send"; back = false; from = ""; const L = full(me()), n = L.reduce((x, d) => x + mine(d).r.length, 0); urlA = "";
  show(`${TB("לרשימות", "hub")}<div class="bd"><div class="hd"><h1>כל ההמלצות שלי</h1><p>${dst(L.length)} · ${cnt(n)}</p><div class="bt"><a class="go" id="rs-wa" data-r="waa" target="_blank" rel="noopener" aria-disabled="true">לשלוח בוואטסאפ</a><button type="button" class="go s" data-r="copya">להעתיק קישור</button></div><p id="rs-m" role="status">מכינים את הקישור…</p></div>
<div class="bx"><label>השם שיופיע בראש הדף<input id="rs-n" maxlength="40" value="${esc(me().n)}" placeholder="רק השם, לא חובה" autocomplete="given-name"></label><p>מי שמקבל את הקישור רואה את היעדים, ונכנס לכל רשימה בתוך האתר. גם המלצות ויעדים שתוסיפו אחר כך יופיעו אצלו.</p></div>
<div class="rs-h">${L.map(d => `<button type="button" class="hf" data-r="me" data-d="${esc(d)}"><b>${esc(d)}</b><span>${cnt(mine(d).r.length)}</span><i aria-hidden="true">‹</i></button>`).join("")}</div></div>`, "כל ההמלצות שלי").scrollTop = 0;
  const up = () => { const m = me(); return m.a && m.a.s && m.a.up && m.a.up >= m.a.t && full(m).every(d => m.d[d].s && m.d[d].up); };
  try { for (const d of L) await ensure(d); await ensure("*"); await root(); L.forEach(push); push("*"); for (let z = 0; z < 50 && !up(); z++) await new Promise(r => window.setTimeout(r, 200)); } catch (e) {}
  if (mode !== "send") return; const o = $("#rs-m"), b = $("#rs-wa"); if (!o || !b) return;
  if (!up()) { o.innerHTML = 'לא הצלחנו להכין את הקישור. צריך חיבור לאינטרנט. <button type="button" class="lk" data-r="send">לנסות שוב</button>'; return; }
  urlA = base() + "#rec=" + me().a.s; hrefA(); b.removeAttribute("aria-disabled"); o.textContent = "הקישור מוכן ✓";
};

// ---------- הדף שלי ----------
let D = "", q = "", ask = false, url = "";
const mine = d => { const m = me(), e = m.d[d] || {}; return { v: 1, i: m.i, n: nameOf(m.n), d, t: e.t || 0, ...(e.s ? { s: e.s } : {}), r: ((m.d[d] || {}).r || []).filter(x => info(d, x[0])) }; };
const put = (d, r) => { const m = me(), e = m.d[d] || {}; if (r.length || e.s) m.d[d] = Object.assign(e, { t: Math.max(Date.now(), (e.t || 0) + 1), r }); else delete m.d[d]; wr(KM, m); soon(d); root().catch(() => {}); };
const pool = () => {
  const have = new Set(mine(D).r.map(x => x[0])), M = H().data.marks, L = [];
  const dd = $$(".gd-dest").find(x => (($(".gd-dest-head h3", x) || {}).textContent || "").trim() === D);
  const lo = new Set([...Object.values(M).filter(v => v && !v.r && v.d === D && v.n).map(v => v.n), ...(dd ? $$(".gd-lodge:not(.ml-card) h4", dd).map(h => cut(h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.nodeValue : h.textContent, 85)) : [])]);
  RX(D).forEach(r => L.push([r.id, r.n, CN[r.cat] || r.cat])); lo.forEach(n => n && L.push(["l:" + n, n, "לינה"]));
  const F = L.filter(x => !have.has(x[0])), s = q.trim().toLowerCase();
  return s ? F.filter(x => (x[1] + " " + x[2]).toLowerCase().includes(s)).slice(0, 12) : F.map((x, i) => [x, saved(D, x[0]) ? 0 : 1, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 8).map(x => x[0]);
};
let xo = false;   // הטופס של מקום שלא באתר פתוח
const xform = () => !xo ? `<button type="button" class="lk xa" data-r="xo">＋ להוסיף מקום שלא באתר</button>` : `<div class="xf"><label>שם המקום<input id="rs-xn" maxlength="60" value="${esc(q.trim().slice(0, 60))}" autocomplete="off"></label><label>מה זה?<select id="rs-xc">${XC.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label><label>קישור ממפות, לא חובה<input id="rs-xu" inputmode="url" dir="ltr" placeholder="https://maps.app.goo.gl/…" autocomplete="off"></label><p id="rs-xe" role="alert"></p><div class="bt"><button type="button" class="go" data-r="xadd">להוסיף לרשימה</button><button type="button" class="go s" data-r="xo">ביטול</button></div></div>`;
const chips = () => { const L = pool(); return L.length ? L.map(x => `<button type="button" data-r="add" data-k="${esc(x[0])}">＋ <bdi>${esc(x[1])}</bdi></button>`).join("") : `<p>${q.trim() ? "לא מצאנו באתר. אפשר להוסיף אותו לבד, כאן למטה." : "הוספתם את כל המקומות."}</p>`; };
let un = 0;
const link = async () => {   // הקישור מוכן מראש, כדי שהלחיצה תפתח את וואטסאפ מיד
  const n = ++un; url = ""; if (!mine(D).r.length || !$("#rs .wa")) return; try { await ensure(D); } catch (e) {} const p = mine(D);
  const e = me().d[D] || {}, u = base() + "#rec=" + (LIVE && e.s && e.up >= e.t ? e.s : await window.__jy.pack(p)); if (n !== un) return; url = u;   // אחרי שהדף נשמר הקישור קצר
  const b = $("#rs .wa"); if (b) b.href = "https://wa.me/?text=" + encodeURIComponent(msg(p, u)); if (!(e.up >= e.t)) soon(D);
};
const edit = () => {
  mode = "edit"; const p = mine(D), ok = p.r.length;
  show(`${TB("")}<div class="bd"><div class="hd"><h1>ההמלצות שלי ל${esc(D)}</h1><p>${ok ? cnt(ok) : "בוחרים מה היה שווה, ושולחים לחברים בקישור אחד."}</p>
${ok ? `<div class="bt"><a class="go wa" data-r="wa" target="_blank" rel="noopener">לשלוח בוואטסאפ</a><button type="button" class="go s" data-r="copy">להעתיק קישור</button></div><button type="button" class="lk" data-r="see">לראות מה החברים יראו</button><p id="rs-u" role="status"></p><p id="rs-m" role="status"></p>` : ""}</div>
<div class="bx"><h2>מה היה שווה?</h2><input id="rs-q" type="search" value="${esc(q)}" placeholder="חיפוש: שם או סוג, למשל בית קפה" aria-label="חיפוש מקום ב${esc(D)}" autocomplete="off"><div class="rs-ch">${chips()}</div><div id="rs-x">${xform()}</div></div>
${p.r.map(x => { const f = info(D, x[0]); return `<article class="it"><div><b class="nm"><bdi>${esc(f.n)}</bdi></b><small>${esc(f.cat)}</small></div><button type="button" class="lk" data-r="del" data-k="${esc(x[0])}" aria-label="להסיר את ${esc(f.n)}">להסיר</button><input data-tip="${esc(x[0])}" maxlength="160" value="${esc(x[1])}" placeholder="למה שווה? משפט אחד, לא חובה" aria-label="טיפ על ${esc(f.n)}" autocomplete="off"></article>`; }).join("")}
${ok ? `<div class="bx"><label>השם שיופיע בראש הדף<input id="rs-n" maxlength="40" value="${esc(me().n)}" placeholder="רק השם, לא חובה" autocomplete="given-name"></label><p>שולחים את הקישור פעם אחת. כל מה שתוסיפו או תשנו כאן יתעדכן אצל החברים לבד.</p></div>` : ""}</div>`, "ההמלצות שלי");
  link(); say(D);
};
const openMine = d => { from = ""; xo = false; D = d; q = ""; back = false; const o = $("#rs"); if (o) o.scrollTop = 0; edit(); };

// ---------- פתיחת קישור ----------
const fkey = p => p.i + "|" + p.d;
const fromHash = async () => {
  const h = location.hash; if (!/^#rec=[A-Za-z0-9_-]+$/.test(h)) return false; const z = h.slice(5);
  let p = null, off = false;
  if (z.length === 22) { p = await wait(pull(z), 5000); if (!p) { off = true; p = [...Object.values(rd(KF, {})), ...Object.values(rd(KG, {}))].find(x => x && x.s === z) || null; } }
  else try { p = clean(await window.__jy.unpack(z)); } catch (e) {}
  back = false;
  if (!p) { mode = "bad"; show(`${TB("")}<div class="bd"><div class="hd"><h1>הקישור לא נפתח</h1><p>${off ? "יכול להיות שאין חיבור לאינטרנט כרגע." : "נראה שהוא נקטע בדרך. אפשר לבקש ששולחים אותו שוב."}</p><div class="bt">${off ? '<button type="button" class="go" data-r="again">לנסות שוב</button>' : ""}<button type="button" class="go" data-r="close">לאתר</button></div></div></div>`, "הקישור לא נפתח"); return true; }
  from = "";
  if (p.all) {
    if (p.i === me().i) { hc = 0; hub(); return true; }
    const G = rd(KG, {}); if (!G[p.i]) { G[p.i] = { ...p, f: 0, n0: 1 }; wr(KG, G); } viewA(p.i).scrollTop = 0; if (!off) syncA(p).then(() => { if (mode === "all" && from === p.i) viewA(p.i); }).catch(() => {}); return true;
  }
  if (p.i && p.i !== me().i) {
    const n = p.s && z.length !== 22 ? pull(p.s) : null, x = n && await wait(n, 2500); if (x && x.i === p.i && x.d === p.d) p = x; p = take(p);
    if (n && x === undefined) n.then(y => { if (y && y.i === p.i && y.d === p.d) { const z = take(y), o = $("#rs"); if (mode === "view" && o && o.scrollTop < 40 && P === p) { P = z; view(); seen(z); } } }).catch(() => {});
    P = p; view(); seen(p); $("#rs").scrollTop = 0; return true;
  }
  P = p; view(); $("#rs").scrollTop = 0; return true;
};

document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-r]"); if (!t || !t.closest("#rs,.rs-d,.rs-h,.rs-j,#rs-t") && !t.matches(".rs-b")) return; e.stopPropagation();
  const a = t.dataset.r, k = t.dataset.k;
  if (a === "tog") {
    const d = t.dataset.d, L = mine(d).r, on = !L.some(x => x[0] === k); put(d, on ? [[k, "", day()], ...L] : L.filter(x => x[0] !== k)); all();
    return toast(on ? "נוסף להמלצות שלי" : "ירד מההמלצות שלי", on ? d : "");
  }
  if (a === "jr") {
    const o = jrOf(t), bx = t.closest(".rs-j"); if (!o) return; const on = jrIn(o.r.id);
    if (on) { put(on[0], mine(on[0]).r.filter(x => x[0] !== on[1])); all(); toast("ירד מההמלצות שלי"); }
    else { const d = dOf(o.e.place), id = idOf(d, o.r.n); if (id) jrAdd(o, d, id); else { JO = o.r.id; jrRows(); const n = $(".jd", bx); if (n) (n.value ? $(".jc", bx) : n).focus({ preventScroll: true }); return; } }
    const n = $("[data-r=jr]", bx); if (n) n.focus({ preventScroll: true }); return;
  }
  if (a === "jno") { const bx = t.closest(".rs-j"); JO = ""; jrRows(); const n = $("[data-r=jr]", bx); if (n) n.focus({ preventScroll: true }); return; }
  if (a === "jadd") {
    const bx = t.closest(".rs-j"), o = jrOf(t), d = $(".jd", bx).value; if (!o) return; if (!d) { $(".je", bx).textContent = "צריך לבחור יעד."; return $(".jd", bx).focus(); }
    jrAdd(o, d, idOf(d, o.r.n) || `x:${$(".jc", bx).value}:${cut(o.r.n, 60)}`); const n = $("[data-r=jr]", bx); if (n) n.focus({ preventScroll: true }); return;
  }
  if (a === "wa") { shared(D); return; }   // הקישור עצמו נפתח כרגיל
  if (a === "me") { toast(""); return openMine(t.dataset.d); }
  if (a === "fr") {
    toast(""); if (mode !== "all" || !t.closest("#rs")) from = "";
    P = rd(KF, {})[k]; if (!P && from) { const x = ((rd(KG, {})[from] || {}).L || []).find(y => from + "|" + y[0] === k); t.setAttribute("aria-busy", "true"); const n = x && await wait(pull(x[1]), 5000); t.removeAttribute("aria-busy"); if (n && n.r) P = take(n); } if (!P) return; back = false; const p = P; if (p.s) { t.setAttribute("aria-busy", "true"); const n = await wait(pull(p.s), 1500); t.removeAttribute("aria-busy"); if (n && n.i === p.i && n.d === p.d) P = take(n); }
    view(); seen(P); $("#rs").scrollTop = 0; return;
  }
  if (a === "toall") return void (viewA(from).scrollTop = 0);
  if (a === "fa") { const g = rd(KG, {})[k]; if (!g) return; viewA(k).scrollTop = 0; const n = await wait(pull(g.s), 5000); if (n && n.all && n.i === k) { await syncA(n); if (mode === "all" && from === k) viewA(k); } return; }
  if (a === "fola") {
    const G = rd(KG, {}), g = G[from]; if (!g) return; g.f = g.f ? 0 : 1; g.c = Date.now(); wr(KG, G); const F = rd(KF, {}); g.L.forEach(([d]) => { const p = F[from + "|" + d]; if (p) { p.f = g.f; p.c = Date.now(); } }); wr(KF, F);
    viewA(from); const n = $("#rs [data-r=fola]"); if (n) n.focus({ preventScroll: true }); return;
  }
  if (a === "dropa") { const G = rd(KG, {}), g = G[from], F = rd(KF, {}); if (g) g.L.forEach(([d]) => delete F[from + "|" + d]); delete G[from]; wr(KF, F); wr(KG, G); hc = 1; return hub(); }
  if (a === "send") return send();
  if (a === "waa") { if (!urlA) e.preventDefault(); return; }
  if (a === "copya") { const m = $("#rs-m"); if (!urlA) return; let ok = false; try { await navigator.clipboard.writeText(urlA); ok = true; } catch (er) {} if (m) m.textContent = ok ? "הקישור הועתק ✓" : "לא הצלחנו להעתיק. אפשר לשלוח בוואטסאפ."; return; }
  if (a === "close") return close();
  if (a === "again") return fromHash();
  if (a === "hub") return hub();
  if (a === "hc") { hc = +t.dataset.k; const h = t.closest(".rs-h"); h.innerHTML = h.__h = hubH(); const n = $(`[data-r=hc][data-k="${hc}"]`, h); if (n) n.focus({ preventScroll: true }); return; }
  if (a === "frs") { hc = 1; toast(""); return hub(); }
  if (a === "edit") return edit();
  if (a === "mine") return openMine(P.d);
  if (a === "star") { const x = P.r.find(y => y[0] === k); keep(P, x, !saved(P.d, k)); view(); const b = $(`#rs .sr[data-k="${CSS.escape(k)}"]`); if (b) b.focus({ preventScroll: true }); return; }
  if (a === "all") { P.r.forEach(x => { if (!saved(P.d, x[0])) keep(P, x, true); }); return view(); }
  if (a === "open" || a === "dest") { const c = H().ctryOf(P.d); last = null; close(); if (a === "dest") H().goDest(c, P.d); else if (k.startsWith("l:")) H().goLodge(c, P.d, k.slice(2)); else H().goRec(c, P.d, k); return; }
  if (a === "fol") {
    const F = rd(KF, {}), i = fkey(P); if (!F[i]) F[i] = P; F[i].f = P.f = P.f ? 0 : 1; F[i].c = Date.now(); wr(KF, F); view(); const n = $("#rs [data-r=fol]"); if (n) n.focus({ preventScroll: true }); return;
  }
  if (a === "drop") { const F = rd(KF, {}); delete F[fkey(P)]; wr(KF, F); if (from) { const G = rd(KG, {}); if (G[from]) { G[from].L = G[from].L.filter(x => x[0] !== P.d); wr(KG, G); return viewA(from); } } return close(); }
  if (a === "add") { const r = mine(D).r; r.unshift([k, "", day()]); put(D, r); q = ""; edit(); const i = $(`#rs [data-tip="${CSS.escape(k)}"]`); if (i) i.focus(); return; }
  if (a === "xo") { xo = !xo; $("#rs-x").innerHTML = xform(); const n = $(xo ? "#rs-xn" : "#rs .xa"); if (n) n.focus({ preventScroll: true }); return; }
  if (a === "xadd") {
    const n = cut($("#rs-xn").value, 60), c = $("#rs-xc").value, v = $("#rs-xu").value.trim(), u = mapU((/https?:\/\/\S+/.exec(v) || [v])[0]), er = $("#rs-xe"), r = mine(D).r, id = `x:${c}:${n}`;
    if (!n) { er.textContent = "צריך לכתוב את שם המקום."; return $("#rs-xn").focus(); }
    if (v && !u) { er.textContent = "הקישור צריך להיות ממפות גוגל או אפל. אפשר גם להשאיר ריק."; return $("#rs-xu").focus(); }
    if (r.some(x => x[0] === id)) { er.textContent = "המקום כבר ברשימה."; return; }
    r.unshift([id, "", day(), ...(u ? [u] : [])]); put(D, r); q = ""; xo = false; edit(); const i = $(`#rs [data-tip="${CSS.escape(id)}"]`); if (i) i.focus(); return;
  }
  if (a === "del") { put(D, mine(D).r.filter(x => x[0] !== k)); return edit(); }
  if (a === "see") { P = mine(D); back = true; view(); $("#rs").scrollTop = 0; return; }
  if (a === "copy") { const m = $("#rs-m"); let ok = false; if (!url) await link(); shared(D); try { await navigator.clipboard.writeText(url); ok = true; } catch (er) {} if (m) { m.textContent = ok ? "הקישור הועתק ✓" : "לא הצלחנו להעתיק. אפשר לשלוח בוואטסאפ."; } }
}, true);
document.addEventListener("input", e => {
  const t = e.target; if (!t.closest || !t.closest("#rs")) return;
  if (t.id === "rs-q") { q = t.value; { const c = $("#rs .rs-ch"); c.innerHTML = chips(); c.scrollLeft = 0; }; }
  else if (t.id === "rs-n") { const m = me(); m.n = cut(t.value, 40); const was = Object.keys(m.d).filter(d => m.d[d].s); was.forEach(d => { m.d[d].t = Math.max(Date.now(), (m.d[d].t || 0) + 1); }); wr(KM, m); was.forEach(soon); root().catch(() => {}); if (mode === "send") hrefA(); else link(); }
  else if (t.dataset.tip) { const r = mine(D).r, x = r.find(y => y[0] === t.dataset.tip); if (x) { x[1] = cut(t.value, 160); put(D, r); link(); } }
});
document.addEventListener("keydown", e => {
  const o = $("#rs"); if (!o) return;
  if (e.key === "Escape") { e.stopPropagation(); return back ? edit() : mode === "view" && from ? viewA(from) : mode === "send" ? hub() : close(); }
  if (e.key === "Tab") { const L = $$("button,a[href],input,select", o); if (!L.length) return; const f = L[0], z = L[L.length - 1], c = document.activeElement; if (e.shiftKey && (c === f || c === o)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && c === z) { e.preventDefault(); f.focus(); } }
}, true);
addEventListener("hashchange", () => { fromHash(); });

// ---------- כל הדפים שלי, ומה שקיבלתי מחברים ----------
let hc = 0;   // 0 שלי, 1 של חברים
const hubH = () => {
  const m = me(), L = Object.keys(m.d).map(d => mine(d)).filter(p => p.r.length).sort((a, b) => b.t - a.t), G = Object.values(rd(KG, {})).filter(g => g && g.L), IN = new Set(G.flatMap(g => g.L.map(([d]) => g.i + "|" + d))), FA = rd(KF, {}), F = Object.entries(FA).filter(([i, p]) => p && p.r && RX(p.d).length && !IN.has(i)), NF = F.length + G.length, left = Object.keys(window.__RECS || {}).filter(d => !L.some(p => p.d === d));
  return `<div class="hx" role="group" aria-label="רשימות המלצות"><button type="button" data-r="hc" data-k="0" aria-pressed="${!hc}">הרשימות שלי</button><button type="button" data-r="hc" data-k="1" aria-pressed="${!!hc}">של חברים${NF ? ` (${NF})` : ""}</button></div><div class="hc"${hc ? " hidden" : ""}>${L.length && LIVE ? `<button type="button" class="ha" data-r="send">לשלוח את כל ההמלצות שלי</button>` : ""}${L.length ? L.map(p => `<article class="hb"><div><b>${esc(p.d)}</b><small>${cnt(p.r.length)}</small></div><p><bdi>${p.r.slice(0, 3).map(x => esc(info(p.d, x[0]).n)).join("</bdi>, <bdi>")}</bdi>${p.r.length > 3 ? ` ועוד ${p.r.length - 3}` : ""}</p><button type="button" data-r="me" data-d="${esc(p.d)}">לפתוח ולשלוח</button></article>`).join("") : `<p class="hp">עוד אין לכם המלצות. בכל כרטיס במדריך יש כפתור ״💌 להמלצות שלי״, ואפשר גם להתחיל כאן.</p>`}
<label class="hs">${L.length ? "רשימה ליעד נוסף" : "בחירת יעד"}<select data-hs><option value="">בוחרים יעד</option>${left.map(d => `<option>${esc(d)}</option>`).join("")}</select></label>
</div><div class="hc"${hc ? "" : " hidden"}>${G.sort((a, b) => (b.f || 0) - (a.f || 0) || b.t - a.t).map(g => `<button type="button" class="hf" data-r="fa" data-k="${esc(g.i)}"><b>${g.n ? "כל ההמלצות של " + esc(g.n) : "המלצות ממטיילים"}</b><span>${dst(g.L.length)}${g.f ? " · <strong>עוקבים</strong>" : ""}</span>${newB(g.L.reduce((x, [d]) => x + ((FA[g.i + "|" + d] || {}).nw || []).length, 0))}<i aria-hidden="true">‹</i></button>`).join("")}${F.length || G.length ? F.sort((a, b) => (b[1].f || 0) - (a[1].f || 0) || (b[1].t || 0) - (a[1].t || 0)).map(([i, p]) => { const w = (p.nw || []).length; return `<button type="button" class="hf" data-r="fr" data-k="${esc(i)}"><b>${esc(p.d)}</b><span>${p.n ? "ההמלצות של " + esc(p.n) : "המלצות מחברים"} · ${cnt(p.r.length)}${p.f ? " · <strong>עוקבים</strong>" : ""}</span>${w ? `<em>${w === 1 ? "אחת חדשה" : w + " חדשות"}</em>` : ""}<i aria-hidden="true">‹</i></button>`; }).join("") : `<p class="hp">כשחברים שולחים לכם קישור להמלצות, הרשימה כולה נשמרת כאן. אפשר גם לעקוב אחריה, ולקבל הודעה באתר על כל המלצה שנוספת.</p>`}</div>`;
};
const hubP = () => { const e = $("#mytrip .mt-pane[data-p=mine]"); if (!e) return; let b = $(":scope>.rs-h", e); if (!b) { b = document.createElement("div"); b.className = "rs-h"; e.append(b); } const h = hubH(); if (b.__h !== h && !b.contains(document.activeElement)) { b.__h = h; b.innerHTML = h; } };
const hub = () => { mode = "hub"; back = false; from = ""; show(`${TB("")}<div class="bd"><div class="hd"><h1>רשימות המלצות</h1></div><div class="rs-h">${hubH()}</div></div>`, "ההמלצות שלי").scrollTop = 0; };
document.addEventListener("change", e => { const t = e.target; if (t.matches && t.matches("[data-hs]") && t.value) { const d = t.value; t.value = ""; t.blur(); openMine(d); } });

// ---------- השורה בעמוד היעד ----------
const row = d => {
  const j = $(":scope>.wy-j", d), rc = $(":scope>details.rc", d); if (!j || !rc) return; const k = rc.dataset.k; if (!RX(k).length) return;
  const at = j; let r = $(":scope>.rs-d", d); if (!r) { r = document.createElement("div"); r.className = "rs-d"; }
  const n = mine(k).r.length, h = Object.entries(rd(KF, {})).filter(([, p]) => p && p.d === k).map(([i, p]) => `<button type="button" class="fr" data-r="fr" data-k="${esc(i)}">${p.n ? "ההמלצות של " + esc(p.n) : "המלצות שקיבלתם"}${(p.nw || []).length ? ` · ${p.nw.length === 1 ? "אחת חדשה" : p.nw.length + " חדשות"}` : ""}</button>`).join("") + `<button type="button" data-r="me" data-d="${esc(k)}">${n ? `ההמלצות שלי (${n})` : "הייתם כאן? להמליץ לחברים"}</button>`;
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
// ---------- מהיומן לרשימה: ליד כל 👍 ביומן יש כפתור. שום דבר לא נוסף בלי לחיצה ----------
const KJ = "t.me.jr"; let JO = "";   // KJ: איזה 👍 כבר נוסף ולאן. JO: הטופס הפתוח
const nrm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").replace(/['"׳״`’]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const dOf = s => { const p = " " + nrm(s) + " "; if (p === "  ") return ""; const L = Object.keys(window.__RECS || {}), n = d => d.split(/ \/ | – /).map(nrm).filter(x => x.length > 1); return L.find(d => nrm(d) === p.trim()) || L.filter(d => n(d).some(x => p.includes(" " + x + " ") || p.includes(" ב" + x + " "))).sort((a, b) => b.length - a.length)[0] || ""; };
const idOf = (d, s) => {   // רק התאמה ברורה אחת. אם יש ספק, זה נכנס כמקום אישי
  const c = nrm(s); if (!d || c.length < 3) return "";
  const L = [...RX(d).map(r => [r.id, nrm(r.n)]), ...((window.__LODGE || {})[d] || []).map(l => ["l:" + cut(l.n, 85), nrm(l.n)])], x = L.filter(y => y[1] === c); if (x.length) return x[0][0];
  const w = L.filter(y => c.length > 4 && nrm(d) !== c && (" " + y[1] + " ").includes(" " + c + " ") || y[1].length > 4 && (" " + c + " ").includes(" " + y[1] + " ")); return w.length === 1 && info(d, w[0][0]) ? w[0][0] : "";
};
const kind = s => ([[/קפה|coffee|cafe/i, "בית קפה"], [/מסעד|אוכל|פאד|פיצ|המבורגר|restaurant|food/i, "מסעדה"], [/חוף|beach/i, "חוף"], [/מלון|הוסטל|לינה|hostel|hotel|resort/i, "לינה"], [/חנות|שוק|קניות|market|shop/i, "קניות"], [/עיסוי|מסאז|ספא|massage|spa/i, "ספא"]].find(x => x[0].test(s)) || [0, "אטרקציה"])[1];
const jrOf = b => { const li = b.closest("li"), x = li && $(".jr-x", li), h = window.__jpH, e = h && h.entryOf(li.closest(".gd-entry")), r = e && x && h.jrFor(e.id).find(y => y.id === x.dataset.x); return r ? { e, r } : null; };
const jrIn = i => { const x = rd(KJ, {})[i]; return x && mine(x[0]).r.some(y => y[0] === x[1]) ? x : null; };
const jrForm = (e, r) => { const d = dOf(e.place), L = Object.keys(window.__RECS || {}), k = kind(r.n + " " + (r.w || "")); return `<div class="jf"><label>יעד<select class="jd"><option value="">בוחרים יעד</option>${L.map(y => `<option${y === d ? " selected" : ""}>${esc(y)}</option>`).join("")}</select></label><label>סוג<select class="jc">${XC.map(([v, n]) => `<option value="${v}"${v === k ? " selected" : ""}>${n}</option>`).join("")}</select></label><p class="je" role="status"></p><div class="jb"><button type="button" class="p" data-r="jadd">להוסיף</button><button type="button" data-r="jno">ביטול</button></div></div>`; };
const jrRows = () => $$(".gd-entry .jr-box .jr-list li.up").forEach(li => {
  const x = $(".jr-x", li), sp = $(":scope>span:not(.jr-th)", li); if (!x || !sp) return; let b = $(".rs-j", sp); const i = x.dataset.x, on = jrIn(i), op = !on && JO === i, g = on ? "1" + on.join() : op ? "2" : "0"; if (b && b.dataset.g === g) return;
  if (!b) { b = document.createElement("div"); b.className = "rs-j"; sp.append(b); } b.dataset.g = g;
  const o = op && jrOf(b); b.innerHTML = o ? jrForm(o.e, o.r) : `<button type="button" class="rs-b" data-r="jr" aria-pressed="${!!on}">${on ? "💌 בהמלצות שלי ✓" : "💌 להוסיף להמלצות שלי"}</button>`;
});
const jrAdd = (o, d, id) => {
  const r = mine(d).r; if (!r.some(y => y[0] === id)) put(d, [[id, cut(o.r.w, 160), day()], ...r]);
  const J = rd(KJ, {}); J[o.r.id] = [d, id]; wr(KJ, J); JO = ""; all(); toast(`<bdi>${esc(info(d, id).n)}</bdi> נוסף להמלצות שלי ל${esc(d)}`, d);
};
let tt = 0;
const toast = (m, d, k, h) => {
  clearTimeout(tt); let o = $("#rs-t"); if (!o) { if (!m) return; o = document.createElement("div"); o.id = "rs-t"; o.setAttribute("role", "status"); document.body.appendChild(o); }
  o.hidden = !m; if (!m) return;
  o.innerHTML = `<span>${m}</span>${d ? `<button type="button" data-r="me" data-d="${esc(d)}">לפתוח ולשלוח</button>` : k ? `<button type="button" data-r="fr" data-k="${esc(k)}">לפתוח</button>` : h ? '<button type="button" data-r="frs">לפתוח</button>' : ""}`; tt = window.setTimeout(() => toast(""), k || h ? 12000 : 4500);
};
const all = () => { $$(".gd-dest").forEach(e => { row(e); cards(e); }); jrRows(); hubP(); const b = $("#mytrip .mt-sub [data-s=mine] .n"), n = news(); if (b) { b.hidden = !n; if (b.textContent !== String(n)) b.textContent = String(n); } };
window.__shr = { openMine, fromHash, hub, news, send };
let t = 0; new MutationObserver(m => { if (m.every(x => x.target.closest && x.target.closest("#rs,.rs-d,.rs-h,.rs-b,.rs-j,#rs-t"))) return; if (!t) t = setTimeout(() => { t = 0; all(); }, 90); }).observe(document.body, { subtree: true, childList: true });
all(); await fromHash(); window.setTimeout(() => { flush(); fresh(); }, 2500);
return "share ok";
