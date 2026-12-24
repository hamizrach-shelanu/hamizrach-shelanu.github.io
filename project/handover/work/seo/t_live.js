const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://hamizrach-shelanu.github.io/d/koh-tao/');const href=await p.getAttribute('a.cta','href');
await p.goto(href);await p.waitForTimeout(10000);
const r=await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(x=>x.getClientRects().length&&x.querySelector('.gd-dest-head h3')?.textContent.trim()==='קו טאו');return d?{top:Math.round(d.getBoundingClientRect().top),cls:d.className,hash:location.hash}:'none'});
console.log(href.slice(0,60),JSON.stringify(r),'errs',errs.length);await b.close();})();
