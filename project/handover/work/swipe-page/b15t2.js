const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('http://localhost:8799/');await p.waitForTimeout(1500);await p.click('#no');await p.waitForTimeout(600);await p.screenshot({path:'b15_s3.png'});await b.close()})();
