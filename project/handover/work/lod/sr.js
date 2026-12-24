const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({locale:'en-GB',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',viewport:{width:1300,height:900}});
const p=await ctx.newPage();const url=process.argv[2];
await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForTimeout(6000);
const cards=await p.$$eval('[data-testid="property-card"]',x=>x.map(c=>{const t=s=>(c.querySelector(s)||{}).innerText||'';return [t('[data-testid="title"]'),t('[data-testid="review-score"]').replace(/\s+/g,' '),t('[data-testid="price-and-discounted-price"]'),t('[data-testid="distance"]'),t('[data-testid="address"]'),(c.querySelector('a[data-testid="title-link"]')||{}).href?.split('?')[0]].join(' | ')}));
console.log(await p.title());console.log(cards.join('\n'));await b.close();})();
