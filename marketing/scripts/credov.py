import subprocess,sys,json,textwrap
from PIL import Image,ImageDraw,ImageFont,ImageStat
S='/tmp/claude-0/s/132821562322/scratchpad'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',23)
def dur(p):return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]))
def make(src,dst,credit,crf=23,scale=None,top=None,fs=23,wrapw=62):
    F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',fs)
    D=dur(src);tmp=S+'/_last.png'
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-sseof','-0.5','-i',src,'-frames:v','1','-vf','scale=1080:1920',tmp],check=True)
    im=Image.open(tmp).convert('L').crop((100,1300,980,1560));dark=ImageStat.Stat(im).mean[0]<120
    col=(240,228,214,235) if dark else (95,84,75,255)
    lines=[]
    for para in credit.split('\n'):lines+=textwrap.wrap(para,wrapw)
    lines=lines[:7]
    lh=int(fs*1.35);h=lh*len(lines)+10;png=Image.new('RGBA',(1080,h),(0,0,0,0));d=ImageDraw.Draw(png)
    for i,l in enumerate(lines):
        w=d.textlength(l,font=F);d.text(((1080-w)/2,5+i*lh),l,font=F,fill=col)
    p=S+'/_cr.png';png.save(p)
    y=top if top is not None else 1550-h
    vf=f"[0:v]{'scale=1080:1920,' if scale else ''}null[b];[b][1:v]overlay=0:{y}:enable='gte(t,{D-2.6:.2f})'[v]"
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-i',p,'-filter_complex',vf,'-map','[v]','-map','0:a?','-c:v','libx264','-crf',str(crf),'-preset','slow','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',dst],check=True)
if __name__=='__main__':make(sys.argv[1],sys.argv[2],sys.argv[3])
