// Reads Booking.com: per destination, budget places with good scores sorted by distance from the centre,
// then for the closest ones the guests' location score and what written reviews say about the location.
const { chromium } = require('playwright'); const fs = require('fs');
const C = [["Kandy","Kandy, Sri Lanka"],["El Nido","El Nido, Palawan"],["Phu Quoc","Duong Dong, Phu Quoc"],["Vang Vieng","Vang Vieng"],["Sapa","Sa Pa, Lao Cai"],["Hue","Hue, Vietnam"],["Hoi An","Hoi An"],["Coron","Coron, Palawan"],["Mirissa","Mirissa"],["Colombo","Colombo"],["Siem Reap","Siem Reap"],["Kampot","Kampot"]];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  const out = {};
  for (const [k, q] of C) {
    const p = await ctx.newPage();
    const url = `https://www.booking.com/searchresults.en-gb.html?ss=${encodeURIComponent(q)}&checkin=2027-02-10&checkout=2027-02-11&group_adults=2&no_rooms=1&selected_currency=ILS&nflt=review_score%3D90%3Bprice%3DILS-min-140-1&order=distance_from_search`;
    try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(5000); } catch (e) { out[k] = { err: String(e) }; await p.close(); continue; }
    const cards = await p.$$eval('[data-testid="property-card"]', x => x.map(c => { const t = s => (c.querySelector(s) || {}).innerText || ''; return { n: t('[data-testid="title"]'), sc: t('[data-testid="review-score"]').replace(/\s+/g, ' '), pr: t('[data-testid="price-and-discounted-price"]'), d: t('[data-testid="distance"]'), u: ((c.querySelector('a[data-testid="title-link"]') || {}).href || '').split('?')[0] }; }));
    await p.close();
    const near = cards.filter(c => { const m = /(\d+(?:\.\d+)?)\s*(km|m|miles?)/.exec(c.d) || []; const v = +m[1]; const km = m[2] === 'm' ? v / 1000 : /mile/.test(m[2] || '') ? v * 1.609 : v; const r = +((/(\d[\d,]*) reviews/.exec(c.sc) || [])[1] || '0').replace(/,/g, ''); c.km = km; c.r = r; return km <= 1.2 && r >= 80; }).slice(0, 5);
    for (const c of near) {
      const h = await ctx.newPage();
      try {
        await h.goto(c.u + '?selected_currency=ILS', { waitUntil: 'domcontentloaded', timeout: 60000 }); await h.waitForTimeout(4000);
        c.sub = await h.$$eval('[data-testid="review-subscore"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ')).join(' / ')).catch(() => '');
        c.feat = await h.$$eval('[data-testid="featuredreview-text"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300))).catch(() => []);
        c.addr = await h.$eval('[data-testid="PropertyHeaderAddressDesktop-wrapper"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
        const ra = await h.$('[data-testid="fr-read-all-reviews"]');
        if (ra) { await ra.click().catch(() => {}); await h.waitForTimeout(3500);
          c.rev = await h.$$eval('[data-testid="review-card"]', x => x.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 450))).catch(() => []); }
        c.loc = [...(c.feat || []), ...(c.rev || [])].filter(t => /locat|walk|centre|center|town|beach|noise|noisy|far|tuk|street|market|close/i.test(t));
      } catch (e) { c.err = String(e).slice(0, 120); }
      await h.close();
    }
    out[k] = { all: cards.length, near };
    fs.writeFileSync('rev.json', JSON.stringify(out, null, 1));
    console.log(k, cards.length, near.map(c => c.n + ' ' + c.km.toFixed(2) + 'km ' + c.r).join(' ; '));
  }
  await b.close();
})();
