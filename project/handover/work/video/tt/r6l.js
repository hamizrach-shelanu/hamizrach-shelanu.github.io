const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const id=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8803/r6l.html');const info=await p.evaluate(id=>load(id),id);console.log(id,info);
if(process.argv[3]==='still'){for(const f of process.argv.slice(4)){const d=await p.evaluate(f=>frame(+f),f);require('fs').writeFileSync(`still_${id}_${f}.jpg`,Buffer.from(d,'base64'))}console.log('errs',errs);await b.close();return}
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-shortest','-c:v','libx264','-preset','slow','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',`${id}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let f=0;f<info.frames;f++){const d=await p.evaluate(f=>frame(f),f);if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('errs',errs);await b.close()})();
