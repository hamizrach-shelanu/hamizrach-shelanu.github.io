const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('http://localhost:8806/index.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>[document.querySelectorAll('video').length,document.documentElement.scrollWidth]),e);
await p.screenshot({path:'share_top.jpg'});await b.close()})()
