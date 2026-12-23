require('./lib.js')('d_quiz',async({p,hold,tap,settle,scroll,snap})=>{
 const q=p.getByText('שאלון: איזה יעד מתאים לכם?').first();
 await q.evaluate(e=>e.scrollIntoView({block:'start'}));await p.evaluate(()=>window.scrollBy(0,-90));await hold(.6);
 await tap(q);await settle(400,4);
 const det=await q.evaluateHandle(e=>e.closest('details'));
 const pref=[['חופים','הרים'],['מאוזן'],['שבועיים עד חודש'],['חסכוני'],['דצמבר'],['שנורקל'],['הרפתקה']];
 for(let i=0;i<7;i++){
  const bts=await det.$$('button');const opts=[];let next=null;
  for(const b of bts){if(!await b.isVisible())continue;const t=(await b.innerText()).trim();if(/הבא|תוצא/.test(t))next=b;else if(!/חזרה/.test(t))opts.push([b,t])}
  console.log(i,opts.map(o=>o[1]).join(' | '),'next:',!!next);
  let picks=opts.filter(o=>pref[i].some(w=>o[1].includes(w)));if(!picks.length&&opts.length)picks=[opts[0]];
  const D=p.locator('details',{has:p.getByText('שאלון: איזה יעד מתאים לכם?')}).first();
  for(const [,t] of picks){await tap(D.locator('button',{hasText:t}).first());await hold(.25)}
  if(next){const nt=(await next.innerText()).trim();await tap(D.locator('button',{hasText:nt}).first());await settle(300,3)}
 }
 await hold(1.2);const txt=await det.evaluate(d=>d.innerText.slice(0,1500));console.log(txt);
 await scroll(380,16);await hold(2.2);
});
