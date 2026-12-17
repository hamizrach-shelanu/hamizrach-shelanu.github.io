// journey.js: four Polarsteps-inspired additions (Talia approved ideas 2, 3, 4, 5 on 17.12.2026):
//  (2) the route map in the journal: the real route in date order, a photo on each place, and a "play the route" replay
//  (3) "הטיול במספרים": a stats card in "הטיול שלכם", shareable as a picture; plus "יום N בטיול" at the top (Talia, 17.12.2026)
//  (4) a read-only family link: a snapshot of only what the user ticks, packed into the address (#follow=...), no server
//  (5) ready-made routes to adopt into the route builder ("בונים מסלול", localStorage gdPlan)
// Everything reads the site's own data (journal gd:journal.s0-2.v1, lodging bookings gdMyBook, journal photos in IndexedDB)
// through localStorage / IndexedDB, so the per-trip keys of gate.js apply by themselves.
(function () {
  "use strict";
  if (window.__jyOn) return; window.__jyOn = 1;
  const DAY = 864e5;
  const CN = { thailand: "תאילנד", laos: "לאוס", vietnam: "וייטנאם", philippines: "הפיליפינים", srilanka: "סרי לנקה", cambodia: "קמבודיה", india: "הודו", japan: "יפן" };
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const pd = s => /^\d{4}-\d\d-\d\d$/.test(s || "") ? new Date(s + "T12:00:00") : null;
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const diff = (a, b) => Math.round((pd(a) - pd(b)) / DAY);
  const today = () => iso(new Date());
  const dm = s => { const d = pd(s); return d ? d.getDate() + "." + (d.getMonth() + 1) : ""; };
  const dmy = s => { const d = pd(s); return d ? d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear() : ""; };
  const span = (a, z) => a === z || !z ? dm(a) : dm(a) + "–" + dm(z);
  const num = (k, one, many) => k === 1 ? one : k + " " + many;
  const fmtN = n => Math.round(n).toLocaleString("he-IL");
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };

  // ---------- places ----------
  const pins = () => window.__jmPins || [];
  // the journal map is Mercator; these constants were fitted to the guide's map boxes (error under 5 km)
  const ll = p => [(2 * Math.atan(Math.exp((p.y - 415.5747) / -482.6431)) - Math.PI / 2) * 180 / Math.PI, (p.x + 509.3716) / 8.406063];
  const km = (a, b) => { const [la1, lo1] = ll(a), [la2, lo2] = ll(b), r = Math.PI / 180;
    const h = Math.sin((la2 - la1) * r / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); };
  // place names as the journal map matches them: whole words, one Hebrew prefix letter allowed (בפאי, לקנדי, מהאנוי)
  const norm = s => " " + String(s || "").toLowerCase().replace(/[׳'"`’״]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const ALIAS = { "פו קוווק": ["פו קווק", "phu quoc"] };
  let RX = null, RXn = 0;
  const pinOf = place => {
    const P = pins(); if (!P.length) return null;
    if (!RX || RXn !== P.length) { RXn = P.length; RX = P.map(p => [p, [p.n, ...(p.a || []), ...(ALIAS[p.n] || []), ...p.n.split("/")].map(a => norm(a).trim()).filter(Boolean).sort((a, b) => b.length - a.length)
      .map(a => a === "אלה" ? /^ [בל]?אלה $/ : new RegExp(" [בלמוהש]?" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " "))]); }
    const t = norm(place); if (!t.trim()) return null;
    for (const [p, rs] of RX) if (rs.some(r => r.test(t))) return p;
    return null;
  };

  // ---------- the trip's data ----------
  const readJ = () => { const all = []; for (const k of ["s0", "s1", "s2"]) { try { all.push(...(JSON.parse(LS.get(`gd:journal.${k}.v1`)) || [])); } catch (e) {} } return all.filter(e => e && e.id); };
  const readB = () => { try { return (JSON.parse(LS.get("gdMyBook")) || []).filter(b => b && !b.del && b.type === "לינה" && pd(b.from)); } catch (e) { return []; } };
  // the route: lodging bookings and journal days, in date order; one stop per stay (same place on following days joins it)
  function stops() {
    const ev = [];
    for (const b of readB()) {
      const p = pinOf(b.dest) || pinOf(b.title), name = p ? p.n : String(b.dest || "").trim(); if (!name) continue;
      const z = pd(b.to) && b.to > b.from ? b.to : iso(addD(pd(b.from), 1));
      ev.push({ p, name, a: b.from, z, bn: diff(z, b.from), ids: [], days: [], cn: p ? CN[p.c] : String(b.country || "").trim() });
    }
    for (const e of readJ()) {
      if (!pd(e.date) || !String(e.place || "").trim()) continue;
      const p = pinOf(e.place), name = p ? p.n : String(e.place).trim();
      ev.push({ p, name, a: e.date, z: e.date, bn: 0, ids: [e.id], days: [e.date], cn: p ? CN[p.c] : "" });
    }
    ev.sort((x, y) => x.a < y.a ? -1 : x.a > y.a ? 1 : y.bn - x.bn);
    const out = [];
    for (const e of ev) {
      const L = out[out.length - 1];
      if (L && L.name === e.name && e.a <= iso(addD(pd(L.z), 1))) {
        if (e.z > L.z) L.z = e.z; L.bn += e.bn; L.ids.push(...e.ids); e.days.forEach(d => { if (!L.days.includes(d)) L.days.push(d); }); if (!L.cn) L.cn = e.cn;
      } else out.push({ ...e, ids: [...e.ids], days: [...e.days] });
    }
    return out;
  }
  const stayTxt = s => s.bn ? num(s.bn, "לילה אחד", "לילות") : num(Math.max(1, s.days.length), "יום אחד", "ימים");
  function stats(S) {
    if (!S.length) return null;
    const start = S.reduce((m, s) => s.a < m ? s.a : m, S[0].a), end = S.reduce((m, s) => s.z > m ? s.z : m, S[0].z), t = today();
    const total = diff(end, start) + 1, sofar = t < start ? 0 : t > end ? total : diff(t, start) + 1;
    let dist = 0, prev = null; for (const s of S) { if (!s.p) continue; if (prev && prev !== s.p && (prev.x !== s.p.x || prev.y !== s.p.y)) dist += km(prev, s.p); prev = s.p; }
    const per = new Map(); for (const s of S) { const o = per.get(s.name) || { name: s.name, bn: 0, days: new Set(), dn: 0 }; o.bn += s.bn; s.days.forEach(d => o.days.add(d)); o.dn += s.days.length; per.set(s.name, o); }
    const top = [...per.values()].map(o => ({ name: o.name, n: o.bn || o.days.size || o.dn, u: o.bn ? "night" : "day" })).filter(o => o.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
    return { start, end, total, sofar, after: t > end, before: t < start ? diff(start, t) : 0, countries: new Set(S.map(s => s.cn).filter(Boolean)).size, dests: per.size, km: dist, top };
  }
  const topTxt = o => o.u === "night" ? num(o.n, "לילה אחד", "לילות") : num(o.n, "יום אחד", "ימים");

  // ---------- journal photos (IndexedDB "gdJournalPhotos", opened by jphotos.js; also a synced trip's photos) ----------
  const urls = new Map();
  async function photos() {
    const ids = new Set(readJ().map(e => e.id)); let recs = [];
    try {
      const db = window.__jpDb ? await window.__jpDb : null;
      if (db && db.objectStoreNames.contains("photos")) recs = await new Promise(res => { try { const q = db.transaction("photos", "readonly").objectStore("photos").getAll(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); } catch (e) { res([]); } });
    } catch (e) {}
    const T = window.__trip; if (T && Array.isArray(T.photos)) recs = recs.concat(T.photos.filter(p => p && (p.url || p.blob) && !/pdf/i.test(p.ty || "")));
    const by = new Map();
    for (const r of recs) { if (!r || !ids.has(r.entry)) continue; const b = r.blob; if (b && b.type && !/^image\//.test(b.type)) continue; if (!by.has(r.entry)) by.set(r.entry, []); by.get(r.entry).push(r); }
    return by;
  }
  const urlOf = r => { if (r.url) return r.url; if (!urls.has(r.id)) urls.set(r.id, URL.createObjectURL(r.blob)); return urls.get(r.id); };
  // the newest photo of each place on the route
  const placePhotos = (S, by) => { const m = new Map(); for (const s of S) for (const id of s.ids) for (const r of by.get(id) || []) { const o = m.get(s.name); if (!o || (r.ts || 0) >= (o.ts || 0)) m.set(s.name, r); } return m; };
  const photoCount = by => { let n = 0; for (const v of by.values()) n += v.length; return n; };

  // ---------- the route map (journal page and the family view) ----------
  // stops in order on the journal's base map; names, numbers and photos are HTML on top (iPhone Safari draws Hebrew SVG text backwards)
  function routeMap(S, o) {
    o = o || {};
    const pts = S.map((s, i) => ({ s, i })).filter(q => q.s.p);
    if (!window.__jmSvg || !pts.length) return "";
    const xs = pts.map(q => q.s.p.x), ys = pts.map(q => q.s.p.y), R = o.ratio || 1.25;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let w = Math.max(x1 - x0, 26) * 1.3 + 22, h = Math.max(y1 - y0, 20) * 1.3 + 30;
    if (w / h < R) w = h * R; else h = w / R;
    const PX = o.px || Math.min(Math.max(innerWidth - 50, 280), 820), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, vx = cx - w / 2, vy = cy - h / 2 - h * .05, k = w / PX;
    const pos = (x, y) => `left:${((x - vx) / w * 100).toFixed(2)}%;top:${((y - vy) / h * 100).toFixed(2)}%`;
    const line = []; pts.forEach(q => { const L = line[line.length - 1]; if (!L || L.p.x !== q.s.p.x || L.p.y !== q.s.p.y) line.push({ p: q.s.p, i: q.i }); });
    const uniq = new Map(); pts.forEach(q => { const u = uniq.get(q.s.name) || { p: q.s.p, n: [], name: q.s.name }; u.n.push(q.i + 1); uniq.set(q.s.name, u); });
    const U = [...uniq.values()], few = U.length <= 6, first = pts[0].s.name, last = pts[pts.length - 1].s.name;
    const ph = o.photos || new Map();
    const svg = `<svg class="jy-svg" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${window.__jmSvg}
<polyline class="jy-line" points="${line.map(q => q.p.x + "," + q.p.y).join(" ")}" fill="none" stroke="#bb4f1d" stroke-width="${(2.4 * k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${(6 * k).toFixed(1)} ${(4 * k).toFixed(1)}"/>
<polyline class="jy-prog" points="${line.map(q => q.p.x + "," + q.p.y).join(" ")}" fill="none" stroke="#a5431a" stroke-width="${(3.2 * k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" style="display:none"/>
${U.map(u => `<circle class="jy-pt" data-n="${esc(u.name)}" cx="${u.p.x}" cy="${u.p.y}" r="${(8.5 * k).toFixed(2)}" fill="${u.name === first ? "#2e7d4f" : "#a5431a"}" stroke="#fff" stroke-width="${(2 * k).toFixed(2)}"/>`).join("")}
<circle class="jy-dot" r="${(6 * k).toFixed(2)}" fill="#fff" stroke="#a5431a" stroke-width="${(3 * k).toFixed(2)}" style="display:none"/></svg>`;
    // photos and names placed so they do not cover each other or the dots (screen pixels, for the box's likely width)
    const PY = PX / R, sx = p => (p.x - vx) / w * PX, sy = p => (p.y - vy) / h * PY;
    const boxes = U.map(u => [sx(u.p) - 10, sy(u.p) - 10, sx(u.p) + 10, sy(u.p) + 10]);
    const hit = (b, skip) => b[0] < 2 || b[2] > PX - 2 || b[1] < 2 || b[3] > PY - 2 || boxes.some((c, i) => i !== skip && b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]);
    const lay = U.map((u, i) => {
      const x = sx(u.p), y = sy(u.p), L = { ph: "", lb: "" };
      if (ph.get(u.name)) {
        const opts = [["", [x - 22, y - 54, x + 22, y - 10]], [" dn", [x - 22, y + 10, x + 22, y + 54]], [" lf", [x - 56, y - 22, x - 12, y + 22]], [" rt", [x + 12, y - 22, x + 56, y + 22]]];
        const o2 = opts.find(q => !hit(q[1], i)) || opts[0]; L.ph = o2[0]; boxes.push(o2[1]); }
      return L;
    });
    U.forEach((u, i) => {
      const x = sx(u.p), y = sy(u.p), tw = u.name.length * 7.6 + 6, pref = u.p.x > cx ? "l" : "r";
      const rect = s => s === "r" ? [x + 11, y - 8, x + 11 + tw, y + 8] : [x - 11 - tw, y - 8, x - 11, y + 8];
      const side = [pref, pref === "l" ? "r" : "l"].find(s => !hit(rect(s), i));
      const must = u.name === first || u.name === last;
      if (side || (must && (few || U.length < 12))) { const s = side || pref; boxes.push(rect(s)); lay[i].lb = s; }
      else if (!few && !must) lay[i].lb = "";
    });
    const over = U.map((u, i) => {
      const r = ph.get(u.name), L = lay[i];
      return (r ? `<span class="jy-ph${L.ph}" style="${pos(u.p.x, u.p.y)}"><img src="${esc(urlOf(r))}" alt="" decoding="async"></span>` : "") +
        `<span class="jy-num" style="${pos(u.p.x, u.p.y)}">${u.n.length > 2 ? u.n[0] + "…" : u.n.join(",")}</span>` +
        (L.lb ? `<span class="jy-lb${L.lb === "l" ? " l" : ""}" style="${pos(u.p.x, u.p.y)}">${esc(u.name)}</span>` : "");
    }).join("");
    return `<div class="jy-map" style="aspect-ratio:${R}">${svg}${over}<span class="jy-cap" hidden></span></div>`;
  }
  const listHtml = S => `<ol class="jy-list">${S.map((s, i) => `<li data-i="${i}"${s.p && s.ids ? ` data-k="pin:${esc(s.p.n)}"` : ""}><i>${i + 1}</i><b>${esc(s.name)}</b><span>${esc(span(s.a, s.z))} · ${esc(stayTxt(s))}${s.cn ? " · " + esc(s.cn) : ""}</span></li>`).join("")}</ol>`;

  // the replay: about ten seconds along the route, each stop lit with its dates
  function play(box, S, btn) {
    const map = box.querySelector(".jy-map"); if (!map) return;
    if (box._jyStop) { box._jyStop(); return; }
    const prog = map.querySelector(".jy-prog"), dot = map.querySelector(".jy-dot"), cap = map.querySelector(".jy-cap"), base = map.querySelector(".jy-line");
    const pts = S.map((s, i) => ({ s, i })).filter(q => q.s.p);
    const seg = []; let tot = 0;
    for (let j = 1; j < pts.length; j++) { const a = pts[j - 1].s.p, b = pts[j].s.p, l = Math.hypot(b.x - a.x, b.y - a.y); seg.push({ a, b, l, c: tot }); tot += l; }
    const n = Math.max(1, seg.length), DUR = 10000, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tl = seg.map(g => DUR * (.55 / n + .45 * (tot ? g.l / tot : 1 / n)));
    const items = [...box.querySelectorAll(".jy-list li")];
    const lit = q => { const s = q.s; cap.hidden = false; cap.textContent = `${q.i + 1}. ${s.name} · ${span(s.a, s.z)}`; items.forEach(li => li.classList.toggle("on", +li.dataset.i === q.i));
      map.querySelectorAll(".jy-pt").forEach(c => c.classList.toggle("on", c.dataset.n === s.name)); };
    prog.style.display = ""; prog.style.strokeDasharray = tot + " " + (tot + 1); prog.style.strokeDashoffset = tot; base.style.opacity = ".35";
    dot.style.display = still ? "none" : ""; const p0 = pts[0].s.p; dot.setAttribute("cx", p0.x); dot.setAttribute("cy", p0.y);
    lit(pts[0]); btn.textContent = "■ לעצור"; btn.setAttribute("aria-pressed", "true"); box.classList.add("jy-playing");
    let t0 = performance.now(), j = 0, raf = 0, done = false;
    const stop = fin => { if (done) return; done = true; cancelAnimationFrame(raf); box._jyStop = null; box.classList.remove("jy-playing");
      btn.textContent = "▶ לנגן שוב"; btn.setAttribute("aria-pressed", "false");
      if (!fin) { prog.style.display = "none"; base.style.opacity = ""; dot.style.display = "none"; cap.hidden = true; items.forEach(li => li.classList.remove("on")); map.querySelectorAll(".jy-pt.on").forEach(c => c.classList.remove("on")); }
      else { const st = stats(S); cap.textContent = `סוף המסלול · ${num(S.length, "עצירה אחת", "עצירות")}${st && st.km > 30 ? " · כ־" + fmtN(Math.round(st.km / 10) * 10) + " ק״מ" : ""}`; } };
    box._jyStop = () => stop(false);
    if (!seg.length) { setTimeout(() => stop(true), 1500); return; }
    const step = now => {
      let e = now - t0;
      while (j < seg.length && e >= tl[j]) { t0 += tl[j]; e -= tl[j]; j++; if (j < pts.length) lit(pts[j]); }
      if (j >= seg.length) { prog.style.strokeDashoffset = 0; const L = pts[pts.length - 1].s.p; dot.setAttribute("cx", L.x); dot.setAttribute("cy", L.y); return stop(true); }
      const g = seg[j], f = still ? 0 : Math.min(1, e / tl[j]), ff = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      prog.style.strokeDashoffset = tot - (g.c + g.l * ff);
      dot.setAttribute("cx", g.a.x + (g.b.x - g.a.x) * ff); dot.setAttribute("cy", g.a.y + (g.b.y - g.a.y) * ff);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  // ---------- CSS ----------
  const css = document.createElement("style"); css.id = "jy-css";
  css.textContent = `
.jy-tog{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}
.jy-tog button{font:inherit;font-weight:700;font-size:15px;border:1.5px solid #d9b48a;background:#fffaf2;color:#7a2a10;border-radius:99px;padding:8px 16px;min-height:44px;cursor:pointer}
.jy-tog button[aria-pressed=true]{background:#a5431a;border-color:#a5431a;color:#fff}
.jm-sec.jy-route .jm-zoom,.jm-sec.jy-route .jm-mapbox{display:none}
.jm-sec:not(.jy-route) .jy-box{display:none}
.jy-box{margin:0 0 12px}
.jy-map{position:relative;border-radius:16px;overflow:hidden;border:1px solid #ecd9c2;background:#eaf3f4;width:100%}
.jy-map svg{display:block;width:100%;height:100%;position:absolute;inset:0}
.jy-pt.on{stroke:#ffd27a;stroke-width:3px;vector-effect:non-scaling-stroke}
.jy-num{position:absolute;transform:translate(-50%,-50%);color:#fff;font-size:10.5px;font-weight:700;line-height:1;pointer-events:none;direction:ltr}
.jy-lb{position:absolute;transform:translate(12px,-50%);direction:rtl;white-space:nowrap;font-size:12.5px;font-weight:700;color:#3b2716;pointer-events:none;text-shadow:0 0 3px #fff,0 0 3px #fff,1px 1px 0 #fff,-1px -1px 0 #fff}
.jy-lb.l{transform:translate(calc(-100% - 12px),-50%)}
.jy-ph{position:absolute;width:40px;height:40px;transform:translate(-50%,calc(-100% - 10px));border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 8px #3a1a0a55;overflow:hidden;background:#f3e6d6;pointer-events:none}
.jy-ph.dn{transform:translate(-50%,10px)}.jy-ph.lf{transform:translate(calc(-100% - 10px),-50%)}.jy-ph.rt{transform:translate(10px,-50%)}
.jy-ph img{width:100%;height:100%;object-fit:cover;display:block}
.jy-cap{position:absolute;top:10px;right:50%;transform:translateX(50%);max-width:calc(100% - 20px);box-sizing:border-box;background:#fffdf8f2;color:#3a2a22;border:1px solid #ecd9c2;border-radius:99px;padding:6px 14px;font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 10px #3a1a0a22}
.jy-row{display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap;margin:10px 0 6px}
.jy-play{font:inherit;font-weight:700;font-size:15px;border:0;border-radius:99px;padding:9px 18px;min-height:44px;background:#a5431a;color:#fff;cursor:pointer}
.jy-play[aria-pressed=true]{background:#7a2a10}
.jy-sum{color:#6b5a48;font-size:14px}
.jy-list{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:5px}
.jy-list li{display:grid;grid-template-columns:28px 1fr;gap:0 8px;align-items:center;background:#fff;border:1px solid #ecd9c2;border-radius:12px;padding:7px 10px;transition:background .2s,box-shadow .2s}
.jy-list li[data-k]{cursor:pointer}
.jy-list li i{grid-row:span 2;font-style:normal;font-weight:700;color:#fff;background:#a5431a;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:13px}
.jy-list li:first-child i{background:#2e7d4f}
.jy-list li b{font-size:15.5px}.jy-list li span{color:#6b625a;font-size:13.5px}
.jy-list li.on{background:#fbefe4;box-shadow:0 0 0 2px #a5431a inset}
.jy-empty{background:#fffaf3;border:1.5px dashed #e8b98a;border-radius:16px;padding:16px;color:#5a4030;line-height:1.55}
.jy-empty b{display:block;color:#a5431a;font-size:17px;margin-bottom:4px}
.jy-free{color:#6b625a;font-size:13.5px;margin:6px 0 0}
.jy-day{display:flex;align-items:center;gap:10px;margin:2px 0 12px;padding:10px 14px;border-radius:14px;background:#a5431a;color:#fff;font-weight:700}
.jy-day b{font-size:22px;line-height:1.1}.jy-day span{font-size:14.5px;font-weight:600;opacity:.92}
.jy-day.pre{background:#fbefe4;color:#7a2a10}
.jy-stats{background:#fff;border:1px solid #ecd9c2;border-radius:16px;padding:14px;margin:0 0 14px;box-shadow:0 1px 0 #ecd9c2}
.jy-sh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.jy-sh b{font-size:18px;color:#3a2a22}.jy-sh small{color:#6b625a;font-size:13.5px}
.jy-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.jy-t{background:#fff8ee;border:1px solid #f0d9c3;border-radius:14px;padding:10px 8px;text-align:center;min-width:0}
.jy-t b{display:block;font-size:24px;line-height:1.1;color:#a5431a;font-weight:800}
.jy-t b small{font-size:13px;color:#8a6a55;font-weight:600}
.jy-t span{display:block;font-size:12.5px;color:#6b5a48;margin-top:3px}
.jy-top{margin:12px 0 2px}
.jy-top>p{margin:0 0 6px;font-weight:700;color:#3a2a22;font-size:14.5px}
.jy-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;font-size:14px;margin:0 0 7px}
.jy-bar span{color:#6b625a}
.jy-bar i{grid-column:1/-1;height:8px;border-radius:99px;background:#f6e5d3;overflow:hidden;display:block}
.jy-bar i::before{content:"";display:block;height:100%;width:var(--w);background:#e8a36f;border-radius:99px}
.jy-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.jy-act button,.jy-fp button,.tp-adopt{font:inherit;font-weight:700;font-size:15px;border-radius:99px;padding:9px 16px;min-height:44px;cursor:pointer;border:1.5px solid #a5431a;background:#fff;color:#a5431a}
.jy-act .pri,.jy-fp .pri,.tp-adopt{background:#a5431a;color:#fff}
.jy-act button:disabled{opacity:.55;cursor:default}
.jy-msg{font-size:14px;color:#245c2a;margin:8px 0 0}
.jy-msg:empty{display:none}
.jy-note{color:#6b625a;font-size:13.5px;margin:10px 0 0;line-height:1.5}
.jy-fp{margin-top:12px;border-top:1px dashed #e6cfb2;padding-top:12px}
.jy-fp>p{margin:0 0 10px;color:#4a3a2e;line-height:1.55;font-size:14.5px}
.jy-fp label.ck{display:flex;gap:10px;align-items:flex-start;margin:0 0 8px;font-size:15px;cursor:pointer}
.jy-fp label.ck input{width:20px;height:20px;margin-top:2px;flex:none;accent-color:#a5431a}
.jy-fp .nm{display:flex;flex-direction:column;gap:4px;margin:4px 0 10px;font-size:14px;color:#4a3a2e}
.jy-fp .nm input,.jy-fp .out input{font:inherit;font-size:16px;padding:9px 12px;border:1px solid #d9b48a;border-radius:12px;background:#fff;color:#3a2a22;width:100%;box-sizing:border-box}
.jy-fp h4{margin:10px 0 6px;font-size:15px}
.jy-ents{max-height:300px;overflow:auto;border:1px solid #f0d9c3;border-radius:12px;padding:4px 10px;background:#fffdf8}
.jy-ents label{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #f6e8d8;cursor:pointer;font-size:14px}
.jy-ents label:last-child{border-bottom:0}
.jy-ents input{width:20px;height:20px;flex:none;margin-top:2px;accent-color:#a5431a}
.jy-ents small{color:#6b625a;font-size:13px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.jy-ents-a{display:flex;gap:14px;margin:6px 0 0}
.jy-fp .jy-ents-a button{border:0;background:none;color:#a5431a;text-decoration:underline;padding:4px 0;min-height:32px;font-weight:600;font-size:14px}
.jy-fp .out{margin-top:10px;display:flex;flex-direction:column;gap:8px}
.jy-fp .bt{display:flex;gap:8px;flex-wrap:wrap}
.jy-warn{color:#8a4a00;background:#fff4d6;border-radius:10px;padding:7px 10px;font-size:13.5px;margin:0}
#jy-follow{position:fixed;inset:0;z-index:100002;overflow:auto;background:#fdf6ec;color:#3a2a22;direction:rtl;-webkit-overflow-scrolling:touch;outline:0}
#jy-follow .fw{max-width:720px;margin:0 auto;padding:18px 16px 40px}
#jy-follow .k{color:#a5431a;font-weight:700;font-size:13.5px}
#jy-follow h1{margin:4px 0 8px;font-size:26px;line-height:1.2}
#jy-follow .snap{background:#fff4d6;color:#5a4000;border-radius:12px;padding:9px 12px;font-size:14px;line-height:1.5;margin:0 0 14px}
#jy-follow .last{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid #ecd9c2;border-radius:16px;padding:12px 14px;margin:0 0 12px}
#jy-follow .last .pin{flex:none;width:44px;height:44px;border-radius:50%;background:#fbefe4;display:flex;align-items:center;justify-content:center;font-size:22px}
#jy-follow .last b{display:block;font-size:19px}#jy-follow .last span{color:#6b625a;font-size:14px}
#jy-follow .mini{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}
#jy-follow h2{font-size:19px;margin:18px 0 8px}
#jy-follow .post{background:#fff;border:1px solid #ecd9c2;border-radius:14px;padding:12px 14px;margin:0 0 8px}
#jy-follow .post h3{margin:0 0 6px;font-size:15px;color:#a5431a}
#jy-follow .post p{margin:0;white-space:pre-wrap;line-height:1.6;overflow-wrap:anywhere}
#jy-follow .foot{margin-top:20px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
#jy-follow .foot button{font:inherit;font-weight:700;font-size:15px;border:1.5px solid #a5431a;background:#fff;color:#a5431a;border-radius:99px;padding:9px 18px;min-height:44px;cursor:pointer}
#jy-follow .foot small{color:#6b625a;font-size:13px;line-height:1.5}
#jy-follow .wait{color:#6b625a;padding:20px 0}
.tp-box{margin:6px 0 14px;background:#fff8ee;border:1.5px dashed #e8b98a;border-radius:16px;padding:0 14px}
.tp-box>summary{cursor:pointer;list-style:none;padding:12px 0;display:flex;flex-direction:column;gap:2px}
.tp-box>summary::-webkit-details-marker{display:none}
.tp-box>summary b{font-size:17px;color:#a5431a}.tp-box>summary span{font-size:13.5px;color:#6b5a48}
.tp-list{display:grid;gap:10px;padding:0 0 12px}
@media (min-width:700px){.tp-list{grid-template-columns:1fr 1fr}}
.tp-c{background:#fff;border:1px solid #ecd9c2;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.tp-c h4{margin:0;font-size:16.5px;color:#3a2a22}
.tp-c p{margin:0;font-size:14px;color:#5a4a3e;line-height:1.5}
.tp-c ol{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:4px 0;font-size:14px}
.tp-c ol li{white-space:nowrap}
.tp-c ol li:not(:last-child)::after{content:"←";color:#c08a5a;margin:0 6px}
.tp-c ol li small{color:#8a6a55}
.tp-c .tp-m{font-size:13px;color:#2e6b48;font-weight:600}
.tp-adopt{align-self:flex-start;margin-top:4px}
.tp-done{color:#245c2a;font-size:14.5px;font-weight:600;background:#eaf6ec;border-radius:10px;padding:8px 12px;margin:0 0 12px}
@media (max-width:420px){.jy-t b{font-size:22px}.jy-grid{gap:6px}.jy-t{padding:9px 4px}}`;
  document.head.appendChild(css);

  // ======================= (2) route map in the journal =======================
  const J = { sig: "", busy: 0 };
  const jMode = has => { const m = LS.get("gdJyMode"); return m === "route" || m === "places" ? m : has ? "route" : "places"; };
  async function journalRoute() {
    const sec = document.querySelector(".jm-sec"); if (!sec) return;
    const S = stops(), mapped = S.filter(s => s.p);
    let tog = sec.querySelector(".jy-tog"), box = sec.querySelector(".jy-box");
    if (!tog) {
      tog = document.createElement("div"); tog.className = "jy-tog"; tog.setAttribute("role", "group"); tog.setAttribute("aria-label", "איזו מפה להראות");
      tog.innerHTML = `<button type="button" data-m="route">🧭 המסלול שלכם</button><button type="button" data-m="places">📍 כל היעדים</button>`;
      (sec.querySelector(".jm-hint") || sec.firstElementChild).after(tog);
      box = document.createElement("div"); box.className = "jy-box";
      (sec.querySelector(".jm-mapbox") || tog).after(box);
      tog.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b) return; LS.set("gdJyMode", b.dataset.m); if (box._jyStop) box._jyStop(); J.setMode(); });
      box.addEventListener("click", e => {
        if (e.target.closest(".jy-play")) { play(box, J.S || [], e.target.closest(".jy-play")); return; }
        // journal.js opens the place itself (its click handler reads data-k); here only scroll to it
        const li = e.target.closest(".jy-list li[data-k]"); if (li) { setTimeout(() => sec.querySelector(".jm-blog")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80); }
      });
    }
    J.setMode = () => { const m = jMode(J.mapped >= 2); sec.classList.toggle("jy-route", m === "route"); tog.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === m))); };
    J.mapped = mapped.length; J.setMode();
    if (box._jyStop || J.busy) return;
    J.busy = 1;
    let by = new Map(); try { by = await photos(); } catch (e) {} finally { J.busy = 0; }
    const ph = placePhotos(S, by), sig = JSON.stringify([S.map(s => [s.name, s.a, s.z, s.bn]), [...ph].map(([n, r]) => n + r.id), !!window.__jmSvg, innerWidth > 520]);
    if (sig === J.sig && box.firstChild) return;
    J.sig = sig; J.S = S;
    if (!S.length) { box.innerHTML = `<div class="jy-empty"><b>עוד אין מסלול להראות</b>כשתוסיפו ב״הטיול שלכם״ לינות עם תאריכים, או תכתבו ביומן איפה הייתם בכל יום, המסלול יצטייר כאן לפי הסדר, עם תמונה מכל מקום. אחר כך אפשר לנגן אותו מההתחלה.</div>`; return; }
    const st = stats(S), off = S.filter(s => !s.p).map(s => s.name).filter((n, i, a) => a.indexOf(n) === i);
    box.innerHTML = (mapped.length ? routeMap(S, { photos: ph, ratio: innerWidth > 520 ? 1.6 : 1.1, px: box.clientWidth || sec.clientWidth }) : "") +
      `<div class="jy-row">${mapped.length >= 2 ? `<button type="button" class="jy-play" aria-pressed="false">▶ לנגן את המסלול</button>` : ""}<span class="jy-sum">${num(S.length, "עצירה אחת", "עצירות")} · ${esc(span(st.start, st.end))}${st.km > 30 ? " · כ־" + fmtN(Math.round(st.km / 10) * 10) + " ק״מ" : ""}</span></div>` +
      listHtml(S) + (off.length ? `<p class="jy-free">לא על המפה (המקום לא מופיע במדריך): ${off.map(esc).join(", ")}</p>` : "");
  }

  // ======================= (3) stats card + "day N" line in "הטיול שלכם" =======================
  const C3 = { sig: "", busy: 0, pc: 0, ents: 0 };
  function dayLine(my, st) {
    let el = my.querySelector(".jy-day");
    if (!st) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.className = "jy-day"; el.setAttribute("role", "status"); }
    // at the top: first thing in the trip's tab box (loose children of #mytrip are tidied into "all bookings" by the trip tabs)
    const mt = my.querySelector(":scope > .mt-box"), h2 = my.querySelector(":scope > h2");
    if (mt) { if (mt.firstElementChild !== el) mt.prepend(el); } else if (h2) { if (h2.nextElementSibling !== el) h2.after(el); } else if (my.firstElementChild !== el) my.prepend(el);
    let h;
    if (st.before) { el.classList.add("pre"); h = `<b>✈️ עוד ${st.before === 1 ? "יום אחד" : fmtN(st.before) + " ימים"} לטיול</b><span>${fmtN(st.total)} ימים מתוכננים, מ־${esc(dmy(st.start))}</span>`; }
    else if (st.after) { el.classList.remove("pre"); h = `<b>🧳 ${fmtN(st.total)} ימים בטיול</b><span>${esc(dmy(st.start))} – ${esc(dmy(st.end))}</span>`; }
    else { el.classList.remove("pre"); h = `<b>🌏 יום ${fmtN(st.sofar)} בטיול</b><span>מתוך ${fmtN(st.total)} ימים שמתוכננים עד עכשיו</span>`; }
    if (el.innerHTML !== h) el.innerHTML = h;
  }
  async function statsCard() {
    const my = document.getElementById("mytrip"); if (!my) return;
    let card = my.querySelector(".jy-stats");
    if (!card) {
      card = document.createElement("div"); card.className = "jy-stats"; card.setAttribute("role", "region"); card.setAttribute("aria-label", "הטיול במספרים");
      card.addEventListener("click", e => {
        if (e.target.closest(".jy-share")) return sharePng(card);
        if (e.target.closest(".jy-fam")) return famPanel(card);
        famClick(card, e);
      });
      card.addEventListener("change", e => { if (e.target.closest(".jy-fp")) famDirty(card); });
      card.addEventListener("input", e => { if (e.target.closest(".jy-fp")) famDirty(card); });
    }
    // in the trip tabs: in "המסלול", above the list of places; without the tabs: under the stops
    const pane = my.querySelector('.mt-pane[data-p="route"]');
    if (pane) { const ref = pane.querySelector(":scope > #mt-rl") || pane.querySelector(":scope > #mt-bk"); if (card.parentElement !== pane || (ref && card.nextElementSibling !== ref)) ref ? pane.insertBefore(card, ref) : pane.appendChild(card); }
    else if (!card.parentElement) { const at = my.querySelector(".my-route") || my.querySelector(".my-lead"); if (at) at.after(card); else my.prepend(card); }
    if (C3.busy) return; C3.busy = 1;
    let by = new Map(); try { by = await photos(); } catch (e) {} finally { C3.busy = 0; }
    const S = stops(), st = stats(S), ents = readJ().filter(e => pd(e.date) && (String(e.text || "").trim() || String(e.place || "").trim())).length, pc = photoCount(by);
    dayLine(my, st);
    const sig = JSON.stringify([S.map(s => [s.name, s.a, s.z, s.bn, s.cn]), ents, pc, today()]);
    if (sig === C3.sig && card.querySelector(".jy-sh")) return;
    C3.sig = sig; C3.pc = pc; C3.ents = ents; C3.S = S;
    const keepFp = card.querySelector(".jy-fp");
    if (!st && !ents) {
      card.innerHTML = `<div class="jy-sh"><b>הטיול במספרים</b></div><p class="jy-note" style="margin:0">כשתוסיפו לינות עם תאריכים, או תכתבו ביומן איפה הייתם, יופיעו כאן הימים, המדינות, היעדים, הקילומטרים והתמונות. אפשר יהיה לשתף את זה כתמונה, ולשלוח למשפחה קישור לצפייה.</p>`;
      return;
    }
    const t = (b, l) => `<div class="jy-t"><b>${b}</b><span>${l}</span></div>`;
    const daysT = !st ? t("–", "ימים") : st.before ? t(fmtN(st.total), "ימים מתוכננים") : st.sofar < st.total ? t(`${fmtN(st.sofar)}<small> / ${fmtN(st.total)}</small>`, "ימים בטיול") : t(fmtN(st.total), "ימים בטיול");
    const mx = st && st.top.length ? st.top[0].n : 1;
    card.innerHTML = `<div class="jy-sh"><b>הטיול במספרים</b>${st ? `<small>${esc(dmy(st.start))} – ${esc(dmy(st.end))}</small>` : ""}</div>
<div class="jy-grid">${daysT}${t(st ? fmtN(st.countries) : "–", st && st.countries === 1 ? "מדינה" : "מדינות")}${t(st ? fmtN(st.dests) : "–", st && st.dests === 1 ? "יעד" : "יעדים")}${t(st && st.km > 0 ? fmtN(Math.round(st.km / 10) * 10) : "–", "ק״מ בערך, בקו אווירי")}${t(fmtN(ents), "ימים ביומן")}${t(fmtN(pc), "תמונות")}</div>
${st && st.top.length ? `<div class="jy-top"><p>איפה הכי הרבה זמן</p>${st.top.map(o => `<div class="jy-bar" style="--w:${Math.max(8, Math.round(o.n / mx * 100))}%"><b>${esc(o.name)}</b><span>${esc(topTxt(o))}</span><i></i></div>`).join("")}</div>` : ""}
<div class="jy-act"><button type="button" class="pri jy-share">📤 לשתף כתמונה</button><button type="button" class="jy-fam" aria-expanded="false">👪 קישור למשפחה</button></div><p class="jy-msg" aria-live="polite"></p>`;
    if (keepFp) { card.appendChild(keepFp); card.querySelector(".jy-fam").setAttribute("aria-expanded", "true"); }
  }

  // the card as a picture (1080×1350) to share or download
  const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const fit = (x, s, max) => { if (x.measureText(s).width <= max) return s; while (s.length > 1 && x.measureText(s + "…").width > max) s = s.slice(0, -1); return s + "…"; };
  async function drawPng(S) {
    const st = stats(S) || { total: 0, sofar: 0, countries: 0, dests: 0, km: 0, top: [], before: 0 };
    try { await Promise.all(["700 72px fb", "400 34px fb", "800 84px fb"].map(f => document.fonts.load(f))); } catch (e) {}
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.direction = "rtl"; x.textAlign = "right"; x.textBaseline = "alphabetic";
    x.fillStyle = "#fdf6ec"; x.fillRect(0, 0, W, H);
    rr(x, 40, 40, 1000, 270, 36); x.fillStyle = "#bb4f1d"; x.fill();
    x.fillStyle = "#fff"; x.font = "700 72px fb, sans-serif"; x.fillText("הטיול במספרים", 990, 135);
    x.fillStyle = "#ffe7cc"; x.font = "400 38px fb, sans-serif"; if (st.start) x.fillText(`${dmy(st.start)} – ${dmy(st.end)}`, 990, 195);
    const names = S.map(s => s.name).filter((n, i, a) => n !== a[i - 1]);
    x.fillStyle = "#fff"; x.font = "400 34px fb, sans-serif"; x.fillText(fit(x, names.join(" ← "), 940), 990, 260);
    const tiles = [
      [st.before ? fmtN(st.total) : st.sofar < st.total ? `${fmtN(st.sofar)} / ${fmtN(st.total)}` : fmtN(st.total), st.before ? "ימים מתוכננים" : "ימים בטיול"],
      [fmtN(st.countries), st.countries === 1 ? "מדינה" : "מדינות"], [fmtN(st.dests), st.dests === 1 ? "יעד" : "יעדים"],
      [st.km > 0 ? "כ־" + fmtN(Math.round(st.km / 10) * 10) : "–", "ק״מ בקו אווירי"], [fmtN(C3.ents || 0), "ימים ביומן"], [fmtN(C3.pc || 0), "תמונות"]];
    tiles.forEach(([b, l], i) => {
      const col = i % 2, row = Math.floor(i / 2), X = col ? 40 : 555, Y = 345 + row * 220;
      rr(x, X, Y, 485, 195, 30); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = "#ecd9c2"; x.lineWidth = 3; x.stroke();
      x.fillStyle = "#a5431a"; x.font = "800 84px fb, sans-serif"; x.fillText(fit(x, b, 430), X + 450, Y + 108);
      x.fillStyle = "#6b5a4a"; x.font = "400 36px fb, sans-serif"; x.fillText(l, X + 450, Y + 160);
    });
    let y = 1040;
    if (st.top.length) {
      x.fillStyle = "#3a2a22"; x.font = "700 40px fb, sans-serif"; x.fillText("איפה הכי הרבה זמן", 1040, y); y += 58;
      const mx = st.top[0].n;
      st.top.forEach(o => { x.fillStyle = "#3a2a22"; x.font = "400 34px fb, sans-serif"; x.fillText(fit(x, `${o.name} · ${topTxt(o)}`, 1000), 1040, y);
        rr(x, 40, y + 14, 1000, 16, 8); x.fillStyle = "#f6e5d3"; x.fill(); const w = Math.max(60, 1000 * o.n / mx); rr(x, 1040 - w, y + 14, w, 16, 8); x.fillStyle = "#e8a36f"; x.fill(); y += 70; });
    }
    x.textAlign = "center"; x.fillStyle = "#a5431a"; x.font = "700 30px fb, sans-serif"; x.fillText("המזרח שלנו", W / 2, 1320);
    return new Promise(res => c.toBlob(b => res(b), "image/png"));
  }
  async function sharePng(card) {
    const msg = card.querySelector(".jy-msg"), btn = card.querySelector(".jy-share"); btn.disabled = true; msg.textContent = "מכינים את התמונה…";
    try {
      const blob = await drawPng(C3.S || stops()); if (!blob) throw new Error("png");
      const f = new File([blob], "hatiyul-bemisparim.png", { type: "image/png" });
      window.__jyLastPng = blob;
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: "הטיול במספרים" }); msg.textContent = ""; } catch (e) { msg.textContent = e && e.name === "AbortError" ? "" : "השיתוף לא הצליח. אפשר לנסות שוב."; }
      } else {
        const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        msg.textContent = "התמונה ירדה למכשיר ✓ אפשר לשלוח אותה מהגלריה או מהקבצים.";
      }
    } catch (e) { msg.textContent = "לא הצלחנו להכין את התמונה. אפשר לנסות שוב."; } finally { btn.disabled = false; }
  }

  // ======================= (4) family link =======================
  const b64u = u8 => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const ub64 = s => { const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const pipe = async (u8, T) => new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(T)).arrayBuffer());
  async function pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)); if (window.CompressionStream) { try { return "1" + b64u(await pipe(u, new CompressionStream("deflate-raw"))); } catch (e) {} } return "0" + b64u(u); }
  async function unpack(s) { const k = s[0], u = ub64(s.slice(1)); const raw = k === "1" ? await pipe(u, new DecompressionStream("deflate-raw")) : u; return JSON.parse(new TextDecoder().decode(raw)); }
  const lastIdx = (S, t) => { let li = -1; S.forEach((s, i) => { if (s.a <= t) li = i; }); return li; };

  function famPanel(card) {
    const b = card.querySelector(".jy-fam"), old = card.querySelector(".jy-fp");
    if (old) { old.remove(); b.setAttribute("aria-expanded", "false"); return; }
    const S = stops(), t = today(), fut = S.some(s => s.a > t);
    const E = readJ().filter(e => pd(e.date) && String(e.text || "").trim()).sort((a, c) => a.date < c.date ? 1 : a.date > c.date ? -1 : 0);
    const fp = document.createElement("div"); fp.className = "jy-fp";
    fp.innerHTML = `<p>הקישור מראה רק את מה שתסמנו כאן: המסלול והתאריכים, המקום האחרון, וימים מהיומן שתבחרו. בלי תמונות, ובלי מיקום חי. זו תמונת מצב של היום, וכשתרצו לעדכן, פשוט שולחים קישור חדש.</p>
<label class="ck"><input type="checkbox" data-o="route" checked><span>המסלול עד היום, עם התאריכים</span></label>
${fut ? `<label class="ck"><input type="checkbox" data-o="future"><span>גם הלינות שכבר הוזמנו קדימה</span></label>` : ""}
<label class="ck"><input type="checkbox" data-o="last" checked><span>המקום האחרון שהייתם בו</span></label>
<label class="nm">שם שיופיע בכותרת (לא חובה)<input type="text" maxlength="40" data-o="name" placeholder="למשל: נועה ועידו" autocomplete="off"></label>
<h4>ימים מהיומן לשתף${E.length ? "" : " <small>(עוד אין ימים עם טקסט ביומן)</small>"}</h4>
${E.length ? `<div class="jy-ents">${E.map(e => `<label><input type="checkbox" data-e="${esc(e.id)}"><span><b>${esc(dm(e.date))}${e.place ? " · " + esc(e.place) : ""}</b><small>${esc(String(e.text).trim().slice(0, 140))}</small></span></label>`).join("")}</div>
<div class="jy-ents-a"><button type="button" data-all="1">לסמן הכול</button><button type="button" data-all="0">לנקות</button></div>` : ""}
<div class="bt" style="margin-top:12px"><button type="button" class="pri jy-mk">ליצור קישור</button></div><div class="out" hidden></div>`;
    card.appendChild(fp); b.setAttribute("aria-expanded", "true");
    fp.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function famDirty(card) { const o = card.querySelector(".jy-fp .out"); if (o && !o.hidden) { o.hidden = true; o.innerHTML = ""; delete o.dataset.url; } }
  function famSnapshot(fp) {
    const on = k => { const i = fp.querySelector(`[data-o="${k}"]`); return !!(i && i.checked); };
    const t = today(), all = stops(), S = on("future") ? all : all.filter(s => s.a <= t);
    const ticked = new Set([...fp.querySelectorAll("[data-e]:checked")].map(i => i.dataset.e));
    const E = readJ().filter(e => ticked.has(e.id)).sort((a, b) => a.date < b.date ? -1 : 1).map(e => [e.date, String(e.place || "").slice(0, 60), String(e.text || "").slice(0, 3000)]);
    const o = { v: 1, d: t, n: String(fp.querySelector('[data-o="name"]').value || "").trim().slice(0, 40) };
    if (on("route") && S.length) o.s = S.map(s => [s.name, s.a, s.z, s.bn, s.days.length, s.cn || "", s.p ? Math.round(s.p.x * 10) / 10 : null, s.p ? Math.round(s.p.y * 10) / 10 : null]);
    if (on("last")) { const li = lastIdx(all, t); if (li >= 0) { const s = all[li]; o.l = [s.name, s.a, s.cn || ""]; } }
    if (E.length) o.e = E;
    return o;
  }
  const famBase = () => /^https?:$/.test(location.protocol) ? location.origin + location.pathname : location.href.split("#")[0];
  async function famClick(card, e) {
    const fp = card.querySelector(".jy-fp"); if (!fp || !fp.contains(e.target)) return;
    const all = e.target.closest("[data-all]"); if (all) { fp.querySelectorAll("[data-e]").forEach(i => { i.checked = all.dataset.all === "1"; }); famDirty(card); return; }
    const out = fp.querySelector(".out");
    if (e.target.closest(".jy-mk")) {
      const o = famSnapshot(fp);
      if (!o.s && !o.l && !o.e) { out.hidden = false; out.innerHTML = `<p class="jy-warn">לא סימנתם כלום לשתף. מסמנים לפחות דבר אחד.</p>`; return; }
      const url = famBase() + "#follow=" + await pack(o); out.dataset.url = url;
      out.hidden = false;
      out.innerHTML = `<input type="text" readonly value="${esc(url)}" aria-label="הקישור למשפחה" dir="ltr"><div class="bt">${navigator.share ? `<button type="button" class="pri jy-send">📨 לשלוח</button>` : ""}<button type="button" class="${navigator.share ? "" : "pri "}jy-copy">להעתיק</button><button type="button" class="jy-see">לראות איך זה נראה</button></div>
${url.length > 30000 ? `<p class="jy-warn">הקישור ארוך מאוד (${fmtN(url.length)} תווים), וחלק מהאפליקציות עלולות לקצר אותו. כדאי לסמן פחות ימים מהיומן.</p>` : ""}<p class="jy-note" style="margin:0">מי שפותח את הקישור רואה רק את מה שסימנתם, נכון להיום. הקישור לא מתעדכן לבד.</p>`;
      return;
    }
    const url = out && out.dataset.url; if (!url) return;
    if (e.target.closest(".jy-send")) { try { await navigator.share({ title: "הטיול", text: "ככה נראה הטיול עד עכשיו:", url }); } catch (er) {} return; }
    if (e.target.closest(".jy-copy")) { let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch (er) { const i = out.querySelector("input"); i.select(); try { ok = document.execCommand("copy"); } catch (x) {} }
      const m = card.querySelector(".jy-msg"); if (m) m.textContent = ok ? "הקישור הועתק ✓ אפשר להדביק אותו בוואטסאפ." : "לא הצלחנו להעתיק. לוחצים על הקישור ומעתיקים ידנית."; return; }
    if (e.target.closest(".jy-see")) { window.open(url, "_blank", "noopener"); }
  }

  // the family view: opened from index.html#follow=..., read-only, on top of the site; nothing of it is saved on the visitor's phone
  async function followView() {
    const h = location.hash; if (!/^#follow=[01][A-Za-z0-9_-]+$/.test(h)) return false;
    let ov = document.getElementById("jy-follow");
    if (!ov) { ov = document.createElement("div"); ov.id = "jy-follow"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "מעקב אחרי הטיול"); ov.tabIndex = -1; document.body.appendChild(ov); }
    document.documentElement.style.overflow = "hidden";
    ov.innerHTML = `<div class="fw"><p class="wait">פותחים את הטיול…</p></div>`;
    let o; try { o = await unpack(h.slice(8)); if (!o || o.v !== 1) throw 0; } catch (e) {
      ov.innerHTML = `<div class="fw"><div class="k">המזרח שלנו · מעקב</div><h1>הקישור לא נפתח</h1><p class="snap">נראה שהקישור נקטע בדרך. אפשר לבקש ממי ששלח אותו לשלוח קישור חדש.</p><div class="foot"><button type="button" class="jy-close">למדריך</button></div></div>`;
      ov.querySelector(".jy-close").onclick = closeFollow; return true;
    }
    const S = (Array.isArray(o.s) ? o.s : []).filter(a => Array.isArray(a) && pd(a[1])).map(a => ({ name: String(a[0]), a: a[1], z: pd(a[2]) ? a[2] : a[1], bn: +a[3] || 0, days: new Array(Math.min(400, +a[4] || 0)).fill(""), cn: String(a[5] || ""), p: a[6] != null && isFinite(a[6]) && isFinite(a[7]) ? { x: +a[6], y: +a[7], n: String(a[0]) } : null }));
    const st = stats(S), who = String(o.n || "").trim(), L = Array.isArray(o.l) ? o.l : null, E = (Array.isArray(o.e) ? o.e : []).filter(Array.isArray);
    const draw = () => {
      const mapped = S.filter(s => s.p).length;
      ov.innerHTML = `<div class="fw"><div class="k">המזרח שלנו · מעקב משפחתי</div><h1>${who ? "הטיול של " + esc(who) : "הטיול"}</h1>
<p class="snap">📸 תמונת מצב מ־${esc(dmy(o.d))}. זה לא מיקום חי: הקישור מראה רק את מה ששלחו לכם, וכשיהיה עדכון יישלח קישור חדש.</p>
${L ? `<div class="last"><span class="pin" aria-hidden="true">📍</span><div><span>המקום האחרון</span><b>${esc(L[0])}</b><span>מ־${esc(dmy(L[1]))}${L[2] ? " · " + esc(L[2]) : ""}</span></div></div>` : ""}
${st ? `<div class="mini"><div class="jy-t"><b>${fmtN(st.total)}</b><span>ימים</span></div><div class="jy-t"><b>${fmtN(st.countries)}</b><span>${st.countries === 1 ? "מדינה" : "מדינות"}</span></div><div class="jy-t"><b>${fmtN(st.dests)}</b><span>${st.dests === 1 ? "יעד" : "יעדים"}</span></div></div>` : ""}
${S.length ? `<h2>המסלול</h2><div class="jy-box">${mapped ? routeMap(S, { ratio: innerWidth > 520 ? 1.6 : 1.1, px: Math.min(innerWidth, 720) - 32 }) || `<p class="wait">טוענים את המפה…</p>` : ""}${mapped >= 2 && window.__jmSvg ? `<div class="jy-row"><button type="button" class="jy-play" aria-pressed="false">▶ לנגן את המסלול</button></div>` : ""}${listHtml(S)}</div>` : ""}
${E.length ? `<h2>מהיומן</h2>${E.map(e => `<article class="post"><h3>${esc(dmy(e[0]))}${e[1] ? " · " + esc(e[1]) : ""}</h3><p>${esc(e[2])}</p></article>`).join("")}` : ""}
<div class="foot"><button type="button" class="jy-close">לסגור ולעבור למדריך</button><small>המדריך עצמו פתוח לכולם. שום דבר מהקישור לא נשמר אצלכם.</small></div></div>`;
      ov.querySelector(".jy-close").onclick = closeFollow;
      const box = ov.querySelector(".jy-box"); if (box) box.addEventListener("click", e => { const b = e.target.closest(".jy-play"); if (b) play(box, S, b); });
    };
    draw();
    // the base map comes with the rest of the site; draw again once it is there
    if (!window.__jmSvg && S.some(s => s.p)) { let n = 0; const w = setInterval(() => { if (window.__jmSvg || ++n > 150) { clearInterval(w); if (window.__jmSvg && document.getElementById("jy-follow")) draw(); } }, 200); }
    ov.focus({ preventScroll: true });
    return true;
  }
  function closeFollow() { const ov = document.getElementById("jy-follow"); if (ov) ov.remove(); document.documentElement.style.overflow = ""; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
  addEventListener("hashchange", () => { if (/^#follow=/.test(location.hash)) followView(); });

  // ======================= (5) ready-made routes =======================
  // Only destinations of the guide, in the route builder's own format (gdPlan: countries, days, start, ❤️/👍/✖️ per place, direction).
  // The builder then shares out the nights from each place's range on the site (f5t.js checks that nothing is dropped).
  const TPL = [
    { id: "th14", t: "שבועיים בתאילנד", c: "תאילנד", d: 14, love: [], ok: ["בנגקוק", "צ׳יאנג מאי", "פאי", "קו פנגן"], why: "עיר גדולה, הצפון הירוק והרגוע, וסיום באי. מסלול טוב לפעם ראשונה במזרח.", m: "הכי נעים בנובמבר–פברואר" },
    { id: "vn21", t: "3 שבועות בווייטנאם מצפון לדרום", c: "וייטנאם", d: 21, rev: false, love: [], ok: ["האנוי", "הא ג׳יאנג", "נין בין", "הואה", "הוי אן", "הו צ׳י מין", "פו קווק"], why: "הרים בצפון, נופי הנהר בנין בין, העיר העתיקה בהוי אן, וסיום בחוף בפו קווק.", m: "מרץ–אפריל נוחים לכל האורך" },
    { id: "lk14", t: "שבועיים בסרי לנקה", c: "סרי לנקה", d: 14, love: ["אלה", "מיריסה / גאל"], ok: ["קנדי", "קולומבו"], why: "קנדי והמקדשים, הדרך לאלה בין מטעי התה, ושבוע של חוף בדרום.", m: "הכי טוב בדצמבר–מרץ" },
    { id: "jp10", t: "10 ימים ביפן", c: "יפן", d: 10, love: [], ok: ["טוקיו", "קיוטו", "אוסקה"], why: "טוקיו, קיוטו ואוסקה ברכבת המהירה. נארה והקונה נכנסות כטיולי יום.", m: "הכי יפה באביב ובסתיו" },
    { id: "in30", t: "חודש בהודו בחורף", c: "הודו", d: 30, months: [11, 12, 1, 2], love: ["רישיקש", "צפון גואה – ארמבול", "המפי"], ok: ["דלהי", "פושקר", "אודייפור", "ורנאסי", "גוקרנה"], why: "בלי ההרים הקרים בצפון: רישיקש, ראג׳סטאן, ורנאסי, ואז החוף בגואה, גוקרנה והמפי.", m: "לנובמבר–פברואר" },
  ];
  const tpValid = T => { const P = window.__PLAN; if (!P || !P.C || !P.C[T.c]) return false; const names = P.C[T.c].stops.map(s => s[0]); return [...T.love, ...T.ok].every(n => names.includes(n)); };
  const tpOrder = T => { const P = window.__PLAN, s = P.C[T.c].stops.map(x => x[0]).filter(n => T.love.includes(n) || T.ok.includes(n)); return T.rev ? s.reverse() : s; };
  function tpHtml() {
    const L = TPL.filter(tpValid); if (!L.length) return "";
    const N = (window.__PLAN && window.__PLAN.NIGHTS) || {};
    return `<details class="tp-box"><summary><b>🧭 מסלולים מוכנים לאימוץ</b><span>${L.map(T => esc(T.c)).join(" · ")} · לוחצים כדי לראות. אפשר לטעון מסלול ולשנות בו הכול</span></summary><div class="tp-list">${L.map(T =>
      `<article class="tp-c" data-t="${T.id}"><h4>${esc(T.t)}</h4><p>${esc(T.why)}</p><ol>${tpOrder(T).map(n => `<li>${esc(n)}${T.love.includes(n) ? " ❤️" : ""}${N[n] ? ` <small>(${N[n][0] === N[n][1] ? N[n][0] : N[n][0] + "–" + N[n][1]})</small>` : ""}</li>`).join("")}</ol><span class="tp-m">📅 ${esc(T.m)} · ${T.d} ימים</span><button type="button" class="tp-adopt" data-t="${T.id}">לאמץ את המסלול</button></article>`).join("")}</div><p class="jy-note" style="margin:0 0 12px">בסוגריים: כמה לילות המדריך ממליץ בכל מקום. אחרי הטעינה הלילות מתחלקים לפי מספר הימים, ואפשר לשנות הכול: תאריך, ימים, ❤️ ו־✖️.</p></details>`;
  }
  function tpAdopt(id) {
    const T = TPL.find(x => x.id === id), P = window.__PLAN; if (!T || !tpValid(T)) return;
    let old = null; try { old = JSON.parse(LS.get("gdPlan")); } catch (e) {}
    const has = old && ((old.v && Object.keys(old.v).length) || (Array.isArray(old.c) && (old.c.length !== 1 || old.c[0] !== "תאילנד")) || (+old.d && +old.d !== 21));
    if (has && !confirm(`לטעון את ״${T.t}״? המסלול שבניתם ב״בונים מסלול״ יוחלף בו.`)) return;
    const v = {}; P.C[T.c].stops.forEach(([n]) => { v[n] = T.love.includes(n) ? "love" : T.ok.includes(n) ? "ok" : "skip"; });
    const t0 = new Date(); t0.setHours(12, 0, 0, 0);
    let s = old && pd(old.s) && old.s > today() ? old.s : iso(addD(t0, 14));
    if (T.months && !T.months.includes(pd(s).getMonth() + 1)) { const d = pd(s); d.setDate(1); for (let i = 0; i < 12 && !T.months.includes(d.getMonth() + 1); i++) d.setMonth(d.getMonth() + 1); s = iso(d); }
    const st = { c: [T.c], d: T.d, s, v, y: old && Array.isArray(old.y) ? old.y : [], rev: T.rev === false ? { [T.c]: false } : T.rev ? { [T.c]: true } : {} };
    LS.set("gdPlan", JSON.stringify(st));
    if (/^#?r1-/.test(location.hash)) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    const sec = document.getElementById("plan"); if (sec) sec.remove();
    // plan.js mounts "בונים מסלול" again by itself (its observer), now with the new route
    let n = 0; const w = setInterval(() => { const p = document.getElementById("plan"); if (p && p.querySelector(".pl-sum")) { clearInterval(w); ensureTpl();
      const msg = document.createElement("p"); msg.className = "tp-done"; msg.setAttribute("role", "status"); msg.textContent = `״${T.t}״ נטען ✓ למטה המסלול עם הלילות והתאריכים. אפשר לשנות כל דבר.`;
      (p.querySelector(".tp-box") || p.querySelector("h2")).after(msg);
      setTimeout(() => (p.querySelector(".rb-h") || p).scrollIntoView({ behavior: "smooth", block: "start" }), 150); }
      else if (++n > 60) clearInterval(w); }, 100);
  }
  function ensureTpl() {
    const p = document.getElementById("plan"); if (!p || p.querySelector(".tp-box") || !window.__PLAN) return;
    const h = tpHtml(); if (!h) return;
    const w = document.createElement("div"); w.innerHTML = h; const box = w.firstElementChild;
    (p.querySelector(".lead") || p.querySelector("h2")).after(box);
    box.addEventListener("click", e => { const b = e.target.closest(".tp-adopt"); if (b) tpAdopt(b.dataset.t); });
  }
  window.__jy = { stops, stats, pack, unpack, drawPng, TPL, tpAdopt, routeMap, km, ll };

  // ---------- run ----------
  let q = 0, last = 0;
  const run = () => { q = 0; last = Date.now(); try { journalRoute(); } catch (e) { console.warn("jy route", e); } try { statsCard(); } catch (e) { console.warn("jy stats", e); } try { ensureTpl(); } catch (e) { console.warn("jy tpl", e); } };
  const later = () => { if (q) return; q = setTimeout(run, Math.max(250, 700 - (Date.now() - last))); };
  const mine = n => n && n.closest && n.closest(".jy-box,.jy-stats,.jy-day,.tp-box,#jy-follow,.jy-tog");
  const start = () => {
    followView();
    new MutationObserver(ms => { if (ms.every(m => mine(m.target))) return; later(); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("input", e => { if (e.target.closest && e.target.closest(".gd-entry")) { clearTimeout(q); q = 0; setTimeout(later, 900); } }, true);
    let pw = innerWidth; addEventListener("resize", () => { if (Math.abs(innerWidth - pw) < 60) return; pw = innerWidth; J.sig = ""; later(); });
    setInterval(later, 60000); // "day N" moves on at midnight even if the page stays open
    later();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
