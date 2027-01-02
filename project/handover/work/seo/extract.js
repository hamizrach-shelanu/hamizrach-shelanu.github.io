const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();await p.goto('http://localhost:8898/');await p.waitForTimeout(5000);
const tabs=await p.evaluate(()=>[...new Set([...document.querySelectorAll('button.gd-tab')].map(e=>e.textContent.trim()))].filter(t=>!t.includes('＋')));
const out=[];
for(const t of tabs){
 const r=await p.evaluate(async(t)=>{const e=[...document.querySelectorAll('button.gd-tab')].find(e=>e.textContent.trim()===t&&e.getBoundingClientRect().height>0);if(!e)return [];e.click();await new Promise(r=>setTimeout(r,3000));
  document.querySelectorAll('details').forEach(x=>x.open=true);await new Promise(r=>setTimeout(r,1500));
  const T=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
  return [...document.querySelectorAll('.gd-dest')].filter(d=>d.getClientRects().length).map(d=>{
   const own=s=>[...d.querySelectorAll(s)].filter(x=>x.closest(".gd-dest")===d&&(s!==".gd-lodge"||getComputedStyle(x).display!=="none"));
   const lod=own('.gd-lodge').map(l=>({n:T(l.querySelector('h4')),p:T(l.querySelector('.gd-price-pill')),fit:T(l.querySelector('.gd-fit b')),fitd:T(l.querySelector('.gd-fit span')),m:T(l.querySelector('.gd-lodge-meta span:not(.gd-plat)')),bad:T(l.querySelector('.gd-comp span')),map:(l.querySelector('a.file-link')||{}).href||''}));
   const recs=own('.rc-card').map(c=>{const n=c.querySelector('.rc-n');const nn=n?[...n.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim():'';
     const plain=[...c.querySelectorAll('.rc-in > span:not([class])')].map(T).join(' ');
     return {id:c.dataset.id,cat:T(c.querySelector('.rc-tag')),n:nn,m:T(c.querySelector('.rc-m')),d:plain,cp:T(c.querySelector('.rc-cp')),p:T(c.querySelector('.rc-p')).replace(/^מחיר:\s*/,''),dist:T(c.querySelector('.rc-dist')).replace(/^איך מגיעים:\s*/,''),c:T(c.querySelector('.rc-c')),map:((c.querySelector('.rc-links a:not(.rc-upd)')||{}).href)||''}});
   const isr=own('.nr-isr .gd-p').map(T).join(' ');
   return {country:t,name:T(d.querySelector('.gd-dest-head h3')),nights:T(d.querySelector('.gd-nights')),intro:T(own('p.gd-p').find(x=>!x.closest('.nr-isr'))),sleep:T(own('.gd-fact').find(x=>/איפה כדאי לישון/.test(x.textContent))||null).replace(/^איפה כדאי לישון\s*/,''),isr,lod,recs};});},t);
 out.push(...r);console.log(t,r.length,r.map(x=>x.name+':'+x.lod.length+'/'+x.recs.length).join(', '));}
require('fs').writeFileSync('seo/data.json',JSON.stringify(out,null,1));await b.close();})();
