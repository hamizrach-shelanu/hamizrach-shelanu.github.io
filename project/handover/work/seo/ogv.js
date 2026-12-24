const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});
for(const v of ['A','B','C']){await p.goto('file://'+process.cwd()+`/og${v}.html`);await p.waitForTimeout(900);await p.screenshot({path:`og${v}.png`});}await b.close();})();
