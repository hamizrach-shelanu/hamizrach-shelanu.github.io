// Trip sync for the public site (hamizrach-shelanu.github.io), asked by Talia 16.12.2026:
// several people who enter the same trip name + password see the same bookings, journal, expenses and lists.
// • End-to-end encrypted: the trip name + password are stretched on the phone (PBKDF2) into a 64-hex trip id and an AES-GCM key.
//   The server (Firestore, project hamizrach-trips) only ever holds the trip id, key ids and ciphertext.
// • Every localStorage key of the open trip ("t.<local id>:<key>", see gate.js) is one encrypted document trips/{tid}/k/{kid};
//   trips/{tid} holds a map v: {kid: version} so a phone reads one document to see what changed.
// • Merge: three-way, against the last synced copy (kept in IndexedDB). Lists of items with an id (or k) are merged item by item,
//   so two people adding expenses at the same time both keep theirs, and a deletion on one phone deletes on the other.
// • Photos and document files (IndexedDB, asked by Talia 16.12.2026: "תמונות ומסמכים גם צריכים להסתנכרן"): each file is encrypted
//   and cut into pieces of 600 KB (one document each, same rules as above); the list of the trip's files is one more synced key
//   (gdSyncFiles), merged item by item like the bookings, so adding or deleting a photo on one phone does the same on the others.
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
  const status = () => ({ on: !!S.cred, busy: S.busy, err: S.err, last: S.last, remote: S.remote, files: F ? { busy: F.busy, left: F.left, up: F.up, down: F.down, full: F.full } : null });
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
      // after the page is shown it never reloads by itself (Talia 27.12.2026): a small note instead
      if (document.documentElement.classList.contains("gd-ready")) toast();
      else if (Date.now() - lastRl > 20000) { sessionStorage.setItem("gdSyncRl", String(Date.now())); location.reload(); return true; }
    }
    S.listeners.add(st => { if (st.remote && !st.busy) { S.remote = false; toast(); } });
    const both = async () => { await cycle(false); await filesCycle(); };
    setTimeout(filesCycle, 1500);
    setInterval(() => { if (document.visibilityState === "visible") both(); }, 25000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") both(); });
    addEventListener("online", () => cycle(false));
    addEventListener("pagehide", () => { if (S.dirty.size) cycle(false); });
    return true;
  }

  // ---------- files: photos and documents ----------
  // the three stores the site keeps files in, created exactly as the site creates them (same indexes)
  const FST = [
    { k: "p", db: "gdJournalPhotos", st: "photos", mk: d => { const s = d.createObjectStore("photos", { keyPath: "id" }); s.createIndex("entry", "entry"); } },
    { k: "d", db: "gdDocs", st: "files", mk: d => { const s = d.createObjectStore("files", { keyPath: "id" }); s.createIndex("lodge", "lodge"); } },
    { k: "f", db: "gdTripFiles", st: "f", mk: d => d.createObjectStore("f", { keyPath: "id" }) }
  ];
  const MAN = "gdSyncFiles", CH = 600 * 1024, FMAX = 15 * 1048576;
  const F = { busy: false, got: 0, full: false, up: 0, down: 0, left: 0 };
  const fdb = {};
  const idbOpen = d => fdb[d.db] || (fdb[d.db] = new Promise((res, rej) => { const r = indexedDB.open(d.db, 1); r.onupgradeneeded = () => d.mk(r.result); r.onsuccess = () => { const x = r.result; x.onversionchange = () => { x.close(); delete fdb[d.db]; }; res(x); }; r.onerror = () => { delete fdb[d.db]; rej(r.error); }; }));
  const ftx = async (d, mode, fn) => { const x = await idbOpen(d); return new Promise((res, rej) => { const t = x.transaction(d.st, mode), q = fn(t.objectStore(d.st)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
  const seenKey = () => "t." + S.id + ".syncfs";
  async function sealBytes(cred, u8) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(cred), u8)); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out); }
  async function openBytes(cred, s) { const u = unb64(s); return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, await aes(cred), u.slice(12))); }
  const chunkKid = (cred, x, i) => kidOf(cred, "f|" + x.id + "|" + x.h + "|" + i);
  const META_OK = v => v === null || ["string", "number", "boolean"].includes(typeof v);
  async function upload(cred, d, rec) {
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    const h = hex(await crypto.subtle.digest("SHA-256", bytes)).slice(0, 24);
    const m = {}; for (const k in rec) if (k !== "blob" && META_OK(rec[k])) m[k] = rec[k];
    const x = { id: d.k + ":" + rec.id, h, n: Math.max(1, Math.ceil(bytes.length / CH)), sz: bytes.length, ty: rec.blob.type || "", m };
    for (let i = 0; i < x.n; i++) await putDoc(cred.tid, await chunkKid(cred, x, i), await sealBytes(cred, bytes.subarray(i * CH, (i + 1) * CH)), Date.now());
    return x;
  }
  async function download(cred, x) {
    const parts = [];
    for (let i = 0; i < x.n; i++) { const c = await getDoc(cred.tid, await chunkKid(cred, x, i)); if (!c) return null; parts.push(await openBytes(cred, c)); }
    const blob = new Blob(parts, { type: x.ty || "" });
    const h = hex(await crypto.subtle.digest("SHA-256", new Uint8Array(await blob.arrayBuffer()))).slice(0, 24);
    return h === x.h ? blob : null;
  }
  // a deleted file: its pieces on the server are emptied (the rules allow no deletes), so they take no room
  async function wipe(cred, x) { try { for (let i = 0; i < x.n; i++) await putDoc(cred.tid, await chunkKid(cred, x, i), "", Date.now()); } catch (e) {} }
  async function filesCycle() {
    if (!S.cred || F.busy) return;
    F.busy = true;
    const cred = S.cred, id = S.id;
    try {
      let seen; try { seen = new Set(JSON.parse(rawGet(seenKey()) || "[]")); } catch (e) { seen = new Set(); }
      const saveSeen = () => rawSet("t." + id + ".syncfs", JSON.stringify([...seen]));
      let man = parse(lget(MAN)); if (!Array.isArray(man)) man = [];
      const mm = new Map(man.filter(x => x && typeof x.id === "string").map(x => [x.id, x]));
      const local = new Map();
      // a store that cannot be read stops the whole round: nothing is deleted on a guess
      for (const d of FST) { const keys = await ftx(d, "readonly", s => s.getAllKeys()); for (const k of keys || []) local.set(d.k + ":" + k, { d, k }); }
      // the phone lost a whole store (the browser cleared it): fetch its files again instead of deleting them for everyone
      for (const d of FST) { const mine = [...seen].filter(f => f[0] === d.k); if (mine.length >= 3 && !mine.some(f => local.has(f))) mine.forEach(f => seen.delete(f)); }
      let changed = false;
      const setMan = () => { const out = [...mm.values()]; P.setItem.call(LS, MAN, JSON.stringify(out)); changed = false; };
      // deleted on this phone: it was here, it is in the list, it is gone now
      for (const x of [...mm.values()]) if (!local.has(x.id) && seen.has(x.id)) { mm.delete(x.id); seen.delete(x.id); changed = true; wipe(cred, x); }
      // deleted on another phone: it was here and synced, and the shared list no longer has it
      for (const [fid, l] of local) if (!mm.has(fid) && seen.has(fid)) { try { await ftx(l.d, "readwrite", s => s.delete(l.k)); seen.delete(fid); F.got++; } catch (e) {} }
      if (changed) setMan(); saveSeen();
      const todo = [...mm.values()].filter(x => !local.has(x.id) && !seen.has(x.id));
      const fresh = [...local].filter(([fid]) => !mm.has(fid) && !seen.has(fid));
      F.left = todo.length + fresh.length; emit();
      // from the other phones
      for (const x of todo) {
        if (!S.cred || S.id !== id) break;
        const d = FST.find(f => f.k === x.id[0]); if (!d) { F.left--; continue; }
        try {
          const blob = await download(cred, x);
          if (blob) { const key = x.m && x.m.id != null ? x.m.id : x.id.slice(2); await ftx(d, "readwrite", s => s.put({ ...x.m, id: key, blob })); seen.add(x.id); saveSeen(); F.got++; F.down++; }
        } catch (e) {}
        F.left--; emit();
      }
      // from this phone
      for (const [fid, l] of fresh) {
        if (!S.cred || S.id !== id || F.full) break;
        try {
          const rec = await ftx(l.d, "readonly", s => s.get(l.k));
          if (rec && rec.blob instanceof Blob && rec.blob.size <= FMAX) {
            const x = await upload(cred, l.d, rec);
            mm.set(fid, x); seen.add(fid); saveSeen(); setMan(); F.up++;
          }
        } catch (e) { if (/ 429| 403| 413/.test(String(e && e.message))) F.full = true; }
        F.left--; emit();
      }
      if (changed) setMan();
    } catch (e) { }
    finally { F.busy = false; emit(); if (F.got > 0 && !document.getElementById("sy-toast")) { F.got = 0; toast("יש עדכונים בתמונות ובמסמכים מהשותפים לטיול"); } }
  }

  // ---------- what gate.js calls ----------
  window.__sync = {
    avail: true,
    async remember(id, name, pw) { const c = await derive(name, pw); rawSet(credKey(id), JSON.stringify(c)); return c; },
    async exists(name, pw) { const c = await derive(name, pw); const m = await getMeta(c.tid); return m !== null; },
    on: f => S.listeners.add(f), status, now: () => cycle(false), files: () => filesCycle(), merge3, mergeStr, derive,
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
    c.innerHTML = `<b>חדש: הטיול יכול להסתנכרן בין כמה טלפונים</b><br>מקלידים פעם אחת את סיסמת הטיול, ומאז כל מי שנכנס עם אותו שם וסיסמה רואה את אותן הזמנות, יומן, הוצאות, תמונות ומסמכים. הכול מוצפן בסיסמה שלכם.
<form><input type="password" autocomplete="current-password" placeholder="סיסמת הטיול" aria-label="סיסמת הטיול"><button>לחבר</button></form><div class="m" role="alert"></div>`;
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
  // texts written before syncing said "kept only on this phone"; inside a synced trip that is no longer so (17.12.2026)
  const SAY = [
    ["הכול נשמר רק בטלפון הזה.", "הכול מסתנכרן עם מי שנכנס לטיול עם השם והסיסמה."],
    ["הכול נשמר רק במכשיר הזה.", "הכול מסתנכרן עם מי שנכנס לטיול עם השם והסיסמה."],
    ["ההזמנות נשמרות רק במכשיר הזה.", "ההזמנות מסתנכרנות עם כל מי שבטיול."],
    ["בלי סנכרון, ההוצאות נשמרות רק במכשיר הזה. הקישור מצרף אותן לרשימה של מי שנוסע איתכם בלי למחוק את מה שכבר יש שם.", "ההוצאות מסתנכרנות לבד עם כל מי שבטיול. הקישור מיועד למי שנוסע איתכם ועוד לא נכנס לטיול."],
    ["התאריכים, הסימונים, התקציבים וההעדפות נשמרים רק במכשיר הזה. כדי שיופיעו גם במכשיר של מי שנוסע איתכם: מעתיקים את הטקסט, שולחים, ובמכשיר השני מדביקים ולוחצים ״לייבא״.", "התאריכים, הסימונים, התקציבים וההעדפות מסתנכרנים לבד עם כל מי שבטיול. ההעברה כאן מיועדת רק למי שעוד לא נכנס לטיול."],
    ["התקציב נשמר רק במכשיר הזה, ועובר לטלפון השני עם ״העברה לטלפון השני״ ב״הטיול שלכם״ ← ״תאריכים״.", "התקציב מסתנכרן לבד עם כל מי שבטיול."],
    ["הקבצים נשמרים רק בטלפון הזה ולא נכנסים לגיבוי.", "הקבצים מסתנכרנים, מוצפנים, עם כל מי שבטיול."],
    ["נשמר רק בטלפון הזה, לא נשלח לשום מקום.", "מסתנכרן, מוצפן, רק עם מי שבטיול."],
    ["נשמר רק במכשיר הזה. כדי שגם למי שנוסע איתכם תהיה הרשימה, שלחו את הקישור.", "מסתנכרן עם כל מי שבטיול. מי שעוד לא נכנס לטיול יכול לקבל את הרשימה בקישור."],
    ["מה שכתבתם נשמר לבד, אבל רק בדפדפן הזה ובמכשיר הזה.", "מה שכתבתם נשמר לבד ומסתנכרן עם כל מי שבטיול."],
    ["כרגע אין העלאת תמונות. אפשר לרשום מה התמונה שרציתם לזכור, והתמונות עצמן נשארות בגלריה.", "אפשר להוסיף תמונות לכל יום (📷 הוספת תמונות), לשתף את היום בוואטסאפ ולהכין ממנו סטורי."],
    ["אין גיבוי בין מכשירים. תעתיקו את היומן מדי פעם ותשמרו אותו בהערות או במייל.", "היומן והתמונות מסתנכרנים עם כל מי שבטיול, כך שיש להם עותק גם בטלפון השני."],
    ["מה שכתבתם נשאר רק במכשיר הזה. אי אפשר להעלות בו תמונות.", "מה שכתבתם מסתנכרן עם כל מי שבטיול, ואפשר להוסיף תמונות."],
    ["מה שכתבתם נשאר רק במכשיר הזה.", "מה שכתבתם מסתנכרן עם כל מי שבטיול."],
    ["הסימונים נשמרים רק במכשיר הזה.", "הסימונים מסתנכרנים עם כל מי שבטיול."],
    ["נשמר במכשיר הזה", "נשמר ומסתנכרן עם כל מי שבטיול"]
  ];
  function relabel() {
    if (!S.cred) return;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => /רק (ב)?(מכשיר|טלפון|דפדפן) הזה|אין העלאת תמונות|אין גיבוי בין|אי אפשר להעלות בו תמונות|נשמר רק ב|נשאר רק ב|נשמרים רק ב|^נשמר במכשיר הזה$/.test(n.data) ? 1 : 2 });
    const hits = []; while (w.nextNode()) hits.push(w.currentNode);
    for (const n of hits) { let t = n.data; for (const [a, b] of SAY) if (t.includes(a)) t = t.split(a).join(b); if (t !== n.data) n.data = t; }
  }
  function toast(msg) {
    if (document.getElementById("sy-toast")) return;
    const t = document.createElement("div"); t.id = "sy-toast"; t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;inset-inline:12px;bottom:84px;z-index:9999;max-width:520px;margin:0 auto;background:#3b2716;color:#fff8ef;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:center;font-size:15px;box-shadow:0 6px 24px #0004";
    t.innerHTML = '<span style="flex:1">' + (msg || "יש עדכונים חדשים מהשותפים לטיול") + '</span><button type="button" style="min-height:40px;border:0;border-radius:99px;padding:0 16px;background:#fff8ef;color:#7a2a10;font:inherit;font-weight:700">להציג</button><button type="button" aria-label="סגירה" style="min-height:40px;min-width:40px;border:0;background:none;color:#fff8ef;font-size:18px">✕</button>';
    const [a, x] = t.querySelectorAll("button"); a.onclick = () => location.reload(); x.onclick = () => t.remove();
    document.body.appendChild(t);
  }
  const onReady = f => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
  onReady(async () => {
    addCss();
    const info = window.__tripInfo; if (!info || !window.__gate) return;
    const trip = Object.values(window.__gate.reg()).find(t => t.id === info.id);
    S.listeners.add(dot);
    let rl = 0; new MutationObserver(() => { dot(); if (trip && !S.cred) connectCard(trip); if (S.cred && !rl) rl = requestAnimationFrame(() => { rl = 0; relabel(); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    if (getCred(info.id)) await start(info.id); else if (trip) connectCard(trip);
    dot(); relabel();
  });
})();
