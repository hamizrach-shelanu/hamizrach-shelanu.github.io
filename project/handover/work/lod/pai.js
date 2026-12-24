// Reads Booking.com hotel pages for Pai lodgings (24.12.2026-1.1.2027, 2 adults, ILS): score, subscores,
// price, address and guest reviews; plus Agoda pages for the same places. Writes pai.json.
const { chromium } = require('playwright'); const fs = require('fs');
const BK = ["xpai","sawasdeepai-river-resort","jj-and-j-garden1-pai","usabai-guesthouse","baan-pranai-in-pai-ameph-paay","shaya-suandoi-resort","baantawan-guest-house-pai","17stories-2"];
const AG = ["baan-tawan-guesthouse","jj-and-j-garden1-pai","pai-amore-resort"];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const q = '?checkin=2026-12-24&checkout=2027-01-01&group_adults=2&no_rooms=1&selected_currency=ILS&lang=en-gb';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  const out = {};
  for (const s of BK) {
    const h = await ctx.newPage(); const c = {};
    try {
      await h.goto(`https://www.booking.com/hotel/th/${s}.html${q}`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await h.waitForTimeout(5000);
      c.title = await h.title();
      c.score = await h.$eval('[data-testid="review-score-component"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
      c.sub = await h.$$eval('[data-testid="review-subscore"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ')).join(' / ')).catch(() => '');
      c.addr = await h.$eval('[data-testid="PropertyHeaderAddressDesktop-wrapper"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
      c.rooms = await h.$$eval('#hprt-table tbody tr', x => x.slice(0, 6).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 260))).catch(() => []);
      c.feat = await h.$$eval('[data-testid="featuredreview-text"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300))).catch(() => []);
      const ra = await h.$('[data-testid="fr-read-all-reviews"]');
      if (ra) { await ra.click().catch(() => {}); await h.waitForTimeout(3500);
        c.rev = await h.$$eval('[data-testid="review-card"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 450))).catch(() => []); }
    } catch (e) { c.err = String(e).slice(0, 150); }
    await h.close(); out['bk:' + s] = c; fs.writeFileSync('pai.json', JSON.stringify(out, null, 1));
    console.log('bk', s, '|', c.title, '|', c.score, '|', (c.rev || []).length, 'rev');
  }
  for (const s of AG) {
    const h = await ctx.newPage(); const c = {};
    try {
      await h.goto(`https://www.agoda.com/${s}/hotel/pai-th.html`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await h.waitForTimeout(6000);
      c.title = await h.title();
      c.text = (await h.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 6000);
    } catch (e) { c.err = String(e).slice(0, 150); }
    await h.close(); out['ag:' + s] = c; fs.writeFileSync('pai.json', JSON.stringify(out, null, 1));
    console.log('ag', s, '|', c.title, '|', (c.text || '').length);
  }
  await b.close();
})();
