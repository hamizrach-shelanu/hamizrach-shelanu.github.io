const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8799/');await p.waitForTimeout(1500);
for(let k=0;k<90;k++){const t=await p.locator('#stack .c').last().innerText();if(t.includes('Coco Valley')){console.log('found at',k);await p.screenshot({path:'b15_coco.png'});break}await p.click('#no');await p.waitForTimeout(260)}
console.log('errs',JSON.stringify(errs));await b.close()})();
