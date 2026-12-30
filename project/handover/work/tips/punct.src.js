// פיסוק אוטומטי ביומן (30.12.2026): נקודות, פסיקים וסימני שאלה לטקסט שהוכתב או נכתב ברצף.
// הכול בכללים פשוטים בטלפון עצמו. המילים לא משתנות, ותמיד אפשר לבטל.
(function () {
  "use strict";
  if (window.__pnOn) return; window.__pnOn = 1;
  const S = t => new Set(t.split(" "));
  const NOTV = S("שלנו לנו אותנו איתנו אתנו כולנו עלינו אלינו אצלנו בנו ממנו מאיתנו בשבילנו אחרינו לפנינו לידנו בינינו עצמנו הנו ישנו איננו אנחנו חיינו אמיתי ביתי בעייתי איכותי חברתי מסורתי אותי איתי אתי דתי כיתתי מתי עדתי שיתי חוויתי תרבותי ידידותי בנו תוכנו מקומנו חברינו");
  const SHV = S("שתינו שתיתי שילמנו שילמתי שכרנו שכרתי שחינו שחיתי שמענו שמעתי שמנו שמתי שמרנו שמרתי שטנו שטתי שכבנו שכבתי שיחקנו שיחקתי שאלנו שאלתי שלחנו שלחתי שמחנו שמחתי שכחנו שכחתי ששנו");
  const verb = w => !!w && /^[א-ת]{3,}(נו|תי)$/.test(w) && !NOTV.has(w) && (!/^(ש|כש|ו|ה)/.test(w) || SHV.has(w) || /^(הלכנו|הלכתי|היינו|הייתי|הגענו|הגעתי|המשכנו|המשכתי|הזמנו|הזמנתי|החלטנו|החלטתי|הספקנו|הספקתי|הכרנו|הכרתי|התחלנו|התחלתי|הת[א-ת]+)$/.test(w));
  const LEAD = S("לא אני אנחנו גם שוב");
  const HOLD = S("כי אם איפה איך מה מתי לאן כמה אחרי לפני בזמן כאשר כאילו לא אני אנחנו גם כבר תמיד ממש רק פשוט כמעט סוף ואז אז אבל של את שבו שבה שבהם אשר או עד שם ושם היום אתמול בבוקר בצהריים בערב בלילה שוב ולא וגם ואני ואנחנו כך זה כן מאז לכן מישהו כל");
  const TIME = S("בבוקר בצהריים בערב בלילה אתמול היום למחרת בסוף משם");
  const CONJ = S("אבל ואז לכן למרות");
  const QW = S("האם למה מתי איפה איך מי לאן");
  const END = /[.,!?:;…–—\-(]$/;
  const bare = w => (w || "").replace(/[^א-ת]/g, "");
  const line = src => {
    if (!src.trim() || /https?:|www\.|^\s*([-*•]|\d+[.)])\s/.test(src)) return src;
    let t = src.replace(/\s+סימן שאלה(?=\s|$)/g, "?").replace(/\s+סימן קריאה(?=\s|$)/g, "!").replace(/\s+פסיק(?=\s|$)/g, ",").replace(/\s+נקודה$/, ".");
    t = t.replace(/[ \t]+/g, " ").replace(/ +([,.!?])(?=\s|$)/g, "$1").replace(/([א-ת][,!?])(?=[א-ת])/g, "$1 ").trim();
    const w = t.split(" "), out = []; let n = 0, seen = false;
    for (let i = 0; i < w.length; i++) {
      const a = bare(w[i]), b = bare(w[i + 1]), two = a + " " + b, last = out[out.length - 1] || "", p = bare(last), left = w.length - i;
      if (i && !END.test(last)) {
        const lead = LEAD.has(a) && verb(b);
        let m = "";
        if (n >= 3 && left >= 3 && (/^(אחר כך|אחרי זה|אחרי כן|לאחר מכן)$/.test(two) || (TIME.has(a) && verb(b) && seen && !HOLD.has(p)))) m = ".";
        else if (n >= 2 && left >= 2 && !HOLD.has(p) && (CONJ.has(a) || a === "אז" || /^(ואחר כך|ואחרי זה)$/.test(two))) m = ",";
        else if (n >= 3 && seen && !HOLD.has(p) && !LEAD.has(p) && (verb(a) || lead) && !verb(p)) m = ",";
        else if (n >= 3 && seen && left >= 2 && /^(היה|הייתה)$/.test(a) && /^(ממש|מאוד|פשוט|מושלם|מדהים|כיף|טעים|נחמד|יפה|מהמם|קצת|לנו)$/.test(b) && !/^[והש]/.test(p) && !HOLD.has(p)) m = ",";
        if (m) { out[out.length - 1] = last + m; if (m === ".") { n = 0; seen = false; } else n = Math.max(n, 3); }
      }
      if (verb(a) || /^(היה|הייתה|היו)$/.test(a)) seen = true;
      out.push(w[i]); n++;
      if (/[.!?…]$/.test(w[i])) { n = 0; seen = false; }
    }
    t = out.join(" ");
    // סוף המשפט האחרון
    if (/[א-תa-z0-9)"״׳'%₪]$/i.test(t)) {
      const s = t.split(/[.!?…]\s+/).pop().split(" "), f = bare(s[0]);
      if (QW.has(f) && s.length <= 10 && s.length > 1 && !/^ש/.test(s[1])) t += "?";
      else if (/^איזה$/.test(f) && s.length > 1 && s.length <= 4) t += "!";
      else if (s.length >= 3 || t !== s.join(" ")) t += ".";
    }
    return t;
  };
  const punct = t => String(t || "").split("\n").map(line).join("\n");
  window.__punct = punct;

  const KEY = "gdPunct", on = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const SEL = "textarea.gd-ta, #my-vjour";
  const undo = new WeakMap(), skip = new WeakMap();
  const put = (ta, v) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, v); ta.dispatchEvent(new Event("input", { bubbles: true })); };
  const rowOf = ta => { const r = ta.nextElementSibling; return r && r.classList.contains("pn-row") ? r : null; };
  const say = (ta, can, msg) => { const r = rowOf(ta); if (!r) return; r.querySelector(".pn-u").hidden = !can; r.querySelector(".pn-m").textContent = msg || ""; };
  const apply = ta => {
    const v = ta.value; if (!v.trim() || skip.get(ta) === v) return;
    const n = punct(v); if (n === v || (ta.maxLength > 0 && n.length > ta.maxLength)) return;
    undo.set(ta, v); put(ta, n); say(ta, true, "סודר ✓");
  };
  const paint = () => document.querySelectorAll(".pn-t").forEach(b => { b.setAttribute("aria-checked", String(on())); });
  const mount = () => document.querySelectorAll(SEL).forEach(ta => {
    if (rowOf(ta)) return;
    const r = document.createElement("div"); r.className = "pn-row";
    r.innerHTML = '<button type="button" class="pn-t" role="switch"><span class="pn-k" aria-hidden="true"></span>פיסוק אוטומטי</button><span class="pn-m" role="status"></span><button type="button" class="pn-u" hidden>ביטול</button>';
    ta.after(r); r.querySelector(".pn-t").setAttribute("aria-checked", String(on()));
    if (ta.id === "my-vjour" && on()) apply(ta);
  });
  document.addEventListener("click", e => {
    const c = e.target.closest && e.target.closest(".pn-t, .pn-u"); if (!c) return;
    const ta = c.closest(".pn-row").previousElementSibling; if (!ta || !ta.matches(SEL)) return;
    if (c.classList.contains("pn-u")) { const v = undo.get(ta); if (v != null) { skip.set(ta, v); put(ta, v); } say(ta, false, "הטקסט חזר"); return; }
    const now = !on(); try { localStorage.setItem(KEY, now ? "1" : "0"); } catch (x) {}
    paint(); if (now) { skip.delete(ta); apply(ta); if (!undo.get(ta)) say(ta, false, "יסודר בסיום הכתיבה"); } else say(ta, false, "");
  });
  document.addEventListener("focusout", e => { const ta = e.target; if (ta.matches && ta.matches(SEL) && on() && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".pn-row"))) apply(ta); });
  document.addEventListener("input", e => { const ta = e.target; if (e.isTrusted && ta.matches && ta.matches(SEL)) { undo.delete(ta); say(ta, false, ""); } });
  const st = document.createElement("style");
  st.textContent = ".pn-row{display:flex;align-items:center;gap:10px;min-height:44px;margin:2px 0 6px;font-size:15px}.pn-row button{font:inherit;background:none;border:0;color:#a5431a;min-height:44px;padding:0 4px;cursor:pointer}.pn-t{display:inline-flex;align-items:center;gap:8px}.pn-k{width:38px;height:22px;border-radius:11px;background:#d9c3aa;position:relative;flex:none}.pn-k:after{content:'';position:absolute;top:3px;right:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:right .15s}.pn-t[aria-checked=true] .pn-k{background:#a5431a}.pn-t[aria-checked=true] .pn-k:after{right:19px}.pn-u{text-decoration:underline}.pn-u[hidden]{display:none}.pn-m{opacity:.75}@media print{.pn-row{display:none}}";
  document.head.appendChild(st);
  let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; mount(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  mount();
})();
