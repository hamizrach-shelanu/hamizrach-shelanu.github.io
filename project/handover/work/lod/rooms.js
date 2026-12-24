// Room-level check on Booking hotel pages: per room type name, bed, size (m²), AC, private bathroom, price/night. usage: node rooms.js in.json out.json  (in: [{k,u,ci,co,nights}])
const { chromium } = require('playwright'); const fs = require('fs');
const [,, IN, OUT] = process.argv; const L = JSON.parse(fs.readFileSync(IN, 'utf8'));
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  for (const x of L) {
    if (out[x.u]) continue;
    const h = await ctx.newPage();
    try {
      await h.goto(`${x.u}?selected_currency=ILS&checkin=${x.ci || '2027-02-10'}&checkout=${x.co || '2027-02-12'}&group_adults=2&no_rooms=1`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await h.waitForTimeout(4500);
      const rows = await h.$$eval('#hprt-table tbody tr', a => a.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400))).catch(() => []);
      const all = await h.$$eval('[data-testid="property-most-popular-facilities-wrapper"] li', a => a.map(e => e.innerText.trim()).join(', ')).catch(() => '');
      out[x.u] = { k: x.k, rows, fac: all };
    } catch (e) { out[x.u] = { k: x.k, err: String(e).slice(0, 100) }; }
    await h.close();
    fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  }
  await b.close();
})();
