// Gets lat/lng of each site lodging from its Booking.com page (or the first search hit). usage: node geo.js links.json out.json [limit]
const { chromium } = require('playwright'); const fs = require('fs');
const [,, IN, OUT, LIM] = process.argv; const A = JSON.parse(fs.readFileSync(IN, 'utf8'));
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const ll = p => p.evaluate(() => { const e = document.querySelector('[data-atlas-latlng]'); if (e) return e.getAttribute('data-atlas-latlng'); const m = document.documentElement.innerHTML.match(/"latitude":\s*"?(-?\d+\.\d+)"?,\s*"longitude":\s*"?(-?\d+\.\d+)/); return m ? m[1] + ',' + m[2] : null; });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  let n = 0;
  for (const [t, ds] of Object.entries(A)) for (const d of ds) for (const l of d.L) {
    const key = d.d + '|' + l.n; if (out[key] && out[key].ll) continue; if (LIM && n >= +LIM) continue;
    const h = l.h.find(u => /booking\.com\/hotel\//.test(u)) || l.h.find(u => /booking\.com/.test(u)); if (!h) { out[key] = { skip: l.h[0] || '' }; continue; }
    n++; const p = await ctx.newPage(); let r = { src: h };
    try {
      if (/\/hotel\//.test(h)) { await p.goto(h.replace(/\.html.*/, '.en-gb.html'), { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500); r.ll = await ll(p); }
      else { await p.goto(h + '&lang=en-gb', { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(4000);
        const c = await p.$$eval('[data-testid="property-card"]', x => x.slice(0, 3).map(c => [c.querySelector('[data-testid="title"]')?.textContent, c.querySelector('a[data-testid="title-link"]')?.href]));
        r.hits = c.map(x => x[0]); const nm = l.n.replace(/[^A-Za-z0-9 ]/g, ' ').trim().toLowerCase().split(/\s+/).slice(0, 2).join(' '); const hit = c.find(x => (x[0] || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').includes(nm)); if (!hit) r.nomatch = 1; if (hit && hit[1]) { c[0] = hit; r.page = c[0][1].split('?')[0]; await p.goto(r.page, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(2500); r.ll = await ll(p); } }
    } catch (e) { r.err = String(e).slice(0, 120); }
    out[key] = r; console.log(key, JSON.stringify(r).slice(0, 200)); await p.close(); fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1)); await b.close();
})();
