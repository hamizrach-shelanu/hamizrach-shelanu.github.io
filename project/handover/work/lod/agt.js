// One Agoda test: open the Tulsi Palace Pushkar search result and report whether the page renders (title, price, photos).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ locale: 'en-US', viewport: { width: 1300, height: 900 } });
  const h = await ctx.newPage(); const blocked = new Set();
  h.on('requestfailed', r => blocked.add(new URL(r.url()).host + ':' + (r.failure()||{}).errorText));
  await h.goto('https://www.agoda.com/search?city=4017&checkIn=2027-02-10&los=2&rooms=1&adults=2&currency=ILS&textToSearch=Tulsi%20Palace%20Pushkar', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log('ERR', String(e).slice(0, 120)));
  await h.waitForTimeout(12000);
  const t = await h.title(); const body = await h.$eval('body', e => e.innerText.slice(0, 600)).catch(() => '');
  console.log('TITLE', t); console.log(body.replace(/\s+/g, ' ')); console.log('FAILED HOSTS', [...blocked].join(' '));
  await b.close();
})();
