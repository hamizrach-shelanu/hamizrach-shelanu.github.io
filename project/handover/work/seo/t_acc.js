const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();await p.goto('http://localhost:8799/');await p.waitForTimeout(5000);
await p.evaluate(()=>[...document.querySelectorAll('button.gd-tab')].find(e=>e.textContent.trim()==='יפן').click());await p.waitForTimeout(2000);
await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(x=>x.getClientRects().length&&x.querySelector('h3').textContent.trim()==='סאפורו');d.querySelector('.gd-dest-head').click()});await p.waitForTimeout(800);const info=await p.evaluate(()=>{const ds=[...document.querySelectorAll('.gd-dest')].filter(x=>x.getClientRects().length);return ds.map(d=>d.querySelector('h3').textContent.trim()+':'+d.className+':'+Math.round(d.getBoundingClientRect().height))});console.log(info.join('\n'));
await b.close();})();
