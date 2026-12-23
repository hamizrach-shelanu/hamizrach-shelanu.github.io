const {chromium}=require('playwright');const fs=require('fs');
const C={d_asst:{h:['שואלים את האתר','והוא עונה מהמדריך'],t:'העוזר של המדריך · חינם',e:['מה שרוצים לדעת על הטיול','שאלו את העוזר באתר']},
 d_quiz:{h:['לא יודעים לאן לטוס?','7 שאלות, ויש תשובה'],t:'השאלון באתר · 7 שאלות',e:['גלו איזה יעד','מתאים לכם']},
 d_route:{h:['מסלול לחודש','בלחיצה אחת'],t:'בונים מסלול עם העוזר',e:['מסלול עם תאריכים','ולינות שנבדקו']}};
const css=`@font-face{font-family:fh;src:url(fh.woff2)}*{margin:0;box-sizing:border-box}body{background:#24150b;width:1080px;height:1920px;font-family:fh;direction:rtl;overflow:hidden;position:relative}
.w{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;text-align:center}.a{font-size:92px;line-height:1.15;padding:0 70px}.b{background:#d9622b;color:#fff;font-size:70px;padding:16px 50px;max-width:960px;border-radius:999px;box-shadow:0 10px 40px rgba(0,0,0,.25)}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const shot=async(name,html,omit)=>{fs.writeFileSync(name+'.html',`<meta charset=utf-8><style>${css}</style>`+html);await p.goto('http://localhost:8811/'+name+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);if(omit)await p.addStyleTag({content:'html,body{background:transparent!important}'});await p.screenshot({path:name+'.png',omitBackground:!!omit})};
for(const [id,v] of Object.entries(C)){
 await shot('hookt_'+id,`
 <div style="position:absolute;top:130px;width:100%;text-align:center;color:#fff;font-size:46px"><img src=icon-512.png style="width:66px;vertical-align:middle;border-radius:14px;margin-inline-end:16px">המזרח שלנו</div>
 <div class=w><div class=a style="color:#fff;text-shadow:0 6px 30px rgba(0,0,0,.5)">${v.h[0]}</div><div class=b>${v.h[1]}</div></div>`,1);
 await shot('top_'+id,`<div style="position:absolute;top:58px;left:60px;right:60px;height:172px;display:flex;align-items:center;justify-content:center;white-space:nowrap;background:#3b2716;color:#fff;font-size:58px;border-radius:999px;box-shadow:0 8px 30px rgba(0,0,0,.3)">${v.t}</div>`,1);
 await shot('end_'+id,`<div style="position:absolute;inset:0;background:#fffaf3"></div><div class=w><img src=icon-512.png style="width:190px;border-radius:36px"><div class=a style="color:#a5431a">${v.e[0]}<br>${v.e[1]}</div><div class=b>המזרח שלנו · קישור בביו</div><div style="font-size:52px;color:#a5431a">חינם</div></div>`);
}
await b.close()})();
