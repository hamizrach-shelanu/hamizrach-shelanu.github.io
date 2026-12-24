// Lodging candidates per destination on Booking.com: near the centre travellers mean, under a price ceiling, score 8.5+,
// with location subscore, written reviews (all of the first page) and the main photo. usage: node cand.js cfg.json out.json
const { chromium } = require('playwright'); const fs = require('fs');
const [,, CFG, OUT] = process.argv; const C = JSON.parse(fs.readFileSync(CFG, 'utf8'));
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-GB', userAgent: UA, viewport: { width: 1300, height: 900 } });
  for (const c of C) {
    if (out[c.k] && out[c.k].near) continue;
    const p = await ctx.newPage();
    const url = `https://www.booking.com/searchresults.en-gb.html?ss=${encodeURIComponent(c.q)}&checkin=${c.ci||'2027-02-10'}&checkout=${c.co||'2027-02-12'}&group_adults=2&no_rooms=1&selected_currency=ILS&nflt=review_score%3D80%3Bprice%3DILS-min-${c.max}-1${c.nflt||''}${c.hub?'':'&order=distance_from_search'}`;
    try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await p.waitForTimeout(6000); } catch (e) { out[c.k] = { err: String(e) }; await p.close(); continue; }
    const cards = await p.$$eval('[data-testid="property-card"]', x => x.map(c => { const t = s => (c.querySelector(s) || {}).innerText || ''; return { n: t('[data-testid="title"]'), sc: t('[data-testid="review-score"]').replace(/\s+/g, ' '), pr: t('[data-testid="price-and-discounted-price"]'), room: t('[data-testid="recommended-units"]').replace(/\s+/g, ' ').slice(0, 200), d: t('[data-testid="distance"]'), img: (c.querySelector('img[data-testid="image"]') || {}).src || '', u: ((c.querySelector('a[data-testid="title-link"]') || {}).href || '').split('?')[0] }; }));
    await p.close();
    const skip = (c.skip || []).map(s => s.toLowerCase());
    const near = cards.filter(x=>!c.hub||true).filter(x => { const m = /([\d,]+(?:\.\d+)?)\s*(km|m|feet|ft|miles?|mi)\b/.exec(x.d) || []; const v = +String(m[1]||'').replace(/,/g,''); x.km = m[2] === 'm' ? v / 1000 : /^f/.test(m[2]||'') ? v * 0.0003048 : /^mi/.test(m[2]||'') ? v * 1.609 : v; x.km = +x.km.toFixed(2); x.score = +((/(\d+(?:\.\d+)?)/.exec(x.sc) || [])[1] || 0); x.r = +((/(\d[\d,]*) reviews/.exec(x.sc) || [])[1] || '0').replace(/,/g, ''); x.ils = +((/₪\s*([\d,]+)/.exec(x.pr) || [])[1] || '0').replace(/,/g, '') / (c.nights || 2);
      return (c.hub || x.km <= c.km) && (!x.ils || x.ils <= (c.cap || c.max * 1.1)) && !/dorm|bed in|bunk|capsule/i.test(x.room + ' ' + x.n) && x.r >= 60 && x.score >= 8.5 && !skip.some(s => x.n.toLowerCase().includes(s)); }).slice(0, c.n || 6);
    const hv=(a,b)=>{const R=6371,r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r;return 2*R*Math.asin(Math.sqrt(Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)**2));};
    for (const x of near) {
      const h = await ctx.newPage();
      try {
        await h.goto(x.u + `?selected_currency=ILS&checkin=${c.ci||'2027-02-10'}&checkout=${c.co||'2027-02-12'}&group_adults=2&no_rooms=1`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await h.waitForTimeout(4000);
        x.sub = await h.$$eval('[data-testid="review-subscore"]', a => a.map(e => e.innerText.replace(/\s+/g, ' ')).join(' / ')).catch(() => '');
        x.addr = await h.$eval('[data-testid="PropertyHeaderAddressDesktop-wrapper"]', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
        x.ll = await h.evaluate(() => { const e = document.querySelector('[data-atlas-latlng]'); return e ? e.getAttribute('data-atlas-latlng') : ''; });
        x.facil = await h.$$eval('[data-testid="property-most-popular-facilities-wrapper"] li', a => a.map(e => e.innerText.trim()).join(', ')).catch(() => '');
        x.photos = await h.$$eval('img', a => a.map(e => e.src).filter(s => /bstatic\.com\/xdata\/images\/hotel\//.test(s)).slice(0, 6)).catch(() => []);
        x.rooms = await h.$$eval('#hprt-table tbody tr', a => a.slice(0, 10).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300))).catch(() => []);
        x.facAll = await h.$$eval('[data-testid="property-section--content"] li, .hotel-facilities-group li', a => a.map(e => e.innerText.trim()).filter(Boolean).slice(0, 120).join(' | ')).catch(() => '');
        const ra = await h.$('[data-testid="fr-read-all-reviews"]');
        if (ra) { await ra.click().catch(() => {}); await h.waitForTimeout(3500);
          x.rev = await h.$$eval('[data-testid="review-card"]', a => a.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 600))).catch(() => []); }
      } catch (e) { x.err = String(e).slice(0, 120); }
      await h.close();
    }
    if (c.hub) for (const x of near) { const m=(x.ll||'').split(',').map(Number); x.hubkm = m.length===2&&m[0] ? +hv(c.hub,m).toFixed(2) : null; }
    out[c.k] = { all: cards.length, near };
    fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
    console.log(c.k, cards.length, near.map(x => `${x.n} ${x.hubkm??x.km}km ${x.score}/${x.r} ₪${x.ils}`).join(' ; '));
  }
  await b.close();
})();
