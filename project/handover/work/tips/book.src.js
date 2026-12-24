// Trip book: the whole journal (days, places, text, recommendations, photos) as a print-ready PDF album.
// Square pages, 20x20 cm at 300 dpi, even page count (print services need that). Built on this device:
// every page is drawn on a canvas (Hebrew right-to-left text) and packed as a JPEG page into a small PDF.
// Works with the journal module (window.__jpH from jphotos.js).
const CM = 20, PX = 2362;                       // 20 cm at 300 dpi
const PT = CM / 2.54 * 72;                       // page size in PDF points
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const css = () => {
  if (document.getElementById("book-css")) return;
  const s = document.createElement("style"); s.id = "book-css";
  s.textContent = `
.bk-btn{background:#a5431a!important;border-color:#a5431a!important;color:#fff!important}
.bk-ov{position:fixed;inset:0;z-index:99980;background:rgba(30,18,8,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.bk-card{background:#fffaf2;color:#3a2a1e;border-radius:18px;max-width:440px;width:100%;max-height:92vh;overflow:auto;padding:20px 20px 16px;box-shadow:0 10px 40px rgba(0,0,0,.3);direction:rtl}
.bk-card h3{margin:0 0 6px;font-size:20px}
.bk-card p{margin:6px 0;font-size:15px;line-height:1.5}
.bk-card ul{margin:6px 0 10px;padding-inline-start:20px;font-size:14px;line-height:1.55}
.bk-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.bk-row button{font:inherit;font-size:15px;border-radius:99px;padding:9px 18px;cursor:pointer;border:1px solid #d9b48a;background:#fff;color:#7a2a10}
.bk-row .pri{background:#a5431a;border-color:#a5431a;color:#fff}
.bk-row button[disabled]{opacity:.55;cursor:default}
.bk-st{font-size:14px;color:#6b625a;min-height:20px;margin-top:8px}
.bk-bar{height:6px;border-radius:9px;background:#efe2d0;overflow:hidden;margin-top:6px}
.bk-bar i{display:block;height:100%;width:0;background:#a5431a;transition:width .2s}
.bk-prev{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}
.bk-prev img{width:100%;aspect-ratio:1;border-radius:6px;border:1px solid #e6cfb2;background:#fbf6ee}
.bk-small{font-size:13px!important;color:#6b625a}
.bk-lbl{font-weight:700;margin:10px 0 4px!important}
.bk-chips{display:flex;gap:6px;flex-wrap:wrap}
.bk-chips button{font:inherit;font-size:14px;border-radius:99px;padding:6px 14px;border:1px solid #d9b48a;background:#fff;color:#7a2a10;cursor:pointer}
.bk-chips button[aria-pressed="true"]{background:#7a2a10;border-color:#7a2a10;color:#fff}
.bk-where{margin-top:14px;border-top:1px solid #ecd9c2;padding-top:10px;font-size:14px}
.bk-where summary{cursor:pointer;font-weight:700;color:#7a2a10}
.bk-where a{color:#a5431a;font-weight:700}`;
  document.head.appendChild(s);
};

// ---------- drawing (same look as the day's story: pastel per country, soft glow, the journal's handwriting) ----------
const PALS = {
  thailand: ["#fde4cc", "#8a2c0e", "#e9a06b"], vietnam: ["#e3efdc", "#2f5a2a", "#9cc28a"], laos: ["#f3e6f3", "#5e2d63", "#c79ccc"],
  cambodia: ["#fbe9d9", "#7a3a12", "#e0a36e"], philippines: ["#dff0f3", "#1d5560", "#8cc7d1"], srilanka: ["#fdf0cf", "#6e4a08", "#e3b94e"],
  india: ["#fbe3d3", "#7a2e14", "#e39a6b"], japan: ["#f6e6e6", "#6e2430", "#d99aa3"],
  other: ["#fde4cc", "#7a2a10", "#e9a06b"] };
const CNAME = { thailand: "תאילנד", vietnam: "וייטנאם", laos: "לאוס", cambodia: "קמבודיה", philippines: "הפיליפינים", srilanka: "סרי לנקה", india: "הודו", japan: "יפן" };
// album covers and country dividers (the "country albums" she sent, 16.12): every country its own colours, layout and drawing,
// a huge bold name, the year, and "המזרח שלנו" at the bottom as the brand. [background, title, small text, vertical title]
const CPAL = {
  thailand: ["#f7ec9c", "#2f8a5b", "#5e9c6f", true], vietnam: ["#dfe9d3", "#c8352b", "#7d9a6a", false],
  laos: ["#e4d6ea", "#6a3b6d", "#9b7a9c", false], cambodia: ["#efdcc4", "#a54b20", "#b07a52", false],
  philippines: ["#bfe3ea", "#1f3e78", "#3f7f98", false], srilanka: ["#f4eadb", "#d0682a", "#b08a64", false],
  india: ["#f8d7dd", "#d0462b", "#c07a7f", true], japan: ["#fbf7f2", "#e2507a", "#b8a99a", true],
  other: ["#a5431a", "#fff4e0", "#f2c9a0", false] };
const EXTRA = { india: ["דלהי", "רישיקש", "פושקר", "אודייפור", "ורנאסי", "גואה", "ארמבול", "פלולם", "גוקרנה", "המפי", "ורקלה", "מנאלי", "קסול", "פרווטי", "דרמקוט", "מקלאוד", "ביר", "ג׳ייפור", "ג'ייפור", "אגרה", "ג׳ייסלמר", "קוצ׳י", "הודו"],
  japan: ["טוקיו", "הקונה", "קוואגוצ׳יקו", "פוג׳י", "טקאיאמה", "קיוטו", "נארה", "אוסקה", "סאפורו", "נאהה", "אוקינאווה", "הירושימה", "ניקו", "יפן"] };
