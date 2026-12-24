// "מסמכים וקבלות" (Talia 16.12.2026): one place in the trip tab to upload passports, tickets, visas, insurance, booking confirmations
// and receipts, sorted into folders. Files stay on this phone (IndexedDB, through window.__trip like the booking confirmations).
(() => {
  if (window.__docsOn) return; window.__docsOn = 1;
  const T = () => window.__trip;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const IC = {
    pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/>',
    plane: '<path d="M10 4h2l3 7h5a1.5 1.5 0 0 1 0 3h-5l-3 7h-2l1.5-7H7l-2 2.5H3.5L4.5 12 3.5 8.5H5L7 11h4.5z"/>',
    visa: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><circle cx="12.5" cy="13" r="2.6"/><path d="M10 18h5"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 9v5M9.5 11.5h5"/>',
    bed: '<path d="M3 7v12M3 15h18v4M21 15v-3a2 2 0 0 0-2-2h-8v5M7 12.5a1.5 1.5 0 1 0 0-.01"/>',
    receipt: '<path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    docs: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    up: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>',
    pdf: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M9.5 16v-4h1.3a1.2 1.2 0 0 1 0 2.4H9.5"/>',
    del: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'
  };
  const gi = k => `<svg class="dc-gi" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
  // airport ones first: what is shown at check-in and at the border
  const CAT = [
    ["pass", "pass", "דרכונים ומסמכים אישיים", "צילום של עמוד הדרכון, רישיון נהיגה בינלאומי"],
    ["flight", "plane", "טיסות וכרטיסי עלייה", "כרטיסי טיסה, כרטיסי עלייה למטוס, כרטיס יציאה מהמדינה"],
    ["visa", "visa", "ויזות ואישורי כניסה", "ויזה, פטור, TDAC וכל אישור כניסה עם QR"],
    ["ins", "shield", "ביטוח", "הפוליסה וטלפון החירום"],
    ["book", "bed", "לינות והזמנות", "אישורי הזמנה של לינות, מעבורות, אוטובוסים וסיורים"],
    ["rcpt", "receipt", "קבלות", "קבלות על תשלומים, פיקדונות והחזרים"],
    ["more", "docs", "עוד", "כל מסמך אחר"]
  ];
  // files uploaded elsewhere in the site are shown in their folder too (read only here)
  const AIR = { "air-visa": "visa", "air-tdac": "visa", "air-lodge": "book", "air-out": "flight", "air-more": "more", "air-pass": "pass", "air-ins": "ins" };
  const catOf = p => { const e = p.entry || ""; if (e.startsWith("doc:")) return e.slice(4); if (e.startsWith("bk:air-")) return AIR[e.slice(3)] || "more"; if (e.startsWith("bk:")) return "book"; return null; };
  const when = ts => { const d = new Date(ts || 0); return d.getDate() + "." + (d.getMonth() + 1); };
  if (!document.getElementById("dc-css")) {
    const s = document.createElement("style"); s.id = "dc-css";
    s.textContent = `.dc-box{margin:12px 0 4px;background:#fff;border:1px solid #ecd9c2;border-radius:14px;padding:0 14px}
.dc-box>summary{display:flex;align-items:center;gap:10px;padding:13px 0;cursor:pointer;list-style:none;font-weight:700;color:#3b2716}.dc-box>summary::-webkit-details-marker{display:none}
.dc-box>summary small{display:block;font-weight:400;color:#7b6852;font-size:13px}.dc-box>summary .dc-n{margin-inline-start:auto;white-space:nowrap;flex:0 0 auto;color:#a5431a;font-size:13px;font-weight:600}
.dc-gi{width:21px;height:21px;flex:none;overflow:visible}.dc-gi *{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.dc-ic{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#fbefe4;color:#a5431a;flex:none}
.dc-lead{margin:0 0 10px;color:#6b625a;font-size:14px}
.dc-f{border-top:1px solid #f1e4d2;padding:10px 0}.dc-fh{display:flex;align-items:center;gap:10px}.dc-fh b{display:block;color:#3b2716}.dc-fh small{display:block;color:#7b6852;font-size:12px}
.dc-fh .dc-t{flex:1;min-width:0}.dc-up{display:inline-flex;align-items:center;gap:5px;border:1px solid #d9b48a;background:#fffaf2;color:#7a2a10;border-radius:99px;padding:5px 12px;font-size:13px;cursor:pointer;white-space:nowrap}
.dc-up input{display:none}.dc-up .dc-gi{width:16px;height:16px}
.dc-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:8px 0 0}
.dc-file{position:relative;border:1px solid #ecd9c2;border-radius:10px;overflow:hidden;background:#fffaf3}
.dc-file a{display:block;color:#3b2716;text-decoration:none}.dc-file img,.dc-file .dc-pdf{display:block;width:100%;height:78px;object-fit:cover;background:#f6ece0}
.dc-file .dc-pdf{display:flex;align-items:center;justify-content:center;color:#a5431a}.dc-file .dc-pdf .dc-gi{width:30px;height:30px}
.dc-file span{display:block;padding:4px 6px;font-size:11px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dc-del{position:absolute;top:4px;left:4px;width:26px;height:26px;border-radius:50%;border:0;background:#fffc;color:#7a2a10;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.dc-del .dc-gi{width:16px;height:16px}
.dc-msg{margin:6px 0 0;font-size:13px;color:#a5431a}.dc-note{margin:4px 0 12px;font-size:12px;color:#7b6852}`;
    document.head.appendChild(s);
  }
  const files = () => ((T() && T().photos) || []).filter(p => catOf(p));
  const fileHtml = p => {
    const img = /^image\//.test(p.ty || "") || /\.(jpe?g|png|heic|webp|gif)$/i.test(p.name || "");
    const own = (p.entry || "").startsWith("doc:");
    return `<div class="dc-file"><a href="#" class="my-bkdoc" data-id="${esc(p.id)}">${img ? `<img src="${esc(p.url)}" alt="" loading="lazy">` : `<div class="dc-pdf">${gi("pdf")}</div>`}<span>${esc(p.name || "מסמך")} · ${when(p.ts)}</span></a>${own ? `<button type="button" class="dc-del" data-id="${esc(p.id)}" aria-label="למחוק את הקובץ">${gi("del")}</button>` : ""}</div>`;
  };
  const html = () => {
    const F = files();
    return `<summary><span class="dc-ic">${gi("docs")}</span><span>מסמכים וקבלות<small>דרכון, טיסות, ויזות, ביטוח, אישורים וקבלות, מסודרים בתיקיות</small></span><span class="dc-n">${F.length === 1 ? "קובץ אחד" : F.length ? F.length + " קבצים" : ""}</span></summary>
<p class="dc-lead">מעלים צילום מסך, תמונה או PDF לתיקייה המתאימה, והכול נשמר כאן מסודר. מה שצריך בשדה התעופה נמצא למעלה.</p>
${CAT.map(([k, i, t, h]) => { const L = F.filter(p => catOf(p) === k).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  return `<div class="dc-f" data-cat="${k}"><div class="dc-fh"><span class="dc-ic">${gi(i)}</span><span class="dc-t"><b>${t}${L.length ? ` (${L.length})` : ""}</b><small>${h}</small></span><label class="dc-up">${gi("up")} להעלות<input type="file" accept="image/*,application/pdf" multiple data-dcup="${k}"></label></div>${L.length ? `<div class="dc-files">${L.map(fileHtml).join("")}</div>` : ""}</div>`; }).join("")}
<p class="dc-msg" id="dc-msg" role="status"></p><p class="dc-note">הקבצים נשמרים רק בטלפון הזה ולא נכנסים לגיבוי. כדאי לשמור עותק של הדרכון והביטוח גם במייל.</p>`;
  };
  const place = () => {
    const route = document.querySelector('.mt-pane[data-p=route]'); if (!route) return;
    let d = document.getElementById("dc-box");
    if (!d) { d = document.createElement("details"); d.id = "dc-box"; d.className = "dc-box"; }
    const bk = route.querySelector("#mt-bk");
    if (bk ? bk.nextElementSibling !== d : d.parentElement !== route) bk ? bk.after(d) : route.appendChild(d);
    const h = html(); if (d.__h !== h) { const o = d.open; d.innerHTML = h; d.open = o; d.__h = h; }
  };
  const say = t => { const m = document.getElementById("dc-msg"); if (m) m.textContent = t; };
  document.addEventListener("change", async ev => {
    const k = ev.target.dataset && ev.target.dataset.dcup; if (!k) return;
    const fs = [...(ev.target.files || [])]; ev.target.value = ""; if (!fs.length) return;
    if (!T() || !T().saveFile) { say("הדפדפן הזה לא מאפשר לשמור קבצים."); return; }
    say("שומרים…"); let ok = 0, big = 0;
    for (const f of fs) { try { await T().saveFile({ id: "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), entry: "doc:" + k, blob: f, ts: Date.now(), name: f.name }); ok++; } catch (e) { if (/big/.test(e && e.message)) big++; } }
    place();
    say(ok ? `נשמר${ok > 1 ? "ו " + ok + " קבצים" : ""} ✓` + (big ? ` · ${big} גדולים מדי (עד 15MB)` : "") : big ? "הקובץ גדול מדי (עד 15MB)." : "לא הצלחנו לשמור. כדאי לנסות שוב.");
  });
  document.addEventListener("click", ev => {
    const b = ev.target.closest && ev.target.closest(".dc-del"); if (!b) return; ev.preventDefault(); ev.stopPropagation();
    if (!confirm("למחוק את הקובץ הזה?")) return;
    T() && T().delPhoto && T().delPhoto(b.dataset.id).then(() => { place(); say("נמחק."); });
  }, true);
  // redraw when the booking confirmations change (saveFile / delPhoto call __bkDocs)
  const wrap = () => { const f = window.__bkDocs; if (f && !f.__dc) { const g = (...a) => { const r = f(...a); try { place(); } catch (e) {} return r; }; g.__dc = 1; window.__bkDocs = g; } };
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { wrap(); place(); }, 150); }).observe(document.body, { childList: true, subtree: true });
  if (T() && T().ready) T().ready.then(place);
  wrap(); place();
  window.__docs = { place, open: () => { place(); const d = document.getElementById("dc-box"); if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ behavior: "smooth", block: "start" }), 80); } return !!d; } };
  return "docs ok";
})();
