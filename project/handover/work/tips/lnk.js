// Audit: lodging cards under each destination with price and score, per country tab (local build).
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const ROOT='out';const types={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',jpg:'image/jpeg',png:'image/png',webp:'image/webp',woff2:'font/woff2'};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.route('http://site.test/**',r=>{const u=new URL(r.request().url());let f=path.join(ROOT,decodeURIComponent(u.pathname.split('?')[0]));if(u.pathname==='/')f=path.join(ROOT,'index.html');if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({body:fs.readFileSync(f),headers:{'content-type':types[f.split('.').pop()]||'application/octet-stream'}});});
await ctx.route(/^https:/,r=>r.abort());
const p=await ctx.newPage();await p.goto('http://site.test/');await p.waitForFunction(()=>document.documentElement.classList.contains('gd-ready'),null,{timeout:60000});await p.waitForTimeout(2500);
const tabs=await p.$$eval('.gd-tab',a=>a.map(x=>x.textContent.trim()).filter(t=>!t.includes('＋')));
const all={};
for(const t of tabs){await p.evaluate(t=>[...document.querySelectorAll('.gd-tab')].find(b=>b.textContent.trim()===t).click(),t);await p.waitForTimeout(1200);
 all[t]=await p.evaluate(()=>[...document.querySelectorAll('.gd-dest')].filter(d=>d.querySelector('h3')&&!d.classList.contains('in-sum')&&!d.classList.contains('ja-sum')).map(d=>({d:d.querySelector('h3').textContent.trim(),L:[...d.querySelectorAll('article.gd-lodge')].filter(a=>!a.classList.contains('rep-x')).map(a=>{
  const meta=(a.querySelector('.gd-lodge-meta')?.innerText||'')+' '+a.innerText.slice(0,300);
  const sc=(meta.match(/ציון\s*(\d+(?:\.\d+)?)/)||meta.match(/(?:^|\s)(\d\.\d{1,2})(?:\s|$)/)||[])[1];
  const rv=(meta.match(/([\d,]+)\s*ביקורות/)||[])[1];
  return {c:(a.innerText||'').replace(/\s+/g,' ').slice(0,700),h:[...a.querySelectorAll('a[href]')].map(x=>x.href).filter(u=>/booking|agoda|airbnb|hostelworld/.test(u)),n:(a.querySelector('h4')?.textContent||'').trim(),p:(a.querySelector('.gd-price-pill')?.textContent||'').trim(),s:sc||'',r:rv||''};})})));}
fs.writeFileSync('lodge_links.json',JSON.stringify(all,null,1));

await b.close();})();
