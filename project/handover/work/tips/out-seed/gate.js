// Entry screen (Talia asked 15.12.2026): "new trip" or "we already have a trip", with a trip name and a password,
// (no recovery: a forgotten password means a new trip). Each trip's personal data is kept apart: every localStorage key the
// site uses is stored under "t.<trip id>:<key>" while a trip is open. For now everything stays on this phone (structure
// only); when the site moves to its own server, the same screen and the same per-trip keys can be synced there.
(function () {
  "use strict";
  const LS = window.localStorage, P = Storage.prototype;
  const raw = { get: P.getItem, set: P.setItem, del: P.removeItem };
  const R = { get: k => raw.get.call(LS, k), set: (k, v) => raw.set.call(LS, k, v), del: k => raw.del.call(LS, k) };
  const REG = "gdTrips", CUR = "gdTripCur";
  // keys of the phone itself, never of one trip
  const DEVICE = new Set([REG, CUR, "gdTripAdopted", "react-router-scroll-positions", "hmP", "hmD", "hmNoCount"]);
  const reg = () => { try { return JSON.parse(R.get(REG)) || {}; } catch (e) { return {}; } };
  const saveReg = o => R.set(REG, JSON.stringify(o));
  const nkey = s => String(s || "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
  const test = !!navigator.webdriver && !window.__gateForce;   // automated tests see the site as before

  // ---------- per-trip storage ----------
  function useTrip(id) {
    const pre = "t." + id + ":", map = k => (DEVICE.has(String(k)) || String(k).startsWith("t.")) ? String(k) : pre + k;
    P.getItem = function (k) { return this === LS ? raw.get.call(this, map(k)) : raw.get.call(this, k); };
    P.setItem = function (k, v) { return this === LS ? raw.set.call(this, map(k), v) : raw.set.call(this, k, v); };
    P.removeItem = function (k) { return this === LS ? raw.del.call(this, map(k)) : raw.del.call(this, k); };
  }
  // the first trip opened on a phone takes the data already saved there (nothing is deleted)
  function adopt(id) {
    if (R.get("gdTripAdopted")) return;
    const pre = "t." + id + ":";
    for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (!k || DEVICE.has(k) || k.startsWith("t.")) continue; if (R.get(pre + k) === null) R.set(pre + k, R.get(k)); }
    R.set("gdTripAdopted", id);
  }

  // ---------- passwords and recovery codes (PBKDF2 on the phone; only hashes are kept) ----------
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
  async function hash(secret, salt) {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 120000 }, k, 256));
  }

  // Photos and document files (IndexedDB) are kept apart per trip too (16.12.2026, for syncing them): each trip opens its own
  // copy of these databases ("name@tripid"). The first trip opened on a phone keeps the original ones, as it keeps the old keys.
  const FILEDB = /^(gdJournalPhotos|gdDocs|gdTripFiles)$/;
  function useTripFiles(id) {
    if (R.get("gdTripAdopted") === id || !window.IDBFactory) return;
    const io = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ver) { const n = FILEDB.test(String(name)) ? name + "@" + id : name; return ver === undefined ? io.call(this, n) : io.call(this, n, ver); };
  }
  const cur = R.get(CUR), trips = reg(), mine = cur && Object.values(trips).find(t => t.id === cur);
  if (mine) { useTrip(mine.id); useTripFiles(mine.id); window.__tripInfo = { id: mine.id, name: mine.name }; }
  window.__gate = { reg, nkey, hash, test, open: () => gate(), exit() { R.del(CUR); try { sessionStorage.setItem("gdViewNext", "guide"); } catch (e) {} location.reload(); } };

  // ---------- the trip's name in the top bar, with switching ----------
  function topChip() {
    const box = document.querySelector(".gd-topbar-links"); if (!box) return;
    if (!mine) { if (box.textContent) box.textContent = ""; return; }
    if (box.querySelector(".gt-chip")) return;
    box.textContent = "";
    const b = document.createElement("button"); b.type = "button"; b.className = "gt-chip"; b.textContent = "🧳 " + mine.name;
    b.setAttribute("aria-label", "הטיול: " + mine.name + ". לחיצה להחלפת טיול");
    b.onclick = () => { if (confirm("לצאת מהטיול \"" + mine.name + "\"? הנתונים שלו נשארים שמורים בטלפון, ונכנסים אליו שוב עם השם והסיסמה.")) window.__gate.exit(); };
    box.appendChild(b);
  }
  const css = `.gd-topbar-links{visibility:visible!important}.gt-chip{border:1px solid #fff6;background:#fff2;color:#fff;border-radius:999px;padding:6px 12px;min-height:36px;font:inherit;font-size:14px;cursor:pointer;max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gt{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:#fdf6ec;color:#3b2716;padding:20px;overflow:auto;direction:rtl;font-family:inherit}
#gt .box{width:100%;max-width:360px;margin:auto;text-align:center;display:flex;flex-direction:column;gap:10px}
#gt .logo{width:84px;height:84px;margin:0 auto 4px;border-radius:22px;background:#bb4f1d;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px #0002}
#gt h1{font-size:26px;margin:4px 0 0}#gt p{margin:0 0 6px;color:#6b5a4a;line-height:1.5}
#gt form,#gt .scr{display:none;flex-direction:column;gap:10px}#gt .on{display:flex}
#gt input{font:inherit;font-size:17px;padding:12px 14px;border:1px solid #d9b48a;border-radius:12px;background:#fff;color:#3b2716;text-align:right}
#gt button{font:inherit;font-size:17px;font-weight:700;border:0;border-radius:12px;padding:12px 16px;min-height:48px;background:#a5431a;color:#fff;cursor:pointer}
#gt button.ghost{background:#fff;color:#a5431a;border:1.5px solid #d9b48a}
#gt button.lnk{background:none;color:#a5431a;font-weight:400;font-size:15px;text-decoration:underline;padding:6px;min-height:40px}
#gt .show{font-size:14px;color:#6b5a4a;display:flex;gap:6px;align-items:center;justify-content:center}
#gt .err{color:#b5332a;min-height:1.4em}#gt small{color:#6b5a4a;line-height:1.45;font-size:13.5px}`;
  function addCss() { if (document.getElementById("gt-css")) return; const s = document.createElement("style"); s.id = "gt-css"; s.textContent = css; document.head.appendChild(s); }

  // ---------- the entry screen ----------
  function gate() {
    if (document.getElementById("gt")) return;
    addCss(); document.documentElement.style.overflow = "hidden";
    const g = document.createElement("div"); g.id = "gt"; g.setAttribute("role", "dialog"); g.setAttribute("aria-modal", "true"); g.setAttribute("aria-label", "כניסה לטיול");
    const pw = (id, ph, ac) => `<input id="${id}" type="password" autocomplete="${ac}" placeholder="${ph}" aria-label="${ph}">`;
    const show = id => `<label class="show"><input type="checkbox" data-show="${id}"> להציג סיסמה</label>`;
    g.innerHTML = `<div class="box"><div class="logo" aria-hidden="true"><svg viewBox="0 0 64 64" width="56" height="56"><path d="M14 40q18-22 36 0" stroke="#fff4e4" stroke-width="5" fill="none"/></svg></div><h1>המזרח שלנו</h1><p id="gt-msg">המדריך והכלים לטיול שלכם</p>
<div class="scr on" id="gt-pick"><button type="button" data-go="new">פתיחת טיול חדש</button><button type="button" class="ghost" data-go="in">כבר יש לנו טיול: כניסה</button>
<button type="button" class="lnk" data-x="1">חזרה למדריך</button><small>כל טיול נפרד ופרטי: ההזמנות, היומן, ההוצאות והמועדפים שלו נפתחים רק עם השם והסיסמה. ${window.__sync ? "הטיול נשמר מוצפן, ומסתנכרן בין כל מי שנכנס עם אותו שם וסיסמה." : "בגרסה הזאת הטיול נשמר בטלפון הזה בלבד."}</small></div>
<form id="gt-new"><input id="gn" autocomplete="username" placeholder="שם לטיול (למשל: המזרח 2027)" aria-label="שם לטיול" maxlength="60">${pw("gn1", "סיסמה (8 תווים לפחות)", "new-password")}${pw("gn2", "שוב, לאימות", "new-password")}${show("gn1,gn2")}<button>פתיחת הטיול</button>
<small>שם הטיול והסיסמה הם הכניסה${window.__sync ? ", ומי שמקבל אותם מצטרף לטיול ורואה את אותו מידע" : ""}. כדאי לשמור אותם: אין אפשרות לשחזר סיסמה.</small><button type="button" class="lnk" data-go="pick">חזרה</button></form>
<form id="gt-in"><input id="gi" autocomplete="username" placeholder="שם הטיול" aria-label="שם הטיול" maxlength="60">${pw("gi1", "סיסמה", "current-password")}${show("gi1")}<button>כניסה</button>
<button type="button" class="lnk" data-go="pick">חזרה</button></form>
<div class="err" id="gt-err" role="alert"></div></div>`;
    document.body.appendChild(g);
    const $ = s => g.querySelector(s), err = t => { $("#gt-err").textContent = t || ""; };
    const screen = id => { g.querySelectorAll(".scr,form").forEach(x => x.classList.toggle("on", x.id === "gt-" + id)); err(""); const f = g.querySelector("#gt-" + id + " input"); if (f) f.focus(); };
    const enter = id => { R.set(CUR, id); try { sessionStorage.setItem("gdViewNext", "trip"); } catch (e) {} location.reload(); };
    const close = () => { g.remove(); document.documentElement.style.overflow = ""; const r = document.getElementById("root"); if (r) { r.removeAttribute("aria-hidden"); r.inert = false; } document.querySelector('.vw-tabs [data-v="trip"]')?.focus(); };
    g.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    g.addEventListener("click", e => { if (e.target.closest("[data-x]")) return close(); const b = e.target.closest("[data-go]"); if (b) { screen(b.dataset.go); } });
    g.addEventListener("change", e => { const c = e.target.closest("[data-show]"); if (c) c.dataset.show.split(",").forEach(id => { $("#" + id).type = c.checked ? "text" : "password"; }); });
    const busy = (f, on) => { const b = f.querySelector("button:not([type=button])"); b.disabled = on; b.style.opacity = on ? ".6" : ""; };
    $("#gt-new").addEventListener("submit", async e => {
      e.preventDefault(); const f = e.target, name = $("#gn").value.trim(), a = $("#gn1").value, b2 = $("#gn2").value;
      if (name.length < 2) return err("צריך שם לטיול.");
      if (a.length < 8) return err("הסיסמה צריכה 8 תווים לפחות.");
      if (a !== b2) return err("שתי הסיסמאות לא זהות.");
      const T = reg(), k = nkey(name); if (T[k]) return err("כבר יש בטלפון הזה טיול בשם הזה. נכנסים אליו, או בוחרים שם אחר.");
      busy(f, true);
      try { const id = rnd(8), salt = rnd(16);
        T[k] = { id, name, salt, pw: await hash(a, salt), t: Date.now() }; saveReg(T);
        if (!Object.values(T).some(t => t.id !== id)) adopt(id);
        if (window.__sync) { try { await window.__sync.remember(id, name, a); } catch (x) {} }
        // anonymous count of new trips (asked by Talia 17.12.2026): one hit, no name, no data; skipped for tests and ?nocount phones
        // keepalive + a short wait: the reload in enter() used to cancel the request before it left the phone (fixed 19.12.2026)
        try { if (!navigator.webdriver && !R.get("hmNoCount") && /github\.io$/.test(location.hostname)) await Promise.race([fetch("https://abacus.jasoncameron.dev/hit/hamizrach-shelanu-gh/trips", { mode: "cors", keepalive: true }).catch(() => {}), new Promise(r => setTimeout(r, 1500))]); } catch (x) {}
        enter(id);
      } catch (x) { err("משהו השתבש. נסו שוב."); } finally { busy(f, false); }
    });
    $("#gt-in").addEventListener("submit", async e => {
      e.preventDefault(); const f = e.target, name = $("#gi").value.trim(), pw1 = $("#gi1").value, T = reg(), t = T[nkey(name)];
      if (!t && !window.__sync) return err("לא מצאנו בטלפון הזה טיול בשם הזה. בודקים את האיות. בגרסה הזאת כל טיול שמור רק בטלפון שבו נפתח.");
      busy(f, true);
      try {
        if (t) {
          if ((await hash(pw1, t.salt)) !== t.pw) return err("הסיסמה לא נכונה. אפשר לנסות שוב.");
          if (window.__sync && !window.__sync.has(t.id)) { try { await window.__sync.remember(t.id, t.name, pw1); } catch (x) {} }
          return enter(t.id);
        }
        if (name.length < 2 || !pw1) return err("צריך שם טיול וסיסמה.");
        let found = false;
        try { found = await window.__sync.exists(name, pw1); } catch (x) { return err("אין חיבור לאינטרנט כרגע. מנסים שוב כשיש קליטה."); }
        if (!found) return err("לא מצאנו טיול עם השם והסיסמה האלה. בודקים את האיות ואת הסיסמה (יש הבדל בין אותיות גדולות וקטנות).");
        const id = rnd(8), salt = rnd(16);
        T[nkey(name)] = { id, name, salt, pw: await hash(pw1, salt), t: Date.now() }; saveReg(T);
        await window.__sync.remember(id, name, pw1);
        enter(id);
      } catch (x) { err("משהו השתבש. נסו שוב."); } finally { busy(f, false); }
    });
    // keep the page behind it out of reach of the keyboard and screen readers
    const root = document.getElementById("root"); if (root) root.setAttribute("aria-hidden", "true"), root.inert = true;
    $("[data-go=new]").focus();
  }

  const onReady = f => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", f) : f();
  onReady(() => {
    addCss();
    let n = 0; const tick = () => { topChip(); if (++n < 600 && !document.querySelector(".gt-chip") && mine) setTimeout(tick, 100); }; tick();
    new MutationObserver(() => topChip()).observe(document.body, { childList: true, subtree: true });
  });
})();

// Map labels (Talia, 16.12.2026, iPhone screenshot: "האותיות הפוכות"): the map labels were drawn as left-to-right text, and Safari
// then lays Hebrew out letter by letter in reverse. Make each label right-to-left and swap its anchor, so it stays in the same place.
(function () {
  const fix = () => document.querySelectorAll('svg text[direction="ltr"]').forEach(t => {
    if (!/[֐-׿]/.test(t.textContent)) return;
    const a = t.getAttribute("text-anchor");
    t.setAttribute("direction", "rtl");
    if (a === "start") t.setAttribute("text-anchor", "end"); else if (a === "end") t.setAttribute("text-anchor", "start");
  });
  const go = () => { fix(); new MutationObserver(fix).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
