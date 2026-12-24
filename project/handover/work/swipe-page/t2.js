const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/');await p.waitForTimeout(1200);for(let k=0;k<10;k++){await p.click('#yes');await p.waitForTimeout(330)}
const box=await p.locator('#stack .c:last-child .ph').boundingBox();const s0=await p.getAttribute('#stack .c:last-child .ph img','src');await p.mouse.click(box.x+box.width*0.8,box.y+100);await p.waitForTimeout(200);const s1=await p.getAttribute('#stack .c:last-child .ph img','src');console.log(s0,'->',s1);
await p.screenshot({path:'s3.png'});console.log(errs,await p.textContent('#prog'))})();
