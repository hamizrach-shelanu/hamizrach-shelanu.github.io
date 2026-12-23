require('./lib.js')('d_route',async({p,hold,tap,settle,snap})=>{
 await hold(.6);await tap(p.getByText('שאלו את העוזר'));await settle(500,4);
 await tap(p.getByText('תבנה לי מסלול').first());await settle(500,4);
 const blk=p.locator('div[role=dialog].ai-p').getByText('לאיזו מדינה? (אפשר כמה)').last();
 const sm=async(loc)=>{for(let i=0;i<10;i++){const done=await loc.evaluate(e=>{const r=e.getBoundingClientRect();let s=e.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+5&&getComputedStyle(s).overflowY!='visible'))s=s.parentElement;if(!s)return true;const dy=r.top-230;if(Math.abs(dy)<8)return true;s.scrollBy(0,dy/3);return false});await snap(1/24);if(done)break}};
 await sm(blk);await hold(.4);
 const DL=p.locator('div[role=dialog].ai-p');const B=t=>DL.locator('label,button').filter({hasText:t}).last();
 await tap(B('תאילנד'));await tap(B('לאוס'));await hold(.2);
 await sm(DL.getByText('לכמה זמן?').last());await tap(DL.locator('label,button').filter({hasText:/^\s*חודש\s*$/}).last());await hold(.2);
 await sm(DL.getByText('מה הקצב?').last());await tap(B('פחות מעברים'));await tap(B('הכי זול שעבר'));await hold(.2);
 await tap(B('לבנות את המסלול'));await settle(800,6);
 const st=DL.getByText(/^🗺️ המסלול|^המסלול/).last();
 const first=DL.locator(':text-matches("^1\\. ")').last();
 if(await first.count())await sm(first);await hold(1.2);
 for(let i=0;i<60;i++){await first.evaluate(e=>{let s=e.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+5&&getComputedStyle(s).overflowY!='visible'))s=s.parentElement;s&&s.scrollBy(0,9)});await snap(1/24)}
 console.log(await p.$eval('input[name=q]',e=>{let d=e.closest('form');while(d&&d.innerText.length<300)d=d.parentElement;return d.innerText.slice(-2500)}));
 await hold(2);
});
