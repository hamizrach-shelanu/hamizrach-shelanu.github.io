import json,subprocess,os
os.chdir('tt')
jobs=[('r4.js',k,'recout') for k in json.load(open('v4.json'))]+[('r5.js',k,'listout') for k in json.load(open('v5.json'))]
for js,k,od in jobs:
    out=f'{od}/{k}.mp4'
    if os.path.exists(out):continue
    r=subprocess.run(['node',js,k],stdin=subprocess.DEVNULL,capture_output=True,text=True)
    if r.returncode:print('fail',k,r.stderr[-300:],flush=True);continue
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f'{k}.mp4','-c:v','libx264','-crf','23','-preset','slow','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',out],stdin=subprocess.DEVNULL)
    print('ok',k,os.path.getsize(out)//1024,'KB',flush=True)
print('done',flush=True)
