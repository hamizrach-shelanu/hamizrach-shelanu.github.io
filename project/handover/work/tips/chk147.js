const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();for(const vp of [{width:390,height:844},{width:1280,height:800}]){const p=await b.newPage({viewport:vp});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://localhost:8810/index.html');await p.waitForTimeout(6000);
const r=await p.evaluate(()=>{const s=JSON.stringify(window.__LODGE||window.ADD3||{});return ['K Nimman','iRoom','Zipcode Kashi','Madan Mohan','Minh Tam','Suorsdei','Blue Suites','Your Next Home'].map(n=>n+':'+s.includes(n))});
console.log(vp.width,'שגיאות',e.length,e.slice(0,3),r.join(' '));}await b.close()})();