const norm = s => String(s || "").replace(/[׳']/g, "").replace(/\s+/g, " ").trim();
function countryOf(place) {
  const p = norm(place), pins = window.__jmPins || [];
  const hit = pins.find(x => p && (p.includes(norm(x.n)) || norm(x.n).split(" / ").some(n => n && p.includes(n))));
  if (hit && PALS[hit.c]) return hit.c;
  for (const [k, ws] of Object.entries(EXTRA)) if (ws.some(w => p.includes(norm(w)))) return k;
  return "other";
}
const palOf = place => { const k = countryOf(place); const [bg, ink, acc] = PALS[k]; return { k, bg, ink, acc }; };
const FB = '"fb",sans-serif';
let F = null;
const page = P => {
  const c = document.createElement("canvas"); c.width = c.height = PX; const x = c.getContext("2d");
  x.fillStyle = P.bg; x.fillRect(0, 0, PX, PX);
  const g = x.createRadialGradient(PX * .8, PX * .1, 120, PX * .8, PX * .1, PX * 1.05); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, PX, PX);
  x.direction = "rtl"; x.textBaseline = "alphabetic"; x.P = P; return [c, x];
};
const font = (x, size, w = 400) => { x.font = `${w} ${size}px ${FB}`; };
// wrap right-to-left text into lines that fit `width`; keeps the user's own line breaks
function wrap(x, text, width) {
  const out = [];
  for (const para of String(text || "").split(/\n/)) {
    const words = para.split(/\s+/).filter(Boolean); if (!words.length) { out.push(""); continue; }
    let line = "";
    for (const w of words) { const t = line ? line + " " + w : w; if (x.measureText(t).width > width && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
const M = 200;                                    // page margin (about 1.7 cm: safe from trimming)
function textBlock(x, lines, top, size, lh, alpha = 1) { x.fillStyle = x.P.ink; x.globalAlpha = alpha; x.textAlign = "right"; let y = top; for (const l of lines) { y += size * lh; x.fillText(l, PX - M, y); } x.globalAlpha = 1; return y; }
const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
// photo on a white card with the story's soft shadow, cropped to cover, rounded corners
function photo(x, bmp, bx, by, bw, bh, r = 60) {
  if (r) { x.save(); x.shadowColor = "rgba(60,30,10,.22)"; x.shadowBlur = 80; x.shadowOffsetY = 28; x.fillStyle = "#fff"; rr(x, bx, by, bw, bh, r); x.fill(); x.restore(); }
  const k = Math.max(bw / bmp.width, bh / bmp.height), w = bmp.width * k, h = bmp.height * k;
  x.save(); if (r) { rr(x, bx, by, bw, bh, r); x.clip(); }
  x.drawImage(bmp, bx + (bw - w) / 2, by + (bh - h) / 2, w, h); x.restore();
}
const three = (x, b, X, Y, W, H, g) => { const h1 = Math.round(H * .6), h2 = H - h1 - g, w2 = (W - g) / 2; photo(x, b[0], X, Y, W, h1); photo(x, b[1], X + w2 + g, Y + h1 + g, w2, h2, 52); photo(x, b[2], X, Y + h1 + g, w2, h2, 52); };
const four = (x, b, X, Y, W, H, g) => { const w = (W - g) / 2, h = (H - g) / 2; [[X + W - w, Y], [X, Y], [X + W - w, Y + h + g], [X, Y + h + g]].forEach(([px, py], i) => { if (b[i]) photo(x, b[i], px, py, w, h, 52); }); };
const folio = (x, n) => { font(x, 40, 500); x.fillStyle = x.P.ink; x.globalAlpha = .5; x.textAlign = "center"; x.fillText(String(n), PX / 2, PX - 90); x.globalAlpha = 1; };
// the story's header: small caption, big title, date, short ink line. Returns the y below it
function header(x, cap, title, date, top = M + 40) {
  const R = PX - M; x.textAlign = "right";
  font(x, 62, 500); x.fillStyle = x.P.ink; x.globalAlpha = .75; x.fillText(cap, R, top); x.globalAlpha = 1;
  let fs = 200; font(x, fs, 700); while (x.measureText(title).width > PX - 2 * M && fs > 110) { fs -= 8; font(x, fs, 700); }
  x.fillText(title, R, top + fs + 30);
  let y = top + fs + 30;
  if (date) { font(x, 72); x.globalAlpha = .8; x.fillText(date, R, y + 120); x.globalAlpha = 1; y += 120; }
  x.fillStyle = x.P.acc; rr(x, R - 280, y + 70, 280, 20, 10); x.fill();
  return y + 150;
}
const capOf = (P, n) => `יומן המסע שלנו${CNAME[P.k] ? " · " + CNAME[P.k] : ""}${n > 0 ? " · יום " + n : ""}`;

const RB = '"bkr","fb",sans-serif';
let fontsP = null;
const loadFonts = () => fontsP || (fontsP = (async () => {
  try { for (const [f, r] of [["assets/bk-rubik-heb.woff2", "U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F"], ["assets/bk-rubik-lat.woff2", "U+0000-00FF,U+2000-206F"]]) { const ff = new FontFace("bkr", `url(${f})`, { weight: "800", unicodeRange: r }); document.fonts.add(await ff.load()); } } catch (e) {}
  try { await Promise.all(['700 200px fb', '400 64px fb', '600 54px fb', '500 62px fb'].map(f => document.fonts.load(f, 'אב'))); await document.fonts.ready; } catch (x) {}
})());
// ---- one simple drawing per country (flat shapes, like the album covers) ----
const leafAt = (x, px, py, ang, len, wid) => { x.save(); x.translate(px, py); x.rotate(ang); x.beginPath(); x.moveTo(0, 0);
  x.bezierCurveTo(len * .3, -wid, len * .75, -wid * .8, len, 0); x.bezierCurveTo(len * .75, wid * .55, len * .3, wid * .6, 0, 0); x.fill(); x.restore(); };
const ell = (x, cx, cy, rx, ry, rot, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); x.fill(); };
const ART = {
  thailand(x, S) { // frangipani flowers
    const fl = (cx, cy, r, rot) => { for (let i = 0; i < 5; i++) { const a = rot + i * Math.PI * 2 / 5; x.save(); x.translate(cx, cy); x.rotate(a); ell(x, r * .55, r * .12, r * .55, r * .3, .35, "#fffdf3"); x.restore(); }
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r * .7); g.addColorStop(0, "#f2b51c"); g.addColorStop(1, "rgba(242,181,28,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * .7, 0, 7); x.fill(); };
    x.fillStyle = "#5e9c6f"; leafAt(x, S * .2, S * .95, -1.2, S * .5, S * .08); leafAt(x, S * .3, S * .95, -.75, S * .45, S * .07);
    fl(S * .36, S * .62, S * .2, .2); fl(S * .62, S * .78, S * .15, 1); fl(S * .2, S * .8, S * .11, 2); },
  vietnam(x, S) { // rice terraces and a conical hat
    x.fillStyle = "#9cc28a"; for (let i = 0; i < 4; i++) { const y = S * (.78 + i * .06); x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(S * .5, y - S * .08, S, y + S * .02); x.lineTo(S, S); x.lineTo(0, S); x.closePath(); x.globalAlpha = .55 + i * .15; x.fill(); } x.globalAlpha = 1;
    const cx = S * .42, cy = S * .66, w = S * .3, h = S * .17;
    x.fillStyle = "#e8cf8f"; x.beginPath(); x.moveTo(cx - w, cy); x.quadraticCurveTo(cx - w * .3, cy - h * .5, cx, cy - h); x.quadraticCurveTo(cx + w * .3, cy - h * .5, cx + w, cy); x.quadraticCurveTo(cx, cy + h * .18, cx - w, cy); x.fill();
    x.strokeStyle = "#c9a95e"; x.lineWidth = S * .006; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx, cy - h); x.lineTo(cx + i * w / 3.4, cy + h * .05 - Math.abs(i) * h * .02); x.stroke(); } },
  laos(x, S) { // a lotus with pointed petals, a lily pad and a bud
    const pad = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r, r * .3, 0, .25, Math.PI * 2 - .05); x.lineTo(cx, cy); x.closePath(); x.fill();
      x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = S * .003; for (let a = .5; a < 6; a += .7) { x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .27); x.stroke(); } };
    pad(S * .28, S * .9, S * .2, "#6f9a6a"); pad(S * .72, S * .93, S * .15, "#86ad7f");
    const cx = S * .5, cy = S * .84;
    const petal = (a, len, w, c1, c2) => { x.save(); x.translate(cx, cy); x.rotate(a); const g = x.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w, -len * .35, -w * .7, -len * .8, 0, -len); x.bezierCurveTo(w * .7, -len * .8, w, -len * .35, 0, 0); x.fill();
      x.strokeStyle = "rgba(160,60,110,.25)"; x.lineWidth = S * .003; x.beginPath(); x.moveTo(0, -len * .1); x.lineTo(0, -len * .85); x.stroke(); x.restore(); };
    for (const a of [-1.35, 1.35]) petal(a, S * .2, S * .07, "#f7d6e6", "#d36b9c");
    for (const a of [-.95, .95]) petal(a, S * .26, S * .085, "#f9e0ec", "#dc7aa8");
    for (const a of [-.5, .5]) petal(a, S * .32, S * .095, "#fbe8f1", "#e58ab5");
    petal(0, S * .36, S * .1, "#fdf0f6", "#ea98bf");
    x.strokeStyle = "#6f9a6a"; x.lineWidth = S * .008; x.beginPath(); x.moveTo(S * .78, S * .9); x.quadraticCurveTo(S * .8, S * .72, S * .76, S * .6); x.stroke();
    x.save(); x.translate(S * .76, S * .6); x.fillStyle = "#e58ab5"; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-S * .045, -S * .04, -S * .02, -S * .1, 0, -S * .12); x.bezierCurveTo(S * .02, -S * .1, S * .045, -S * .04, 0, 0); x.fill(); x.restore(); },
  cambodia(x, S) { // Angkor Wat's towers
    x.fillStyle = "#c98a5c"; x.fillRect(S * .08, S * .86, S * .84, S * .14);
    const tower = (cx, base, h, w) => { x.beginPath(); x.moveTo(cx - w, base); x.bezierCurveTo(cx - w, base - h * .6, cx - w * .2, base - h * .85, cx, base - h); x.bezierCurveTo(cx + w * .2, base - h * .85, cx + w, base - h * .6, cx + w, base); x.closePath(); x.fill();
      x.save(); x.strokeStyle = "rgba(255,240,220,.35)"; x.lineWidth = S * .005; for (let i = 1; i < 6; i++) { const y = base - h * i / 6.5; x.beginPath(); x.moveTo(cx - w * (1 - i / 7), y); x.lineTo(cx + w * (1 - i / 7), y); x.stroke(); } x.restore(); };
    x.fillStyle = "#b7764a"; tower(S * .2, S * .86, S * .26, S * .07); tower(S * .8, S * .86, S * .26, S * .07);
    x.fillStyle = "#c98a5c"; tower(S * .35, S * .86, S * .34, S * .08); tower(S * .65, S * .86, S * .34, S * .08);
    x.fillStyle = "#a9673e"; tower(S * .5, S * .86, S * .46, S * .1); },
  philippines(x, S) { // two palms with feathered fronds over a calm sea, low sun
    ell(x, S * .7, S * .62, S * .12, S * .12, 0, "#f7c873");
    const sea = x.createLinearGradient(0, S * .8, 0, S); sea.addColorStop(0, "#3a9fbf"); sea.addColorStop(1, "#1f6f93"); x.fillStyle = sea; x.fillRect(0, S * .8, S, S * .2);
    x.fillStyle = "rgba(255,255,255,.5)"; for (const [a, b, w] of [[.12, .84, .1], [.55, .88, .14], [.3, .93, .08], [.78, .95, .1]]) x.fillRect(S * a, S * b, S * w, S * .006);
    x.fillStyle = "#efd9a7"; x.beginPath(); x.moveTo(S * .05, S * .82); x.quadraticCurveTo(S * .3, S * .74, S * .62, S * .82); x.closePath(); x.fill();
    const palm = (bx, by, tx, ty, h, col) => {
      x.strokeStyle = "#7a5130"; x.lineCap = "round"; x.lineWidth = S * .024; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + (tx - bx) * .2, by - h * .5, tx, ty); x.stroke();
      x.strokeStyle = "rgba(60,35,15,.45)"; x.lineWidth = S * .004; for (let t = .1; t < .95; t += .08) { const px = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * (bx + (tx - bx) * .2) + t * t * tx, py = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * (by - h * .5) + t * t * ty; x.beginPath(); x.moveTo(px - S * .012, py); x.lineTo(px + S * .012, py + S * .004); x.stroke(); }
      const frond = (ang, len, droop) => { const ex = tx + Math.cos(ang) * len, ey = ty + Math.sin(ang) * len + droop, mx = tx + Math.cos(ang) * len * .5, my = ty + Math.sin(ang) * len * .5 - len * .15;
        x.strokeStyle = col; x.lineWidth = S * .006; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(mx, my, ex, ey); x.stroke();
        for (let t = .12; t < .98; t += .06) { const px = (1 - t) * (1 - t) * tx + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * my + t * t * ey;
          const dx = 2 * (1 - t) * (mx - tx) + 2 * t * (ex - mx), dy = 2 * (1 - t) * (my - ty) + 2 * t * (ey - my), d = Math.atan2(dy, dx), l = len * .2 * (1 - t * .6);
          x.fillStyle = col; leafAt(x, px, py, d + 1.25, l, S * .008); leafAt(x, px, py, d - 1.25 + .5, l, S * .008); } };
      for (const [a, l, d] of [[-2.7, .2, .06], [-2.1, .19, .02], [-1.55, .14, 0], [-1, .19, .02], [-.4, .2, .06], [.3, .17, .08], [2.6, .17, .08]]) frond(a, S * l, S * d);
      ell(x, tx, ty + S * .01, S * .018, S * .015, 0, "#5a3b1c"); };
    palm(S * .3, S * .8, S * .36, S * .42, S * .38, "#1f6b45"); palm(S * .44, S * .81, S * .55, S * .55, S * .26, "#2e8655"); },
  srilanka(x, S) { // a coconut cut in half next to a whole one, with a frond
    x.fillStyle = "#5f8f4e"; for (let i = 0; i < 9; i++) leafAt(x, S * (.6 + i * .035), S * (.56 + i * .012), -.5 + i * .12, S * .22, S * .014);
    x.strokeStyle = "#4e7a40"; x.lineWidth = S * .006; x.beginPath(); x.moveTo(S * .58, S * .55); x.quadraticCurveTo(S * .78, S * .5, S * .95, S * .7); x.stroke();
    // the whole one behind, with fibres
    ell(x, S * .66, S * .8, S * .15, S * .13, .2, "#6b4226");
    x.strokeStyle = "rgba(205,160,110,.35)"; x.lineWidth = S * .003; for (let i = 0; i < 26; i++) { const a = i * .24, r = S * .12; x.beginPath(); x.moveTo(S * .66 + Math.cos(a) * r * .4, S * .8 + Math.sin(a) * r * .35); x.lineTo(S * .66 + Math.cos(a + .2) * r, S * .8 + Math.sin(a + .2) * r * .85); x.stroke(); }
    // the half in front: shell, thick white flesh, shaded hollow
    const cx = S * .4, cy = S * .8;
    ell(x, cx + S * .01, cy + S * .07, S * .26, S * .06, 0, "rgba(60,30,10,.18)");
    ell(x, cx, cy, S * .25, S * .19, -.1, "#5a341d");
    x.strokeStyle = "rgba(200,150,100,.35)"; x.lineWidth = S * .003; for (let i = 0; i < 36; i++) { const a = i * .175; x.beginPath(); x.moveTo(cx + Math.cos(a) * S * .21, cy + Math.sin(a) * S * .155); x.lineTo(cx + Math.cos(a + .08) * S * .25, cy + Math.sin(a + .08) * S * .19); x.stroke(); }
    ell(x, cx - S * .005, cy - S * .008, S * .205, S * .15, -.1, "#fffdf6");
    const g = x.createRadialGradient(cx + S * .03, cy + S * .02, S * .01, cx, cy, S * .15); g.addColorStop(0, "#fbf3e2"); g.addColorStop(1, "#e3d2b4");
    x.fillStyle = g; x.beginPath(); x.ellipse(cx + S * .005, cy, S * .15, S * .1, -.1, 0, Math.PI * 2); x.fill(); },
  india(x, S) { // Taj Mahal, flat
    const c = "#fdf3f4", cx = S * .48, base = S * .92;
    x.fillStyle = c; x.fillRect(cx - S * .26, base - S * .2, S * .52, S * .2); x.fillRect(cx - S * .12, base - S * .27, S * .24, S * .08);
    x.beginPath(); x.moveTo(cx - S * .12, base - S * .27); x.bezierCurveTo(cx - S * .16, base - S * .43, cx - S * .02, base - S * .45, cx, base - S * .53); x.bezierCurveTo(cx + S * .02, base - S * .45, cx + S * .16, base - S * .43, cx + S * .12, base - S * .27); x.fill();
    for (const dx of [-.36, .36]) { x.fillRect(cx + S * dx - S * .018, base - S * .42, S * .036, S * .42); ell(x, cx + S * dx, base - S * .43, S * .03, S * .03, 0, c); x.fillStyle = c; }
    x.fillStyle = "#e7a9b1"; for (const dx of [-.15, 0, .15]) { x.beginPath(); x.moveTo(cx + S * dx - S * .045, base); x.lineTo(cx + S * dx - S * .045, base - S * .1); x.quadraticCurveTo(cx + S * dx, base - S * .16, cx + S * dx + S * .045, base - S * .1); x.lineTo(cx + S * dx + S * .045, base); x.fill(); } },
  japan(x, S) { // the sun and a sakura branch
    ell(x, S * .42, S * .7, S * .2, S * .2, 0, "#f27a9b");
    x.strokeStyle = "#5a3b2e"; x.lineWidth = S * .014; x.lineCap = "round"; x.beginPath(); x.moveTo(S * .02, S * .5); x.quadraticCurveTo(S * .3, S * .55, S * .66, S * .8); x.stroke();
    x.lineWidth = S * .008; x.beginPath(); x.moveTo(S * .3, S * .56); x.quadraticCurveTo(S * .38, S * .45, S * .48, S * .44); x.stroke();
    const fl = (cx, cy, r) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ell(x, cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .5, r * .38, a, "#ffd3df"); } ell(x, cx, cy, r * .22, r * .22, 0, "#e2507a"); };
    fl(S * .15, S * .5, S * .05); fl(S * .48, S * .44, S * .045); fl(S * .56, S * .72, S * .05); fl(S * .36, S * .62, S * .04); },
  other(x, S) { // the המזרח שלנו logo: a dotted heart that ends in a paper-plane arrow
    const D = [[169,139],[336,139],[369,144],[202,147],[137,147],[304,149],[396,165],[111,169],[228,168],[279,172],[249,191],[259,200],[411,195],[99,201],[412,229],[100,235],[401,261],[110,267],[383,290],[127,296],[149,322],[173,346],[199,368],[226,389],[254,408]];
    const f = S * .62 / 330, X = v => S * .5 + (v - 256) * f, Y = v => S * .7 + (v - 278) * f;
    x.fillStyle = "#fff4e0"; for (const [a, b] of D) { x.beginPath(); x.arc(X(a), Y(b), 7.6 * f, 0, 7); x.fill(); }
    const tri = (pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath(); x.fill(); };
    tri([[307,322],[341,327],[336,420]], "#f2c9a0"); tri([[341,327],[372,299],[336,420]], "#fff4e0"); }
};
// the album look: cover and country dividers
function albumPage(title, sub, foot, key, n, year) {
  const [bg, tc, sc, vert] = CPAL[key] || CPAL.other;
  const c = document.createElement("canvas"); c.width = c.height = PX; const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, PX, PX);
  const g = x.createLinearGradient(0, 0, PX, PX); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(0,0,0,.04)"); x.fillStyle = g; x.fillRect(0, 0, PX, PX);
  x.direction = "rtl"; x.textBaseline = "alphabetic";
  const R = PX - M, BOT = PX - 300;
  let fs = 560; const room = vert ? BOT - M - 40 : PX - 2 * M;
  const fit = () => { x.font = `800 ${fs}px ${RB}`; return x.measureText(title).width <= room; };
  while (!fit() && fs > 180) fs -= 20;
  const subFs = Math.round(Math.min(fs * (vert ? .3 : .26), vert ? 150 : 140));
  // the drawing, scaled into the space the title leaves free (drawings are made for the band .38–1 of the page)
  let top, left = 0, right = PX;
  if (vert) { top = M; right = PX - M - fs * .8 - subFs * 1.1 - 40; } else top = M + 120 + fs * .78 + Math.min(fs * .34, 190) + 60;
  x.save();
  if (vert) { const k = Math.min((BOT - top - 60) / (PX * .62), (right - left) / (PX * .85)); x.translate(left + ((right - left) - PX * .85 * k) / 2 - PX * .03 * k, BOT - PX * k); x.scale(k, k); }
  else { const k = Math.min((BOT - top) / (PX * .62), (right - left) / PX); x.translate(left + ((right - left) - PX * k) / 2, top - PX * .38 * k); x.scale(k, k); }
  (ART[key] || ART.other)(x, PX); x.restore();
  x.fillStyle = bg; x.fillRect(0, BOT, PX, PX - BOT);   // a clean strip at the bottom for the brand
  x.fillStyle = g; x.fillRect(0, BOT, PX, PX - BOT);   // same sheen as the rest, so the strip does not show as a band
  x.fillStyle = tc;
  if (vert) {   // the name runs down the right edge, top to bottom, like the vertical album spines
    x.save(); x.translate(PX - M, M); x.rotate(-Math.PI / 2); x.textAlign = "right";
    x.font = `800 ${fs}px ${RB}`; x.fillText(title, 0, 0);
    if (sub) { x.font = `800 ${subFs}px ${RB}`; x.fillStyle = sc; x.fillText(sub, 0, -fs * .8 - 20); }
    x.restore();
  } else {
    x.textAlign = "right"; x.font = `800 ${fs}px ${RB}`; const y = M + 120 + fs * .78; x.fillText(title, R, y);
    if (sub) { x.font = `800 ${subFs}px ${RB}`; x.fillStyle = sc; x.fillText(sub, R, y + Math.min(fs * .34, 190)); }
  }
  // the brand and the dates at the bottom
  x.direction = "rtl"; x.textAlign = "right"; x.fillStyle = tc;
  x.font = `800 88px ${RB}`; x.fillText("המזרח שלנו", R, PX - 130);
  if (foot) { x.font = `600 54px ${FB}`; x.fillStyle = sc; x.textAlign = "left"; x.fillText(foot, M, PX - 140); }
  if (n) { x.P = { ink: tc }; folio(x, n); }
  return c;
}

