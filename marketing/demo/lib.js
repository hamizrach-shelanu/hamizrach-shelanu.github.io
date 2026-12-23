const {chromium}=require('playwright');const fs=require('fs');
module.exports=async function(id,fn){const dir=`demo/${id}`;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:693},deviceScaleFactor:1080/390,isMobile:true,hasTouch:true,locale:'he-IL'});const p=await c.newPage();
await p.goto('http://localhost:8810/index.html',{waitUntil:'networkidle'});await p.waitForTimeout(1500);
await p.addStyleTag({content:'.__tap{position:fixed;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(217,98,43,.35);border:3px solid rgba(217,98,43,.9);z-index:2147483647;pointer-events:none;transition:transform .35s,opacity .35s}'});
const F=[];let n=0;
const snap=async(d)=>{const f=`${dir}/${String(n++).padStart(4,'0')}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:88});F.push([f,d])};
const hold=async(s)=>{await snap(s)};
const tap=async(loc)=>{await loc.scrollIntoViewIfNeeded();const bb=await loc.boundingBox();const x=bb.x+bb.width/2,y=bb.y+bb.height/2;
 await p.evaluate(([x,y])=>{const d=document.createElement('div');d.className='__tap';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d)},[x,y]);await snap(.25);
 await loc.click();await p.evaluate(()=>{const d=document.querySelector('.__tap');d.style.transform='scale(1.8)';d.style.opacity='0';setTimeout(()=>d.remove(),400)});await snap(.12);};
const type=async(sel,t)=>{for(const ch of t){await p.type(sel,ch);await snap(.07)}};
const scroll=async(px,steps=12,el)=>{for(let i=0;i<steps;i++){await p.evaluate(([dy,el])=>{const t=el?document.querySelector(el):null;(t||window).scrollBy(0,dy)},[px/steps,el||null]);await snap(1/24)}};
const settle=async(ms,fr=6)=>{for(let i=0;i<fr;i++){await p.waitForTimeout(ms/fr);await snap(ms/fr/1000)}};
await fn({p,snap,hold,tap,type,scroll,settle});
fs.writeFileSync(`${dir}/list.txt`,F.map(([f,d])=>`file '${f.split('/').pop()}'\nduration ${d.toFixed(3)}`).join('\n')+`\nfile '${F[F.length-1][0].split('/').pop()}'\n`);
console.log(id,F.length,F.reduce((a,b)=>a+b[1],0).toFixed(1)+'s');await b.close()}
