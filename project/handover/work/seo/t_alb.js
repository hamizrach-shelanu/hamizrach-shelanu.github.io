const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route(/^https:\/\/(?!fonts)/,r=>r.abort());
const p=await ctx.newPage();await p.goto('http://localhost:8799/#d='+encodeURIComponent('תאילנד~קו טאו'));await p.waitForTimeout(9000);
const r=await p.evaluate(()=>{const t=document.querySelector('.rcm .alb text');if(!t)return 'no label';const c=getComputedStyle(t);
const rules=[];for(const s of document.styleSheets){let rs;try{rs=s.cssRules}catch(e){continue}for(const r of rs){if(r.selectorText&&t.matches(r.selectorText)&&/letter-spacing|font/.test(r.cssText))rules.push(r.cssText.slice(0,160))}}
return {ls:c.letterSpacing,ff:c.fontFamily,ub:c.unicodeBidi,dir:c.direction,ws:c.wordSpacing,rules}});console.log(JSON.stringify(r,null,1));await b.close();})();