// ---------- pages ----------
function cover(bmp, title, sub, foot, P) {
  const [c, x] = page(P);
  let y = header(x, sub, title, "", M + 60);
  const bottom = PX - M - 230;
  if (bmp) photo(x, bmp, M, y, PX - 2 * M, bottom - y, 70);
  else { x.fillStyle = "rgba(255,255,255,.55)"; rr(x, M, y, PX - 2 * M, bottom - y, 80); x.fill(); }
  font(x, 64, 500); x.fillStyle = P.ink; x.textAlign = "center"; x.globalAlpha = .75; x.fillText(foot, PX / 2, PX - M - 60); x.globalAlpha = 1;
  return c;
}
function chapter(place, dates, n, bmp, P) {
  const [c, x] = page(P);
  const y = header(x, `יומן המסע שלנו${CNAME[P.k] ? " · " + CNAME[P.k] : ""}`, place, dates);
  const bottom = PX - M - 120;
  if (bmp) photo(x, bmp, M, y, PX - 2 * M, bottom - y, 70);
  else { x.fillStyle = P.acc; x.globalAlpha = .35; x.textAlign = "center"; const fs = Math.round((bottom - y) * .6); font(x, fs, 700); x.fillText(place.charAt(0), PX / 2, y + (bottom - y) * .72); x.globalAlpha = 1; }
  folio(x, n); return c;
}
// one day: the story's header, text, recommendations, then the photos that fit; returns the photos left over
function dayPage(e, he, recs, bmps, n, cont, P, dn, place) {
  const [c, x] = page(P); const W = PX - 2 * M;
  let y = header(x, capOf(P, dn), (place || "עוד יום בדרך") + (cont ? " · המשך" : ""), he);
  let rest = [];
  if (!cont) {
    font(x, 64); const lines = wrap(x, e.text, W);
    const maxL = bmps.length ? 9 : 22;              // leave room for photos when there are any
    const shown = lines.slice(0, maxL); rest = lines.slice(maxL);
    if (shown.length) y = textBlock(x, shown, y, 64, 1.5) + 50;
    if (rest.length) e = Object.assign({}, e, { _more: rest.join(" ") });
    if (!rest.length && recs.length) {
      font(x, 54, 600); const rl = recs.slice().sort((a, b) => b.v - a.v).slice(0, 6).flatMap(r => wrap(x, `${r.v > 0 ? "👍" : "👎"} ${r.n}${r.w ? " · " + r.w : ""}`, W));
      y = textBlock(x, rl, y, 54, 1.55) + 60;
    }
  } else if (e._more) {
    font(x, 64); const lines = wrap(x, e._more, W); y = textBlock(x, lines.slice(0, 20), y, 64, 1.5) + 40;
  }
  // photos: 1 big, 2 stacked, 1 big + 2 small (like the story), or a 2x2 grid in the space left
  const H = PX - M - 80 - y; const left = bmps.slice(); let used = 0;
  if (H > 720 && left.length) {
    const g = 50;
    if (left.length === 1 || H < 800) { photo(x, left[0], M, y, W, H); used = 1; }
    else if (left.length === 2 || H < 1250) { const w = (W - g) / 2; photo(x, left[0], PX - M - w, y, w, H, 56); photo(x, left[1], M, y, w, H, 56); used = 2; }
    else if (left.length === 3) { three(x, left, M, y, W, H, g); used = 3; }
    else { four(x, left, M, y, W, H, g); used = Math.min(4, left.length); }
  }
  folio(x, n);
  return { canvas: c, left: left.slice(used), more: !cont && rest.length ? e : null };
}
function photoPage(bmps, n, P) {
  const [c, x] = page(P); const W = PX - 2 * M, g = 50, y = M;
  const H = PX - 2 * M - 60;
  if (bmps.length === 1) photo(x, bmps[0], M, y, W, H);
  else if (bmps.length === 2) { const h = (H - g) / 2; photo(x, bmps[0], M, y, W, h); photo(x, bmps[1], M, y + h + g, W, h); }
  else if (bmps.length === 3) three(x, bmps, M, y, W, H, g);
  else four(x, bmps, M, y, W, H, g);
  folio(x, n); return c;
}
function endPage(sign, P) {
  const [c, x] = page(P);
  if (sign.trim()) { x.fillStyle = P.acc; rr(x, PX / 2 - 140, PX / 2 - 150, 280, 20, 10); x.fill(); font(x, 68, 500); x.fillStyle = P.ink; x.globalAlpha = .7; x.textAlign = "center"; x.fillText(sign, PX / 2, PX / 2); x.globalAlpha = 1; }
  return c;
}

