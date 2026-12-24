const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({locale:'en-GB',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',viewport:{width:1300,height:900}});const p=await c.newPage();
await p.goto('https://www.booking.com/hotel/th/tulsi-pushkar.en-gb.html?selected_currency=ILS&checkin=2027-02-10&checkout=2027-02-12&group_adults=2&no_rooms=1',{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(9000);
const rows=await p.$$eval('#hprt-table tbody tr',a=>a.map(e=>e.innerText.replace(/\s+/g,' ').slice(0,330))).catch(()=>[]);
console.log(rows.join('\n'));
const t=await p.evaluate(()=>document.body.innerText);const m=t.match(/(no availability|sold out|There are no available|We have no availability)[^\n]{0,150}/i);console.log('MSG',m&&m[0]);
const sz=[...t.matchAll(/(\d+) (m²|feet²)/g)].map(x=>x[0]);console.log('TITLE',await p.title());console.log('TXT',t.slice(0,600).replace(/\s+/g,' '));console.log('SIZES',sz.slice(0,15).join(','));
await b.close();})();
