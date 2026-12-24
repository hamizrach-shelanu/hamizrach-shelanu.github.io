const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ locale: 'en-GB', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36', viewport: { width: 1300, height: 900 } });
  for (const q of process.argv.slice(2)) {
    const p = await ctx.newPage();
    await p.goto(`https://www.booking.com/searchresults.en-gb.html?ss=${encodeURIComponent(q)}&checkin=2027-02-10&checkout=2027-02-12&group_adults=2&no_rooms=1&selected_currency=ILS&nflt=review_score%3D80%3Bprice%3DILS-min-140-1&order=distance_from_search`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForTimeout(7000);
    console.log(q, '|', await p.title(), '|', (await p.$$('[data-testid="property-card"]')).length, '|', (await p.innerText('h1').catch(() => '')).slice(0, 100));
    await p.close();
  }
  await b.close();
})();
