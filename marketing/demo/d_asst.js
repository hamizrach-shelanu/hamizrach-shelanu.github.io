require('./lib.js')('d_asst',async({p,hold,tap,type,settle,scroll})=>{
 await hold(0.8);await tap(p.getByText('שאלו את העוזר'));await settle(600);
 const ask=async(q,h)=>{await tap(p.locator('input[name=q]'));await type('input[name=q]',q);await hold(.3);await p.press('input[name=q]','Enter');await settle(500,5);await hold(h)};
 await ask('מה עושים בשירגאו?',2.6);
 await ask('איפה לישון בפאי עד 100 ₪',2.4);
 await ask('צריך ויזה לתאילנד?',1.6);
});
