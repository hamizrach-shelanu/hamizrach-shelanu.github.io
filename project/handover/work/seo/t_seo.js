const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
// 1. every page loads, has h1, links ok
const fs=require('fs');const dirs=fs.readdirSync('ghprev/d').filter(x=>!x.includes('.'));let bad=[];
for(const d of dirs){const r=await p.goto(`http://localhost:8799/d/${d}/`);const h1=await p.textContent('h1');const n=await p.$$eval('.box',x=>x.length);const fh=await p.evaluate(()=>getComputedStyle(document.querySelector('h1')).fontFamily);if(r.status()!==200||!h1||n<3)bad.push([d,r.status(),h1,n]);}
console.log('pages',dirs.length,'bad',JSON.stringify(bad));
await p.goto('http://localhost:8799/d/koh-tao/');await p.waitForTimeout(800);await p.screenshot({path:'p_kt.png'});
await p.goto('http://localhost:8799/d/');await p.waitForTimeout(800);await p.screenshot({path:'p_hub.png'});
// internal links resolve
const links=await p.$$eval('a[href^="/d/"]',a=>a.map(x=>x.getAttribute('href')));let miss=[];for(const l of links){const r=await p.request.get('http://localhost:8799'+l);if(r.status()!==200)miss.push(l)}console.log('hub links',links.length,'missing',miss);
// 2. deep link
const href=await (await p.goto('http://localhost:8799/d/hampi/'),p.getAttribute('a.cta','href'));const u=href.replace('https://hamizrach-shelanu.github.io','http://localhost:8799');
await p.goto(u);await p.waitForTimeout(9000);
const r=await p.evaluate(()=>{const d=[...document.querySelectorAll('.gd-dest')].find(x=>x.getClientRects().length&&x.querySelector('.gd-dest-head h3')?.textContent.trim()==='המפי');if(!d)return 'nodest';const bb=d.getBoundingClientRect();return {top:Math.round(bb.top),hash:location.hash}});
console.log('deeplink',JSON.stringify(r));await p.screenshot({path:'p_deep.png'});
// 3. normal home still works with no hash
await p.goto('http://localhost:8799/');await p.waitForTimeout(4000);console.log('home tabs',await p.$$eval('button.gd-tab',x=>x.length));
console.log('errs',JSON.stringify(errs.slice(0,5)));await b.close();})();