// ---------- PDF (one JPEG per page) ----------
async function pdf(jpgs, onStep) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const add = p => { const b = typeof p === "string" ? enc.encode(p) : p; parts.push(b); len += b.length; };
  add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = jpgs.length, obj = id => { offs[id] = len; };
  // 1 catalog, 2 pages, then per page: page, content, image
  obj(1); add("1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n");
  obj(2); add(`2 0 obj<</Type/Pages/Count ${n}/Kids[${jpgs.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}]>>endobj\n`);
  const s = PT.toFixed(2);
  for (let i = 0; i < n; i++) {
    const jpg = jpgs[i];
    const p = 3 + i * 3, ct = `q ${s} 0 0 ${s} 0 0 cm /Im0 Do Q`;
    obj(p); add(`${p} 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${s} ${s}]/Resources<</XObject<</Im0 ${p + 2} 0 R>>>>/Contents ${p + 1} 0 R>>endobj\n`);
    obj(p + 1); add(`${p + 1} 0 obj<</Length ${ct.length}>>stream\n${ct}\nendstream endobj\n`);
    obj(p + 2); add(`${p + 2} 0 obj<</Type/XObject/Subtype/Image/Width ${PX}/Height ${PX}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); add(jpg); add("\nendstream endobj\n");
    jpgs[i] = null;
    onStep && onStep(i + 1, n);
  }
  const total = 3 + n * 3, xref = len;
  add(`xref\n0 ${total}\n0000000000 65535 f \n${Array.from({ length: total - 1 }, (_, i) => String(offs[i + 1]).padStart(10, "0") + " 00000 n \n").join("")}`);
  add(`trailer<</Size ${total}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

// ---------- build ----------
const bitmap = async rec => { try { const b = await window.__jpH.blobOf(rec); return await createImageBitmap(b); } catch { return null; } };
const range = (a, b, he) => { const f = d => new Date(d + "T12:00:00").toLocaleDateString("he-IL", { day: "numeric", month: "long" }); return !a ? "" : a === b ? he(a) : `${f(a)} – ${f(b)}${b.slice(0, 4) !== a.slice(0, 4) ? "" : " " + a.slice(0, 4)}`; };
const entries = () => window.__jpH.saved().slice().reverse().filter(e => (e.text || "").trim() || (e.place || "").trim());
// the countries the journal has, in trip order (for "one album per country")
const countries = () => { const seen = []; for (const e of entries().sort((a, b) => (a.date || "") < (b.date || "") ? -1 : 1)) { const k = countryOf(e.place); if (k !== "other" && !seen.includes(k)) seen.push(k); } return seen; };
async function build(say, bar, sel = "all") {
  await loadFonts();
  const H = window.__jpH; const list = entries().filter(e => sel === "all" || countryOf(e.place) === sel);
  if (!list.length) throw new Error("empty");
  list.sort((a, b) => (a.date || "") < (b.date || "") ? -1 : (a.date || "") > (b.date || "") ? 1 : 0);
  const recs = await H.listAll(), by = new Map(); for (const r of recs) { if (!by.has(r.entry)) by.set(r.entry, []); by.get(r.entry).push(r); }
  for (const v of by.values()) v.sort((a, b) => a.ts - b.ts);
  // group days by place, in trip order
  const groups = []; for (const e of list) { const p = (e.place || "").trim(); const g = groups[groups.length - 1]; if (g && g.place === p) g.days.push(e); else groups.push({ place: p, days: [e] }); }
  const first = list[0].date, last = list[list.length - 1].date;
  const start = window.__TRIP_START || first;
  const dayNo = d => (!start || !d) ? 0 : Math.round((new Date(d + "T12:00:00") - new Date(start + "T12:00:00")) / 864e5) + 1;
  const P0 = palOf("");
  // each page is turned into JPEG right away and its canvas freed: keeping every 300-dpi page
  // in memory crashed Safari on iPhone ("a problem repeatedly occurred", Talia 19.12.2026)
  const jpgs = [], thumbs = [];
  const out = { push: c => { q = q.then(async () => {
    if (thumbs.length < 6) { const t = document.createElement("canvas"); t.width = t.height = 300; t.getContext("2d").drawImage(c, 0, 0, 300, 300); thumbs.push(t.toDataURL("image/jpeg", .7)); t.width = t.height = 0; }
    const b = await new Promise(r => c.toBlob(r, "image/jpeg", .88)); if (!b) throw new Error("page");
    jpgs.push(new Uint8Array(await b.arrayBuffer())); c.width = c.height = 0; }); return q; } };
  let q = Promise.resolve(); let n = 1;
  say("מכינים את הכריכה…");
  const coverRec = (by.get(list.find(e => by.get(e.id))?.id) || [])[0];
  const cs = [...new Set(list.map(e => countryOf(e.place)).filter(k => k !== "other"))];
  const ckey = sel !== "all" ? sel : cs.length === 1 ? cs[0] : "other";
  const ctitle = sel !== "all" || cs.length === 1 ? CNAME[ckey] : "הטיול הגדול";
  const yr = (first || "").slice(0, 4);
  out.push(albumPage(ctitle, `זיכרונות ${yr}`, `${range(first, last, H.heDate)} · ${list.length} ימים · ${groups.filter(g => g.place).length} מקומות`, ckey, 0));
  out.push(cover(coverRec ? await bitmap(coverRec) : null, "יומן המסע שלנו", range(first, last, H.heDate), `${list.length} ימים · ${groups.filter(g => g.place).length} מקומות`, palOf(list[0].place)));
  let curC = null;
  let done = 0; const totalDays = list.length;
  for (const g of groups) {
    const P = palOf(g.place);
    if (cs.length > 1 && P.k !== "other" && P.k !== curC) { curC = P.k; out.push(albumPage(CNAME[P.k], `זיכרונות ${(g.days[0].date || "").slice(0, 4)}`, "", P.k, ++n)); }
    if (g.place && g.days.length > 1) { const gp = g.days.flatMap(e => by.get(e.id) || []); const r = gp.find(p => p !== coverRec && p.id !== (coverRec && coverRec.id)) || gp[0]; out.push(chapter(g.place, range(g.days[0].date, g.days[g.days.length - 1].date, H.heDate), ++n, r ? await bitmap(r) : null, P)); }
    for (const e of g.days) {
      const rs = by.get(e.id) || []; const bm = []; for (const x of rs) { const b = await bitmap(x); if (b) bm.push(b); }
      let r = dayPage(e, H.heDate(e.date), H.jrFor(e.id) || [], bm, ++n, false, P, dayNo(e.date), g.place);
      out.push(r.canvas);
      if (r.more) { const r2 = dayPage(r.more, H.heDate(e.date), [], r.left, ++n, true, P, dayNo(e.date), g.place); out.push(r2.canvas); r = r2; }
      for (let i = 0; i < r.left.length; i += 4) out.push(photoPage(r.left.slice(i, i + 4), ++n, P));
      bm.forEach(b => b.close && b.close());
      done++; say(`מעמדים את הימים: ${done} מתוך ${totalDays}`); bar(done / totalDays * .6);
      await q; await new Promise(r => setTimeout(r, 0));
    }
  }
  await q; if ((jpgs.length + 1) % 2) out.push(endPage(" ", P0));   // even page count
  out.push(endPage(H.SIGN(), P0)); await q;
  say("יוצרים את קובץ ה־PDF…");
  const pages = jpgs.length; const blob = await pdf(jpgs, (i, t) => bar(.6 + i / t * .4));
  return { blob, pages, thumbs };
}

// ---------- panel ----------
function openPanel() {
  css();
  const ov = document.createElement("div"); ov.className = "bk-ov";
  ov.innerHTML = `<div class="bk-card" role="dialog" aria-modal="true" aria-label="ספר הטיול">
<h3>📖 ספר הטיול להדפסה</h3>
<p>כל היומן הופך לאלבום מעוצב בקובץ PDF: כריכה בסגנון אלבום, פרק לכל מדינה ומקום, ולכל יום התאריך, מה שכתבתם, ההמלצות והתמונות.</p>
<div class="bk-sel" hidden><p class="bk-lbl">איזה אלבום?</p><div class="bk-chips"></div></div>
<ul><li>עמודים ריבועיים 20×20 ס״מ באיכות הדפסה (300 dpi), במספר זוגי של עמודים</li><li>הכול נבנה על הטלפון. שום דבר לא נשלח לשום מקום עד שאתם בוחרים לשתף</li></ul>
<p class="bk-small">יש להשאיר את המסך פתוח בזמן ההכנה. עם הרבה תמונות זה יכול לקחת דקה או שתיים.</p>
<div class="bk-bar" hidden><i></i></div><div class="bk-st" aria-live="polite"></div><div class="bk-prev"></div>
<div class="bk-row"><button type="button" class="pri bk-go">הכנת הספר</button><button type="button" class="bk-ph">שמירת כל התמונות</button><button type="button" class="bk-x">סגירה</button></div>
<details class="bk-where"><summary>איפה מפתחים לאלבום אמיתי?</summary>
<p><b>עם הקובץ המוכן (PDF):</b></p>
<ul><li><a href="https://www.blurb.com/pdf-to-book" target="_blank" rel="noopener">Blurb</a>: מקבלים PDF, יש גודל ריבועי. הכריכה מועלית כקובץ נפרד</li>
<li><a href="https://www.picabook.co.il/" target="_blank" rel="noopener">פיקהבוק</a>: ישראלי, מקבלים PDF ואפשר לבחור כריכה בכיוון עברית</li>
<li><a href="https://dprint.co.il/albumpdf/" target="_blank" rel="noopener">דיפרינט</a>: ישראלי, מקבלים PDF מעיצוב מוכן</li></ul>
<p><b>עם התמונות בלבד:</b> <a href="https://www.lupa.co.il/" target="_blank" rel="noopener">לופה</a> (ישראלי, באפליקציה). שומרים את כל התמונות לטלפון בכפתור "שמירת כל התמונות", ובאפליקציה בוחרים אותן ועורכים שם.</p>
<p class="bk-small">לפני ההזמנה כדאי לבדוק אצל השירות שהגודל 20×20 ס״מ מתאים, ומה המחיר והמשלוח.</p></details></div>`;
  document.body.appendChild(ov);
  const st = ov.querySelector(".bk-st"), barW = ov.querySelector(".bk-bar"), bi = barW.querySelector("i"), go = ov.querySelector(".bk-go");
  const say = t => { st.textContent = t; }, bar = f => { barW.hidden = false; bi.style.width = Math.round(f * 100) + "%"; };
  const close = () => ov.remove();
  ov.querySelector(".bk-x").onclick = close; ov.addEventListener("click", e => { if (e.target === ov) close(); });
  let file = null, sel = "all";
  const cs = countries();
  if (cs.length > 1) {
    const box = ov.querySelector(".bk-sel"); box.hidden = false;
    const chips = box.querySelector(".bk-chips");
    chips.innerHTML = [["all", "כל הטיול"], ...cs.map(k => [k, CNAME[k]])].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === "all"}">${esc(t)}</button>`).join("");
    chips.onclick = e => { const b = e.target.closest("button"); if (!b || go.disabled) return; sel = b.dataset.k; chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); file = null; go.textContent = "הכנת הספר"; ov.querySelector(".bk-prev").innerHTML = ""; say(""); };
  }
  ov.querySelector(".bk-ph").onclick = () => savePhotos(say, sel);
  go.onclick = async () => {
    if (file) return deliver(file, say);
    go.disabled = true;
    try {
      const r = await build(say, bar, sel);
      file = new File([r.blob], `יומן-הטיול${sel !== "all" ? "-" + CNAME[sel] : ""}-${new Date().toISOString().slice(0, 10)}.pdf`, { type: "application/pdf" });
      ov.querySelector(".bk-prev").innerHTML = r.thumbs.map(u => `<img src="${u}" alt="">`).join("");
      say(`מוכן: ${r.pages} עמודים, ${(r.blob.size / 1048576).toFixed(1)} MB.`); bar(1);
      go.textContent = "שמירה או שיתוף של הקובץ"; go.disabled = false;
      window.__bkLast = file;
    } catch (err) {
      go.disabled = false;
      say(err && err.message === "empty" ? "היומן עוד ריק. כשתכתבו כמה ימים, אפשר יהיה להכין ממנו ספר." : "משהו השתבש בהכנת הספר. אפשר לנסות שוב.");
    }
  };
}
// all the journal's photos as files (for album apps such as Lupa, which build the album from photos on the phone)
async function savePhotos(say, sel = "all") {
  const H = window.__jpH, ids = new Set(entries().filter(e => sel === "all" || countryOf(e.place) === sel).map(e => e.id));
  const recs = (await H.listAll()).filter(r => ids.has(r.entry)).sort((a, b) => a.ts - b.ts);
  if (!recs.length) return say("עוד אין תמונות ביומן.");
  const byId = new Map(entries().map(e => [e.id, e])); const files = [];
  for (let i = 0; i < recs.length; i++) { try { const b = await H.blobOf(recs[i]); const e = byId.get(recs[i].entry) || {}; const ext = (b.type || "").includes("png") ? "png" : "jpg";
    files.push(new File([b], `${e.date || ""}-${String(i + 1).padStart(3, "0")}${e.place ? "-" + e.place.replace(/[\\/:*?"<>|]/g, "") : ""}.${ext}`, { type: b.type || "image/jpeg" })); } catch (x) {} }
  if (navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files }); say(`${files.length} תמונות נשלחו לחלון השיתוף. באייפון: "שמירת ${files.length} תמונות".`); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  for (const f of files) { const u = URL.createObjectURL(f), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); await new Promise(r => setTimeout(r, 250)); }
  say(`${files.length} תמונות ירדו למכשיר.`);
}
async function deliver(file, say) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "יומן הטיול" }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  const u = URL.createObjectURL(file), a = document.createElement("a"); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  say("הקובץ ירד למכשיר. אם לא ראיתם הורדה, נסו מהטלפון: שם הקובץ נפתח בחלון השיתוף.");
}

const apply = () => {
  const bar = document.querySelector(".gd-jbar"); if (!bar || !window.__jpH) return;
  if (bar.querySelector(".bk-btn")) return;
  css();
  const b = document.createElement("button"); b.type = "button"; b.className = "file-button bk-btn"; b.textContent = "📖 ספר טיול להדפסה";
  b.onclick = openPanel;
  const after = bar.querySelector(".jp-allmsg") || bar.lastChild; after ? after.after(b) : bar.append(b);
};
window.__bkApply = apply; window.__bkBuild = build; window.__bkPdf = pdf; window.__bkAlbum = async (t, s, f, k) => { await loadFonts(); return albumPage(t, s, f, k, 0); };
apply();
let bkT = 0; new MutationObserver(() => { if (bkT) return; bkT = requestAnimationFrame(() => { bkT = 0; apply(); }); }).observe(document.body, { childList: true, subtree: true });
return "book ok";
