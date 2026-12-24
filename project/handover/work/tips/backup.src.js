// "גיבוי והעברת נתונים" (she asked 2026-12-08, after an old copy on the home-screen icon kept her data out of reach):
// one button copies everything this phone keeps (journal, bookings, expenses, people, lists, checks) as one text,
// and the same box pastes it back, on this phone or another copy of the site. Pasting MERGES item by item (by id): nothing is lost on either side.
// Photos and documents stay on the phone (they are too big for copied text); the box says how many.
const SKIP = /^(myVoiceMe|myConvCur|gdExpCur|gdExpView|gdUpd:|gdSB:|gdPhotoMig|gdBkPrev)/;
const isObj = x => x !== null && typeof x === "object" && !Array.isArray(x);
const idOf = x => isObj(x) ? (x.id != null ? "i" + x.id : x.k != null ? "k" + x.k : null) : null;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a two-way union: what either side has is kept; the same item (same id) on both sides is combined field by field, the pasted copy winning a tie
function union(mine, theirs) {
  if (mine === undefined) return theirs;
  if (theirs === undefined || same(mine, theirs)) return mine;
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    if ([...mine, ...theirs].every(x => idOf(x) != null)) {
      const tm = new Map(theirs.map(x => [idOf(x), x])), out = [], seen = new Set();
      for (const x of mine) { const id = idOf(x); if (seen.has(id)) continue; seen.add(id); out.push(tm.has(id) ? union(x, tm.get(id)) : x); }
      for (const x of theirs) { const id = idOf(x); if (!seen.has(id)) { seen.add(id); out.push(x); } }
      return out;
    }
    if ([...mine, ...theirs].every(x => x === null || typeof x !== "object")) { const s = new Set(mine.map(String)); return [...mine, ...theirs.filter(x => !s.has(String(x)))]; }
    return theirs.length >= mine.length ? theirs : mine;
  }
  if (isObj(mine) && isObj(theirs)) { const out = { ...mine }; for (const k in theirs) out[k] = k in mine ? union(mine[k], theirs[k]) : theirs[k]; return out; }
  return theirs;
}
const parse = s => { try { return JSON.parse(s); } catch (e) { return undefined; } };
// only this trip's data (17.12.2026): inside a trip the phone keeps every trip under "t.<id>:", and the trips list and
// password checks are the phone's own, so a backup made in one trip never carries another trip's data or the trips list
const NOPACK = /^(gdTrips|gdTripCur|gdTripAdopted|hmP|hmD|hmNoCount|react-router-scroll-positions)$/;
const keys = () => {
  const raw = Object.keys(localStorage), t = window.__tripInfo, pre = t ? "t." + t.id + ":" : null;
  const ks = pre ? raw.filter(k => k.startsWith(pre)).map(k => k.slice(pre.length)) : raw.filter(k => !k.startsWith("t."));
  return [...new Set(ks)].filter(k => !SKIP.test(k) && !NOPACK.test(k) && !k.startsWith("t."));
};
const countPhotos = () => new Promise(res => {
  let n = 0, left = 2; const done = () => { if (--left === 0) res(n); };
  for (const [db, st] of [["gdJournalPhotos", "photos"], ["gdDocs", "docs"]]) {
    try { const r = indexedDB.open(db); r.onsuccess = () => { try { const d = r.result; if (!d.objectStoreNames.contains(st)) { d.close(); return done(); } const q = d.transaction(st).objectStore(st).count(); q.onsuccess = () => { n += q.result || 0; d.close(); done(); }; q.onerror = () => { d.close(); done(); }; } catch (e) { done(); } }; r.onerror = done; r.onupgradeneeded = () => { try { r.transaction.abort(); } catch (e) {} }; } catch (e) { done(); }
  }
});
const pack = () => "GDBACKUP1:" + JSON.stringify({ v: 1, t: Date.now(), d: Object.fromEntries(keys().map(k => [k, localStorage.getItem(k)])) });
function unpack(text) {
  const m = String(text || "").trim().match(/GDBACKUP1:(\{[\s\S]*\})/);
  const o = m && parse(m[1]);
  return o && isObj(o.d) ? o : null;
}
function restore(o) {
  try { localStorage.setItem("gdBkPrev", pack()); } catch (e) {}           // what was here before, in case it is needed
  let n = 0;
  for (const [k, v] of Object.entries(o.d)) {
    if (SKIP.test(k) || NOPACK.test(k) || k.startsWith("t.") || typeof v !== "string") continue;
    const cur = localStorage.getItem(k);
    if (cur === v) continue;
    let out = v;
    if (cur !== null) { const a = parse(cur), b = parse(v); out = a !== undefined && b !== undefined ? JSON.stringify(union(a, b)) : v; }
    if (out !== cur) { localStorage.setItem(k, out); n++; }
  }
  return n;
}
const when = t => { const d = new Date(t); return `${d.getDate()}.${d.getMonth() + 1} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
if (!document.getElementById("bk-css")) {
  const s = document.createElement("style"); s.id = "bk-css";
  s.textContent = `
.bkx{max-width:720px;margin:28px auto 0;border:1px solid #ecd9c2;border-radius:16px;background:#fffdf8}
.bkx>summary{list-style:none;cursor:pointer;padding:13px 16px;font-weight:700;color:#7a2a10;display:flex;align-items:center;gap:8px}
.bkx>summary::-webkit-details-marker{display:none}
.bkx>summary::after{content:"▾";margin-inline-start:auto}
.bkx[open]>summary::after{content:"▴"}
.bkx>summary small{font-weight:400;color:#7b6852}
.bkx-in{padding:0 16px 16px;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.55;color:#3b2716}
.bkx-in p{margin:0}
.bkx-b{border:0;border-radius:99px;padding:11px 18px;font:inherit;font-weight:700;background:#7a2a10;color:#fff;cursor:pointer;min-height:44px}
.bkx-b.g{background:#fff;color:#7a2a10;border:1px solid #d9b48a}
.bkx-in textarea{width:100%;min-height:90px;border:1px solid #d9b48a;border-radius:12px;padding:10px;font:inherit;font-size:16px;box-sizing:border-box;direction:ltr}
.bkx-msg{font-size:14px;color:#1f5a43;min-height:1em}
.bkx-msg.e{color:#a5431a}
.bkx-h{font-weight:700;color:#7a2a10;margin-top:6px}`;
  document.head.appendChild(s);
}
const build = () => {
  const el = document.createElement("details"); el.className = "bkx";
  el.innerHTML = `<summary>גיבוי והעברת נתונים <small>יומן, הזמנות, הוצאות ורשימות</small></summary><div class="bkx-in">
<p>כפתור אחד מעתיק את כל מה שנשמר בטלפון הזה. כדאי להדביק את זה בוואטסאפ לעצמכם מדי פעם, ככה תמיד יש עותק.</p>
<button type="button" class="bkx-b" data-a="copy">העתקת גיבוי</button>
<div class="bkx-msg" data-m="copy"></div>
<div class="bkx-h">החזרה מגיבוי</div>
<p>מדביקים כאן גיבוי שהעתקתם (גם מעותק אחר של האתר) ולוחצים. מה שכבר נמצא כאן נשאר, ומה שבגיבוי מתווסף אליו.</p>
<textarea data-t aria-label="הדבקת גיבוי" placeholder="GDBACKUP1:…"></textarea>
<button type="button" class="bkx-b g" data-a="restore">החזרה מהגיבוי</button>
<div class="bkx-msg" data-m="restore"></div></div>`;
  el.addEventListener("toggle", async () => {
    if (!el.open) return;
    const n = await countPhotos(), m = el.querySelector('[data-m="copy"]');
    if (n && !m.textContent) m.textContent = `תמונות ומסמכים (${n}) לא נכנסים לגיבוי, הם נשארים בטלפון.`;
  });
  el.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-a]"); if (!b) return;
    if (b.dataset.a === "copy") {
      const m = el.querySelector('[data-m="copy"]'), text = pack();
      try { await navigator.clipboard.writeText(text); m.className = "bkx-msg"; m.textContent = `הועתק (${keys().length} פריטים, ${when(Date.now())}). עכשיו להדביק בוואטסאפ לעצמכם או בעותק השני של האתר.`; }
      catch (e) { const t = el.querySelector("[data-t]"); t.value = text; t.focus(); t.select(); m.className = "bkx-msg e"; m.textContent = "הטלפון לא נתן להעתיק אוטומטית: הגיבוי סומן בתיבה למטה, לוחצים עליו ובוחרים ״העתק״."; }
      return;
    }
    const m = el.querySelector('[data-m="restore"]'), o = unpack(el.querySelector("[data-t]").value);
    if (!o) { m.className = "bkx-msg e"; m.textContent = "זה לא נראה כמו גיבוי מהאתר. צריך להדביק את כל הטקסט, מ־GDBACKUP1 ועד הסוף."; return; }
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = `לאשר: להוסיף את הגיבוי מ־${when(o.t)}`; m.className = "bkx-msg"; m.textContent = "לחיצה נוספת מוסיפה את הנתונים. שום דבר שכבר כאן לא נמחק."; return; }
    const n = restore(o); m.className = "bkx-msg"; m.textContent = n ? `נוספו נתונים ב־${n} חלקים. הדף מתרענן…` : "הכול כבר היה כאן, לא היה מה להוסיף.";
    b.dataset.sure = ""; b.textContent = "החזרה מהגיבוי";
    if (n) setTimeout(() => location.reload(), 1200);
  });
  return el;
};
const put = () => {
  const root = document.getElementById("root"); if (!root) return;
  const host = root.querySelector("main") || root, foot = host.querySelector(":scope > .amy-foot");
  let el = document.querySelector(".bkx");
  if (el && el.parentElement === host && (foot ? el.nextElementSibling === foot : !el.nextElementSibling)) return;
  el = el || build();
  if (foot) host.insertBefore(el, foot); else host.appendChild(el);
};
window.__bk = { pack, unpack, restore, union };
put(); if (!window.__bkObs) { window.__bkObs = new MutationObserver(() => { clearTimeout(window.__bkT); window.__bkT = setTimeout(put, 350); }); window.__bkObs.observe(document.body, { childList: true, subtree: true }); }
return "backup ok";
