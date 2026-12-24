// Reads the Booking.com page of The Sylvana Pai for 24.12.2026-1.1.2027, 2 adults, ILS: every room/rate row
// (price, size, beds, cancellation terms), score, subscores and guest reviews. Writes syl.json.
const { chromium } = require('playwright'); const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const q = '?checkin=2026-12-24&checkout=2027-01-01&group_adults=2&no_rooms=1&selected_currency=ILS&lang=en-gb';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  const h = await ctx.newPage(); const c = {};
  try {
    await h.goto(`https://www.booking.com/hotel/th/the-sylvana-pai.html${q}`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await h.waitForTimeout(6000);
    c.title = await h.title();
    c.score = await h.$eval('[data-testid="review-score-component"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
    c.sub = await h.$$eval('[data-testid="review-subscore"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ')).join(' / ')).catch(() => '');
    c.rooms = await h.$$eval('#hprt-table tbody tr', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 600))).catch(() => []);
    c.nomsg = await h.$eval('body', e => (e.innerText.match(/[^\n]*(no availability|sold out|not available)[^\n]*/i) || [''])[0]).catch(() => '');
    const ra = await h.$('[data-testid="fr-read-all-reviews"]');
    if (ra) { await ra.click().catch(() => {}); await h.waitForTimeout(3500);
      c.rev = await h.$$eval('[data-testid="review-card"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 500))).catch(() => []); }
  } catch (e) { c.err = String(e).slice(0, 150); }
  fs.writeFileSync('syl.json', JSON.stringify(c, null, 1));
  console.log(c.title, '|', c.score, '|', (c.rooms || []).length, 'rows |', (c.rev || []).length, 'rev', c.err || '');
  await b.close();
})();
