// Trip sync for the public site (hamizrach-shelanu.github.io), asked by Talia 16.12.2026:
// several people who enter the same trip name + password see the same bookings, journal, expenses and lists.
// • End-to-end encrypted: the trip name + password are stretched on the phone (PBKDF2) into a 64-hex trip id and an AES-GCM key.
//   The server (Firestore, project hamizrach-trips) only ever holds the trip id, key ids and ciphertext.
// • Every localStorage key of the open trip ("t.<local id>:<key>", see gate.js) is one encrypted document trips/{tid}/k/{kid};
//   trips/{tid} holds a map v: {kid: version} so a phone reads one document to see what changed.
// • Merge: three-way, against the last synced copy (kept in IndexedDB). Lists of items with an id (or k) are merged item by item,
//   so two people adding expenses at the same time both keep theirs, and a deletion on one phone deletes on the other.
// • Photos and document files (IndexedDB) are not synced in this version; the backup box still covers them as before.
(function () {
  "use strict";
  if (window.__sync) return;
  const PROJECT = "hamizrach-trips", API_KEY = "AIzaSyBgybWnqI3FslCJ4ZjbL8m3GXotS8kfijQ";
  const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const SKIP = /^(myVoiceMe|myConvCur|gdExpCur|gdExpView|gdUpd:|gdSB:|gdPhotoMig|gdBkPrev|gdView|gdSub|gdViewNext|hm2StartOff|hmP$|hmD$|hmV$|hmNoCount|react-router)/;
  const MAXV = 900 * 1024;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const LS = window.localStorage, P = Storage.prototype;
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  const b64 = u => { let s = ""; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const nkey = s => String(s || "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // keys starting with "t." are never re-mapped by gate.js, so these are per-device records of each trip
  const rawGet = k => P.getItem.call(LS, k), rawSet = (k, v) => P.setItem.call(LS, k, v), rawDel = k => P.removeItem.call(LS, k);

  // ---------- keys ----------
  async function derive(name, pw) {
    const k = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("hamizrach-sync-v1|" + nkey(name)), iterations: 210000 }, k, 512));
    return { tid: hex(bits.slice(0, 32)), key: hex(bits.slice(32)) };
  }
  const credKey = id => "t." + id + ".sync";
  const getCred = id => { try { return JSON.parse(rawGet(credKey(id))); } catch (e) { return null; } };

  // ---------- Firestore REST ----------
  async function api(path, opt = {}, tries = 3) {
    const url = BASE + path + (path.includes("?") ? "&" : "?") + "key=" + API_KEY;
    for (let i = 0; ; i++) {
      let r;
      try { r = await fetch(url, { ...opt, headers: { "Content-Type": "application/json" } }); }
      catch (e) { if (i + 1 >= tries) throw e; await sleep(800 * (i + 1)); continue; }
      if (r.status === 404) return null;
      if (r.ok) return r.json();
      if (i + 1 >= tries || (r.status < 500 && r.status !== 429)) throw new Error("sync " + r.status);
      await sleep(800 * (i + 1));
    }
  }
  const getMeta = async tid => { const d = await api(`/trips/${tid}`); const f = d && d.fields && d.fields.v && d.fields.v.mapValue && d.fields.v.mapValue.fields || {}; const o = {}; for (const k in f) o[k] = Number(f[k].integerValue || 0); return d ? o : null; };
  const setMeta = (tid, kid, t) => api(`/trips/${tid}?updateMask.fieldPaths=v.${kid}&updateMask.fieldPaths=u`, { method: "PATCH", body: JSON.stringify({ fields: { v: { mapValue: { fields: { [kid]: { integerValue: String(t) } } } }, u: { integerValue: String(Date.now()) } } }) });
  const createMeta = tid => api(`/trips/${tid}?updateMask.fieldPaths=u`, { method: "PATCH", body: JSON.stringify({ fields: { u: { integerValue: String(Date.now()) } } }) });
  const getDoc = async (tid, kid) => { const d = await api(`/trips/${tid}/k/${kid}`); return d && d.fields && d.fields.c ? d.fields.c.stringValue : null; };
  const putDoc = (tid, kid, c, t) => api(`/trips/${tid}/k/${kid}`, { method: "PATCH", body: JSON.stringify({ fields: { c: { stringValue: c }, t: { integerValue: String(t) } } }) });

  // ---------- encryption ----------
  const keyCache = new Map();
  async function aes(cred) {
    if (!keyCache.has(cred.key)) keyCache.set(cred.key, crypto.subtle.importKey("raw", unhex(cred.key), "AES-GCM", false, ["encrypt", "decrypt"]));
    return keyCache.get(cred.key);
  }
  async function seal(cred, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(cred), enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out);
  }
  async function open(cred, s) {
    const u = unb64(s);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, await aes(cred), u.slice(12))));
  }
  async function kidOf(cred, k) { const h = hex(await crypto.subtle.digest("SHA-256", enc.encode(cred.tid + "|" + k))); return "k" + h.slice(0, 31); }

  // ---------- last synced copy (IndexedDB, per trip) ----------
  const DBP = new Promise((res, rej) => { const r = indexedDB.open("gdSync", 1); r.onupgradeneeded = () => r.result.createObjectStore("b"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = async (mode, fn) => { const db = await DBP; return new Promise((res, rej) => { const t = db.transaction("b", mode), q = fn(t.objectStore("b")); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  const baseGet = (id, k) => tx("readonly", s => s.get(id + "|" + k));
  const baseSet = (id, k, v) => tx("readwrite", s => s.put(v, id + "|" + k));

  // ---------- three-way merge ----------
  const isObj = x => x !== null && typeof x === "object" && !Array.isArray(x);
  const idOf = x => isObj(x) ? (x.id != null ? "i" + x.id : x.k != null ? "k" + x.k : null) : null;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function merge3(B, L, R) {           // B = last synced, L = this phone, R = the other phones; undefined = missing
    if (same(L, R)) return L;
    if (same(L, B)) return R;
    if (same(R, B)) return L;
    if (L === undefined) return same(R, B) ? undefined : R;   // deleted here, changed there: keep their change
    if (R === undefined) return same(L, B) ? undefined : L;
    if (Array.isArray(L) && Array.isArray(R) && [...L, ...R, ...(Array.isArray(B) ? B : [])].every(x => idOf(x) != null)) {
      const bm = new Map((Array.isArray(B) ? B : []).map(x => [idOf(x), x])), lm = new Map(L.map(x => [idOf(x), x])), rm = new Map(R.map(x => [idOf(x), x]));
      const out = [], seen = new Set();
      const put = id => { if (seen.has(id)) return; seen.add(id); const v = merge3(bm.get(id), lm.get(id), rm.get(id)); if (v !== undefined) out.push(v); };
      R.forEach(x => put(idOf(x))); L.forEach(x => put(idOf(x)));
      return out;
    }
    if (Array.isArray(L) && Array.isArray(R) && [...L, ...R].every(x => x === null || typeof x !== "object")) {
      const b = new Set((Array.isArray(B) ? B : []).map(String)), l = new Set(L.map(String)), r = new Set(R.map(String));
      const keep = x => { const s = String(x); return !((b.has(s) && !l.has(s)) || (b.has(s) && !r.has(s))); };
      const out = [], seen = new Set();
      for (const x of [...R, ...L]) { const s = String(x); if (seen.has(s) || !keep(x)) continue; seen.add(s); out.push(x); }
      return out;
    }
    if (isObj(L) && isObj(R)) {
      const b = isObj(B) ? B : {}, out = {};
      for (const k of new Set([...Object.keys(R), ...Object.keys(L)])) { const v = merge3(b[k], L[k], R[k]); if (v !== undefined) out[k] = v; }
      return out;
    }
    return L;                          // both changed the same plain value: the phone that writes now wins
  }
  const parse = s => { if (s == null) return undefined; try { return JSON.parse(s); } catch (e) { return { __raw: s }; } };
  const unparse = v => v === undefined ? null : (isObj(v) && "__raw" in v && Object.keys(v).length === 1) ? v.__raw : JSON.stringify(v);
  function mergeStr(b, l, r) {
    if (l === r) return l;
    if (l === b) return r;
    if (r === b) return l;
    const B = parse(b), L = parse(l), R = parse(r);
    if ((L && L.__raw !== undefined) || (R && R.__raw !== undefined)) return l != null ? l : r;
    return unparse(merge3(B, L, R));
  }

  // ---------- the engine ----------
  // localStorage is changed by sync only while the page opens (then the page reloads once, so every part shows it).
  // While the page is in use, what others send is merged on the server side of each write and announced with a note;
  // "base" is always the version this phone's screens were built from, so nothing the page still holds can undo another phone's work.
  const S = { id: null, cred: null, known: {}, dirty: new Set(), busy: false, again: false, timer: 0, err: 0, last: 0, remote: false, listeners: new Set() };
  const knownKey = () => "t." + S.id + ".syncv";
  const saveKnown = () => rawSet(knownKey(), JSON.stringify(S.known));
  const tripKeys = () => { const pre = "t." + S.id + ":", out = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith(pre)) { const s = k.slice(pre.length); if (!SKIP.test(s)) out.push(s); } } return out; };
  const lget = k => rawGet("t." + S.id + ":" + k);
  let applying = false;
  const lset = (k, v) => { applying = true; try { v === null ? rawDel("t." + S.id + ":" + k) : rawSet("t." + S.id + ":" + k, v); } finally { applying = false; } };
  const emit = () => S.listeners.forEach(f => { try { f(status()); } catch (e) {} });
  const status = () => ({ on: !!S.cred, busy: S.busy, err: S.err, last: S.last, remote: S.remote });
  const bget = async k => { const v = await baseGet(S.id, k); return v === undefined ? null : v; };

  // one document, read with its version stamp
  async function readDoc(tid, kid) {
    const d = await api(`/trips/${tid}/k/${kid}`);
    return d && d.fields && d.fields.c ? { c: d.fields.c.stringValue, at: d.updateTime } : null;
  }
  // write only if nobody wrote it since we read it; false = someone did, read again
  async function writeDoc(tid, kid, c, t, at) {
    const pre = at ? "currentDocument.updateTime=" + encodeURIComponent(at) : "currentDocument.exists=false";
    const url = `${BASE}/trips/${tid}/k/${kid}?${pre}&key=${API_KEY}`;
    const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: { c: { stringValue: c }, t: { integerValue: String(t) } } }) });
    if (r.ok) return true;
    if (r.status === 400 || r.status === 409 || r.status === 412) return false;
    throw new Error("sync " + r.status);
  }

  async function cycle(initial) {
    if (!S.cred) return 0;
    if (S.busy) { S.again = true; return 0; }
    S.busy = true; emit();
    let applied = 0;
    try {
      const cred = S.cred, tid = cred.tid;
      let meta = await getMeta(tid);
      if (meta === null) { await createMeta(tid); meta = {}; }
      const names = JSON.parse(rawGet("t." + S.id + ".syncn") || "{}");
      const news = Object.keys(meta).filter(kid => S.known[kid] !== meta[kid]);
      if (initial) {
        // 1) take in what others changed, merged with what this phone changed
        for (const kid of news) {
          const d = await readDoc(tid, kid); if (!d) continue;
          let o; try { o = await open(cred, d.c); } catch (e) { S.known[kid] = meta[kid]; continue; }
          if (!o || typeof o.k !== "string" || SKIP.test(o.k)) { S.known[kid] = meta[kid]; continue; }
          names[kid] = o.k;
          const l = lget(o.k), b = await baseGet(S.id, o.k), r = o.v;
          const m = b === undefined ? mergeStr(null, l, r) : mergeStr(b, l, r);
          if (m !== l) { lset(o.k, m); applied++; }
          await baseSet(S.id, o.k, m);
          if (m !== r) S.dirty.add(o.k); else S.known[kid] = meta[kid];
        }
        // 2) anything changed here and not sent yet (also every key, the first time)
        for (const k of tripKeys()) if (lget(k) !== await bget(k)) S.dirty.add(k);
        if (!rawGet("t." + S.id + ".syncdone")) for (const k of tripKeys()) S.dirty.add(k);
      } else if (news.length) { S.remote = true; }
      // 3) send
      for (const k of [...S.dirty]) {
        S.dirty.delete(k);
        const l = lget(k), b = await bget(k);
        if (l !== null && l.length > MAXV) continue;                    // too big for one document: stays on this phone
        const kid = await kidOf(cred, k); names[kid] = k;
        for (let tries = 0; tries < 6; tries++) {
          const d = await readDoc(tid, kid);
          let r = null, has = false;
          if (d) { try { const o = await open(cred, d.c); r = o.v; has = true; } catch (e) {} }
          const m = has ? mergeStr(b, l, r) : l;
          if (has && m === r) { await baseSet(S.id, k, l); if (m === l && meta[kid] != null) S.known[kid] = meta[kid]; break; }
          const t = Date.now();
          if (!(await writeDoc(tid, kid, await seal(cred, { k, v: m }), t, d && d.at))) { await sleep(200 + 300 * tries); continue; }
          await setMeta(tid, kid, t);
          if (initial) { if (m !== l) { lset(k, m); applied++; } await baseSet(S.id, k, m); S.known[kid] = t; }
          else { await baseSet(S.id, k, l); if (m === l) S.known[kid] = t; else S.remote = true; }
          break;
        }
      }
      rawSet("t." + S.id + ".syncn", JSON.stringify(names)); saveKnown();
      S.err = 0; S.last = Date.now();
    } catch (e) { S.err++; }
    finally { S.busy = false; emit(); if (S.again) { S.again = false; setTimeout(() => cycle(false), 300); } }
    return applied;
  }
  const soon = () => { clearTimeout(S.timer); S.timer = setTimeout(() => cycle(false), 1500); };

  // every write to the open trip marks the key to send
  const wrap = name => { const f = P[name]; P[name] = function (k, v) { const r = f.apply(this, arguments); if (this === LS && S.cred && !applying) { const s = String(k); if (!s.startsWith("t.") && !SKIP.test(s)) { S.dirty.add(s); soon(); } } return r; }; };

  async function start(id) {
    const cred = getCred(id); if (!cred) return false;
    S.id = id; S.cred = cred;
    try { S.known = JSON.parse(rawGet(knownKey()) || "{}"); } catch (e) { S.known = {}; }
    wrap("setItem"); wrap("removeItem");
    const applied = await cycle(true);
    if (S.err === 0) rawSet("t." + id + ".syncdone", "1");
    // this phone just received data: reload once so every part of the page shows it (never twice within 20 seconds)
    if (applied > 0) {
      const lastRl = Number(sessionStorage.getItem("gdSyncRl") || 0);
      if (Date.now() - lastRl > 20000) { sessionStorage.setItem("gdSyncRl", String(Date.now())); location.reload(); return true; }
    }
    S.listeners.add(st => { if (st.remote && !st.busy) { S.remote = false; toast(); } });
    setInterval(() => { if (document.visibilityState === "visible") cycle(false); }, 25000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") cycle(false); });
    addEventListener("online", () => cycle(false));
    addEventListener("pagehide", () => { if (S.dirty.size) cycle(false); });
    return true;
  }

  // ---------- what gate.js calls ----------
  window.__sync = {
    avail: true,
    async remember(id, name, pw) { const c = await derive(name, pw); rawSet(credKey(id), JSON.stringify(c)); return c; },
    async exists(name, pw) { const c = await derive(name, pw); const m = await getMeta(c.tid); return m !== null; },
    on: f => S.listeners.add(f), status, now: () => cycle(false), merge3, mergeStr, derive,
    has: id => !!getCred(id)
  };

  // ---------- small UI: status in the trip chip, a card to connect a trip opened before sync existed, update notes ----------
  const css = `.sy-card{max-width:720px;margin:12px auto;border:1px solid #d9b48a;border-radius:16px;background:#fff8ef;padding:14px 16px;font-size:15px;line-height:1.5;color:#3b2716}
.sy-card b{color:#7a2a10}.sy-card form{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.sy-card input{flex:1 1 180px;min-height:44px;border:1px solid #d9b48a;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}
.sy-card button{min-height:44px;border:0;border-radius:99px;padding:0 18px;background:#7a2a10;color:#fff;font:inherit;font-weight:700}
.sy-card .m{font-size:14px;color:#a5431a;margin-top:6px;min-height:1em}.sy-card small{color:#7b6852}
.sy-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-start:6px;vertical-align:middle;background:#3a8a5f}
.sy-dot.b{background:#d9a441}.sy-dot.e{background:#b4442a}`;
  function addCss() { if (document.getElementById("sy-css")) return; const s = document.createElement("style"); s.id = "sy-css"; s.textContent = css; document.head.appendChild(s); }
  function dot() {
    const chip = document.querySelector(".gt-chip"); if (!chip || !S.cred) return;
    let d = chip.querySelector(".sy-dot"); if (!d) { d = document.createElement("span"); d.className = "sy-dot"; chip.appendChild(d); }
    const st = status(); d.className = "sy-dot" + (st.err ? " e" : st.busy ? " b" : "");
    d.title = st.err ? "אין חיבור כרגע. השינויים נשמרים בטלפון ויישלחו כשיהיה אינטרנט" : "מסונכרן עם כל מי שבטיול";
    chip.setAttribute("aria-label", (chip.getAttribute("aria-label") || "").replace(/ · .*$/, "") + " · " + d.title);
  }
  function connectCard(trip) {
    if (document.getElementById("sy-card")) return;
    const host = document.getElementById("mytrip"); if (!host) return;
    const c = document.createElement("div"); c.id = "sy-card"; c.className = "sy-card";
    c.innerHTML = `<b>חדש: הטיול יכול להסתנכרן בין כמה טלפונים</b><br>מקלידים פעם אחת את סיסמת הטיול, ומאז כל מי שנכנס עם אותו שם וסיסמה רואה את אותן הזמנות, יומן והוצאות. הכול מוצפן בסיסמה שלכם.
<form><input type="password" autocomplete="current-password" placeholder="סיסמת הטיול" aria-label="סיסמת הטיול"><button>לחבר</button></form><div class="m" role="alert"></div><small>תמונות ומסמכים עדיין נשמרים רק בטלפון שבו הוספתם אותם.</small>`;
    host.prepend(c);
    c.querySelector("form").addEventListener("submit", async e => {
      e.preventDefault(); const inp = c.querySelector("input"), m = c.querySelector(".m"), btn = c.querySelector("button");
      btn.disabled = true; m.textContent = "בודקים…";
      try {
        if ((await window.__gate.hash(inp.value, trip.salt)) !== trip.pw) { m.textContent = "הסיסמה לא נכונה. אפשר לנסות שוב."; return; }
        await window.__sync.remember(trip.id, trip.name, inp.value);
        m.textContent = "מחברים…"; await start(trip.id);
        c.innerHTML = "<b>✓ הטיול מחובר.</b> מעכשיו כל שינוי מגיע לכל מי שנכנס עם השם והסיסמה.";
        setTimeout(() => c.remove(), 6000);
      } catch (x) { m.textContent = "לא הצלחנו להתחבר. בודקים שיש אינטרנט ומנסים שוב."; }
      finally { btn.disabled = false; }
    });
  }
  function toast() {
    if (document.getElementById("sy-toast")) return;
    const t = document.createElement("div"); t.id = "sy-toast"; t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;inset-inline:12px;bottom:84px;z-index:9999;max-width:520px;margin:0 auto;background:#3b2716;color:#fff8ef;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;font-size:15px;box-shadow:0 6px 24px #0004";
    t.innerHTML = '<span style="flex:1">יש עדכונים חדשים מהשותפים לטיול</span><button type="button" style="min-height:40px;border:0;border-radius:99px;padding:0 16px;background:#fff8ef;color:#7a2a10;font:inherit;font-weight:700">להציג</button><button type="button" aria-label="סגירה" style="min-height:40px;min-width:40px;border:0;background:none;color:#fff8ef;font-size:18px">✕</button>';
    const [a, x] = t.querySelectorAll("button"); a.onclick = () => location.reload(); x.onclick = () => t.remove();
    document.body.appendChild(t);
  }
  const onReady = f => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
  onReady(async () => {
    addCss();
    const info = window.__tripInfo; if (!info || !window.__gate) return;
    const trip = Object.values(window.__gate.reg()).find(t => t.id === info.id);
    S.listeners.add(dot);
    new MutationObserver(() => { dot(); if (trip && !S.cred) connectCard(trip); }).observe(document.body, { childList: true, subtree: true });
    if (getCred(info.id)) await start(info.id); else if (trip) connectCard(trip);
    dot();
  });
})();
