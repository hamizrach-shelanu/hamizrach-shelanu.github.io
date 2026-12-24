const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();await p.goto('http://localhost:8792/');await p.waitForTimeout(5000);
await p.evaluate(async()=>{const e=[...document.querySelectorAll('button.gd-tab')].find(e=>e.textContent.trim()==='תאילנד'&&e.getBoundingClientRect().height>0);e.click();await new Promise(r=>setTimeout(r,3000));document.querySelectorAll('details').forEach(x=>x.open=true);await new Promise(r=>setTimeout(r,1500));});
const h=await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(d=>d.textContent.includes('קו טאו'));return d.outerHTML;});
require('fs').writeFileSync('seo/kt.html',h);console.log(h.length);await b.close();})();
