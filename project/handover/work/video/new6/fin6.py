import os
import json,re,sys,subprocess,os
S='.';T=S+'/tt';N=S+'/new6';sys.path.insert(0,S)
from credov import make
exec(open(S+'/crmap.py').read().split('V4=json.load')[0])
def run(a):subprocess.run(a,check=True)
def crk(keys):
    out=[]
    for k in keys:
        w=who(k)
        if w:
            a,l=w;a=re.sub(r'(?i)^.*?taken by\s+','',a).split('\n')[0]
            a=a.strip(' .')
            if re.match(r'(?i)please|feel free|do not',a) or len(a)>45: a=''
            w=(a,l) if a else None
        if w and w not in out:out.append(w)
    return ', '.join(f"{a} ({l})" for a,l in out)
V6=json.load(open(T+'/v6.json'));V6L=json.load(open(T+'/v6l.json'))
def keys6(id):
    v=V6[id];ks=[s.get('bg') for s in v['segs'] if s.get('bg')]
    if 'map' in v: ks+= [st['bg'] for st in v['map']['stops']]
    fl=[];[fl.extend(k if isinstance(k,list) else [k]) for k in ks];return fl
def keysL(id):
    v=V6L[id];return v['pool']+[v.get('hook2')]+[it.get('pk') for it in v['items'] if it.get('pk')]
# 3: recordings -> mp4
for q in ([] if len(sys.argv)>1 else  ['q1','q2','q3','q4']):
    d=f'{N}/rec/{q}'
    run(['ffmpeg','-nostdin','-v','error','-y','-f','concat','-safe','0','-i',f'{d}/list.txt','-vf','scale=1080:1920,fps=30,format=yuv420p','-c:v','libx264','-crf','18','-preset','medium','-an',f'{N}/w/{q}.mp4'])
def comp(parts,out):
    ins=[];fl=''
    for i,p in enumerate(parts):ins+=['-i',p];fl+=f'[{i}:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[v{i}];'
    fl+=''.join(f'[v{i}]' for i in range(len(parts)))+f'concat=n={len(parts)}:v=1:a=0[o]'
    run(['ffmpeg','-nostdin','-v','error','-y',*ins,'-filter_complex',fl,'-map','[o]','-c:v','libx264','-crf','18','-preset','medium','-an',out])
if len(sys.argv)==1 or '01-ask-site-thailand' in sys.argv[1:]: comp([f'{T}/sq1.mp4',f'{N}/w/q1.mp4',f'{T}/sq_diff.mp4',f'{T}/sq2.mp4',f'{N}/w/q2.mp4',f'{T}/sq_end.mp4'],f'{N}/w/ask_a.mp4')
if len(sys.argv)==1 or '02-ask-site-vietnam-laos' in sys.argv[1:]: comp([f'{T}/sq3.mp4',f'{N}/w/q3.mp4',f'{T}/sq_diff.mp4',f'{T}/sq4.mp4',f'{N}/w/q4.mp4',f'{T}/sq_end.mp4'],f'{N}/w/ask_b.mp4')
if len(sys.argv)==1 or '14-lodging' in sys.argv[1:]: comp([f'{T}/lod_a.mp4',f'{T}/lod_q.mp4',f'{N}/w/lk.mp4',f'{T}/lod_end.mp4'],f'{N}/w/lod.mp4')
JOBS=[('01-ask-site-thailand',f'{N}/w/ask_a.mp4',keys6('sq1')+keys6('sq_diff')+keys6('sq2')),
      ('02-ask-site-vietnam-laos',f'{N}/w/ask_b.mp4',keys6('sq3')+keys6('sq_diff')+keys6('sq4')),
      ('03-which-island-quiz',f'{T}/quiz_islands.mp4',keys6('quiz_islands')),
      ('04-mistakes-thailand',f'{T}/mi_th.mp4',keys6('mi_th')),
      ('05-mistakes-vietnam',f'{T}/mi_vn.mp4',keys6('mi_vn')),
      ('06-mistakes-india',f'{T}/mi_in.mp4',keys6('mi_in')),
      ('07-route-map-3-months',f'{T}/map3m.mp4',keys6('map3m')),
      ('08-vintage-chiang-mai',f'{T}/vintage_cm.mp4',keysL('vintage_cm')),
      ('11-route-order',f'{T}/route1.mp4',keys6('route1')),
      ('12-save-money',f'{T}/save1.mp4',keys6('save1')),
      ('13-scams',f'{T}/scam1.mp4',keys6('scam1')),
      ('14-lodging',f'{N}/w/lod.mp4',keys6('lod_a')+keys6('lod_q')),
      ('09-hidden-gems',f'{T}/gems.mp4',keysL('gems')),
      ('10-koh-tao-koh-phangan',f'{T}/isl.mp4',keysL('isl'))]
rep=[]
ONLY=sys.argv[1:]
if ONLY and ONLY[0]=='OLD':
    ks=[l.strip() for l in open(f'{T}/full_old.txt') if l.strip()] if len(ONLY)==1 else ONLY[1:]
    JOBS=[('old/'+k,f'{T}/{k}.mp4',keysL(k)) for k in ks];ONLY=[]
    os.makedirs(f'{N}/old',exist_ok=True)
for name,src,ks in JOBS:
    if ONLY and name not in ONLY: continue
    out=f'{N}/{name}.mp4';cr=crk([k for k in ks if k and ':' in k])
    if cr: make(src,out,'קרדיט צילום מוויקישיתוף:'[::-1]+'\n'+cr,crf=22,top=1490,fs=19,wrapw=80)
    else: run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-c:v','libx264','-crf','22','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','-an',out])
    pr=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height:format=duration,size','-of','json',out],capture_output=True,text=True).stdout)
    st=pr['streams'][0];fm=pr['format'];dur=float(fm['duration'])
    run(['ffmpeg','-nostdin','-v','error','-y','-i',out,'-vf',f'fps=12/{dur:.2f},scale=216:384,tile=6x2','-frames:v','1',f'{N}/sheet-'+name.replace('/','_')+'.jpg'])
    rep.append(f"{name}.mp4  {st['width']}x{st['height']}  {dur:.1f}s  {int(fm['size'])/1e6:.1f}MB  credits: {cr or 'own/none'}")
open(f'{N}/w/report.txt','a').write('\n'.join(rep));print('\n'.join(rep))
