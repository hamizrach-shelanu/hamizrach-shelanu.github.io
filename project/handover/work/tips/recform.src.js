// "שלחו לנו המלצה" (she asked 2026-12-12): under each destination's recommendations, a short form that turns a friend's tip into a WhatsApp message to Talia.
// Nothing is published by the form: she reads it, and Claude adds it to the site only after she approves.
// The page cannot send anything itself (the artifact frame blocks other servers), so the message leaves through a plain WhatsApp link.
(() => {
  if (window.__rfOn) return; window.__rfOn = 1;
  const PHONE = "972506769095"; // her WhatsApp number in international form (e.g. 9725XXXXXXXX); empty: WhatsApp asks whom to send to
  const CATS = ["מסעדה", "בית קפה", "אטרקציה", "חוף", "ספא / עיסוי", "כושר / יוגה", "שוק", "לינה", "אחר"];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let n = 0;
  // rc: a destination's recommendations (the form under it). free: the form from the menu (17.12.2026), with a field for where it is
  function build(rc, free) {
    const dest0 = rc ? rc.dataset.k || "" : "";
    const id = "rf" + (++n);
    const w = document.createElement("div");
    w.className = "rf-wrap";
    w.innerHTML = `<button type="button" class="rf-open" aria-expanded="false" aria-controls="${id}">💌 הייתם כאן? ספרו מה שווה ומה פחות</button>
<form class="rf-form" id="${id}" hidden novalidate>
${free ? `<label>איפה זה? (עיר או אי) *<input name="d" required maxlength="80" autocomplete="off" list="${id}-dl" placeholder="למשל: קו טאו"><datalist id="${id}-dl">${dests().map(d => `<option value="${esc(d)}">`).join("")}</datalist></label>` : ""}
 <p class="rf-intro"><b>למה וואטסאפ?</b> כי ככה ההמלצה מגיעה ישר אלינו. ספרו מה אתם ממליצים, וגם מה פחות שווה. אנחנו בודקים, מכניסים לאתר, וזה עוזר לעוד מטיילים.</p>
 <label>שם המקום *<input name="n" required maxlength="120" autocomplete="off"></label>
 <label>ממליצים?<select name="r"><option>ממליצים בחום</option><option>סביר</option><option>פחות ממליצים</option></select></label>
 <label>סוג<select name="c">${CATS.map(c => `<option>${esc(c)}</option>`).join("")}</select></label>
 <label>מה טוב שם, ומה פחות? *<textarea name="w" required rows="3" maxlength="600"></textarea></label>
 <label>טיפ למי שמגיע <small>(לא חובה)</small><textarea name="t" rows="2" maxlength="400"></textarea></label>
 <label>קישור לגוגל מפות <small>(לא חובה)</small><input name="u" type="url" inputmode="url" maxlength="500" placeholder="https://maps.app.goo.gl/…"></label>
 <label>השם שלכם <small>(לא חובה)</small><input name="b" maxlength="60" autocomplete="name"></label>
 <p class="rf-err" role="alert" hidden></p>
 <div class="rf-acts"><a class="rf-wa" href="#" target="_blank" rel="noopener noreferrer">שליחה בוואטסאפ</a><button type="button" class="rf-copy">העתקת הטקסט</button></div>
 <p class="rf-done" aria-live="polite"></p>
</form>`;
    const f = w.querySelector("form"), btn = w.querySelector(".rf-open"), wa = w.querySelector(".rf-wa"), err = w.querySelector(".rf-err"), done = w.querySelector(".rf-done");
    btn.addEventListener("click", () => { const o = f.hidden; f.hidden = !o; btn.setAttribute("aria-expanded", String(o)); if (o) f.querySelector("input").focus(); });
    const text = () => {
      const v = k => (f.elements[k].value || "").trim();
      const dest = free ? v("d") : dest0;
      const lines = ["💌 המלצה לאתר \"המזרח שלנו\"", "יעד: " + dest, "מקום: " + v("n"), "סוג: " + v("c"), "המלצה: " + v("r"), "מה טוב ומה פחות: " + v("w")];
      if (v("t")) lines.push("טיפ: " + v("t"));
      if (v("u")) lines.push("מפה: " + v("u"));
      if (v("b")) lines.push("ממליץ/ה: " + v("b"));
      return lines.join("\n");
    };
    const check = () => {
      const miss = [];
      if (free && !f.elements.d.value.trim()) miss.push("איפה זה");
      if (!f.elements.n.value.trim()) miss.push("שם המקום");
      if (!f.elements.w.value.trim()) miss.push("מה טוב שם, ומה פחות");
      const u = f.elements.u.value.trim();
      if (u && !/^https:\/\//i.test(u)) { err.textContent = "הקישור צריך להתחיל ב־https://. אפשר גם להשאיר ריק."; err.hidden = false; return false; }
      if (miss.length) { err.textContent = "חסר: " + miss.join(", ") + "."; err.hidden = false; return false; }
      err.hidden = true; return true;
    };
    const refresh = () => { wa.href = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text()); };
    f.addEventListener("input", () => { refresh(); if (!err.hidden) check(); });
    f.addEventListener("submit", e => e.preventDefault());
    wa.addEventListener("click", e => { if (!check()) { e.preventDefault(); return; } refresh(); done.textContent = "נפתח וואטסאפ. אם לא נפתח, אפשר להעתיק את הטקסט ולשלוח ידנית."; });
    w.querySelector(".rf-copy").addEventListener("click", async () => {
      if (!check()) return;
      try { await navigator.clipboard.writeText(text()); done.textContent = "הטקסט הועתק. עכשיו מדביקים אותו בהודעה בוואטסאפ ל־050‑6769095."; }
      catch (e) { done.textContent = "ההעתקה לא עבדה בדפדפן הזה. אפשר לסמן את הטקסט ידנית:"; const ta = document.createElement("textarea"); ta.className = "rf-fallback"; ta.readOnly = true; ta.value = text(); done.appendChild(ta); ta.select(); }
    });
    refresh();
    return w;
  }
  const css = document.createElement("style");
  css.textContent = `
.rf-wrap{margin:12px 0 4px}
.rf-open{min-height:44px;padding:0 14px;border:1px dashed #a5431a;border-radius:12px;background:#fffdf8;color:#a5431a;font:inherit;font-size:15px;cursor:pointer;width:100%}
.rf-form{display:grid;gap:10px;margin-top:10px;padding:14px;border:1px solid #ecd9c2;border-radius:14px;background:#fffdf8}
.rf-form[hidden]{display:none}
.rf-intro{margin:0;font-size:14px;color:#7a2a10}
.rf-form label{display:grid;gap:4px;font-weight:700;color:#5a3a26;font-size:15px}
.rf-form label small{font-weight:400;color:#8a6a55}
.rf-form input,.rf-form select,.rf-form textarea{font:inherit;font-size:16px;font-weight:400;min-height:44px;padding:8px 10px;border:1px solid #e2c6a8;border-radius:10px;background:#fff;color:#3a2618;width:100%}
.rf-form textarea{resize:vertical}
.rf-form :focus-visible{outline:2px solid #a5431a;outline-offset:1px}
.rf-acts{display:flex;flex-wrap:wrap;gap:8px}
.rf-wa,.rf-copy{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:12px;font:inherit;font-size:15px;cursor:pointer;text-decoration:none}
.rf-wa{background:#1f8f4e;color:#fff;border:0}
.rf-copy{background:#fff;color:#a5431a;border:1px solid #a5431a}
.rf-err{margin:0;color:#b3261e;font-size:14px}
.rf-done{margin:0;font-size:14px;color:#5a3a26}
.rf-ov{position:fixed;inset:0;z-index:99990;background:#2a1a0f99;display:flex;align-items:flex-end;justify-content:center;direction:rtl}
.rf-p{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#fdf6ec;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -6px 24px #0003}
.rf-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:18px;color:#7a2a10}
.rf-x{min-height:44px;padding:0 12px;border:1px solid #e2c6a8;border-radius:12px;background:#fff;color:#5a3a26;font:inherit;font-size:14px;cursor:pointer}
.rf-sub{margin:6px 0 0;font-size:14px;color:#5a3a26;line-height:1.5}
.rf-p .rf-wrap{margin-top:6px}
@media (min-width:700px){.rf-ov{align-items:center}.rf-p{border-radius:20px}}
.rf-fallback{display:block;width:100%;min-height:120px;margin-top:6px;font:inherit;font-size:14px}`;
  document.head.appendChild(css);
  // every destination the guide knows, for the "where" field
  const dests = () => { const s = new Set(); document.querySelectorAll("details.rc[data-k], .gd-dest-head h3").forEach(e => { const t = (e.dataset.k || e.textContent || "").trim(); if (t && t.length < 30) s.add(t); }); return [...s]; };
  // the same form, opened from the menu ("💌 להמליץ על מקום"), over the page
  window.__rfOpen = () => {
    document.querySelector(".rf-ov")?.remove();
    const ov = document.createElement("div"); ov.className = "rf-ov";
    ov.innerHTML = `<div class="rf-p" role="dialog" aria-modal="true" aria-label="להמליץ על מקום"><div class="rf-hd"><b>💌 להמליץ על מקום</b><button type="button" class="rf-x">סגירה ✕</button></div><p class="rf-sub">היה לכם מקום מעולה, או משהו שעדיף לדלג עליו? ספרו לנו. אנחנו בודקים כל המלצה לפני שהיא עולה לאתר.</p></div>`;
    const w = build(null, true); w.querySelector(".rf-open").remove(); const f = w.querySelector("form"); f.hidden = false;
    ov.querySelector(".rf-p").appendChild(w); document.body.appendChild(ov);
    const shut = () => ov.remove();
    ov.addEventListener("click", e => { if (e.target === ov || e.target.closest(".rf-x")) shut(); });
    ov.addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
    f.querySelector("input").focus({ preventScroll: true });
  };
  const apply = () => document.querySelectorAll("details.rc[data-k]").forEach(rc => {
    if (rc.querySelector(":scope > .rf-wrap")) return;
    rc.appendChild(build(rc));
  });
  apply();
  let t = 0;
  window.__rfObs = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; try { apply(); } catch (e) {} }, 250); });
  window.__rfObs.observe(document.body, { childList: true, subtree: true });
})();
