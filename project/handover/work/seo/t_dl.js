const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();p.on('console',m=>{if(/deeplink|error/i.test(m.text()))console.log('C',m.text())});
await p.goto('http://localhost:8799/#d='+encodeURIComponent('הודו~המפי'));
for(const t of [1500,4000,8000]){await p.waitForTimeout(t===1500?1500:t-1500);
console.log(t,JSON.stringify(await p.evaluate(()=>({hash:location.hash,dl:!!document.querySelector('script[src="deeplink.js"]'),dests:[...document.querySelectorAll('.gd-dest')].filter(x=>x.getClientRects().length).map(x=>x.querySelector('.gd-dest-head h3')?.textContent.trim()).slice(0,6),y:scrollY}))))}
const top=await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(x=>x.getClientRects().length&&x.querySelector('.gd-dest-head h3')?.textContent.trim()==='המפי');return d?Math.round(d.getBoundingClientRect().top):null});console.log('hampi top',top);const op=await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(x=>x.getClientRects().length&&x.querySelector('.gd-dest-head h3')?.textContent.trim()==='המפי');return d.className});console.log('cls',op);await p.screenshot({path:'p_deep.png'});await b.close();})();
