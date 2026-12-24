const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await p.goto('http://localhost:8799/');await p.waitForTimeout(2000);
const top=await p.locator('#stack .c').last().innerText().catch(e=>'ERR '+e.message);console.log('TOP:',top.slice(0,300).replace(/\n/g,' | '));
await p.screenshot({path:'b15_s1.png'});
console.log('prog',await p.textContent('#prog').catch(()=>'-'));
for(let k=0;k<3;k++){await p.click('#no');await p.waitForTimeout(350)}
const t2=await p.locator('#stack .c').last().innerText().catch(e=>'ERR');console.log('4th:',t2.slice(0,200).replace(/\n/g,' | '));
await p.screenshot({path:'b15_s2.png'});
const broken=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src));console.log('broken',broken);
console.log('errs',JSON.stringify(errs));await b.close()})();
