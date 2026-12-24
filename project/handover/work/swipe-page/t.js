const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/');await p.waitForTimeout(1500);await p.screenshot({path:'s1.png'});
await p.click('#yes');await p.waitForTimeout(500);await p.click('#no');await p.waitForTimeout(500);
const box=await p.locator('#stack .c:last-child').boundingBox();await p.mouse.move(box.x+200,box.y+300);await p.mouse.down();await p.mouse.move(box.x+360,box.y+300,{steps:8});await p.mouse.up();await p.waitForTimeout(500);
console.log(await p.textContent('#prog'));await p.click('#undo');await p.waitForTimeout(300);console.log(await p.textContent('#prog'));
for(let k=0;k<8;k++){await p.click('#yes');await p.waitForTimeout(320)}await p.screenshot({path:'s2.png'});console.log(errs)})();
