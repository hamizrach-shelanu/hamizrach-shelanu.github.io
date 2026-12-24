import json,os,subprocess,sys,shutil
S='.';T=S+'/tt';SH=S+'/share'
src_code=open(S+'/finalize2.py').read().split('mode=sys.argv[1]')[0]
exec(src_code)
EC=json.load(open(S+'/endcut.json'))
END={'own1':'עוד מקומות מקו פנגן וקו טאו','types1':('איזה טיול יצא לכם?','כתבו בתגובות'),'choose1':('איפה הייתם מתחילים?','כתבו בתגובות'),
'm1':'עוד מקומות כאלה','m2':'עוד מקומות כאלה','cq1':'עוד תשובות כאלה','cq2':'עוד תשובות כאלה','cq3':'עוד תשובות כאלה','cq4':'עוד תשובות כאלה','cq5':'עוד תשובות כאלה',
'tip_th':'עוד טיפים לתאילנד','tip_vn':'עוד טיפים לווייטנאם','tip_la':'עוד טיפים ללאוס','tip_kh':'עוד טיפים לקמבודיה','tip_jp':'עוד טיפים ליפן',
'tt1':'כל הלינות שבדקנו','tt2':'עוד מקומות בלאוס','tt3':'עוד מווייטנאם','g1':('כמה ניחשתם?','כתבו בתגובות'),'g2':('לאן הייתם טסים קודם?','כתבו בתגובות'),'g3':('מה בחרתם?','כתבו בתגובות'),
'd_asst':'שאלו את העוזר שאלה משלכם','d_quiz':'גלו איזה יעד מתאים לכם','d_route':'בנו מסלול משלכם'}
BG=['ph:own_p3','clip:own12','ph:own_p1','clip:own9','ph:own_p8','clip:own11','ph:own_p6','ph:own_p4','clip:own8','ph:own_p7']
CRF={'tip':26,'d_':27}
ids=sys.argv[1:] or list(END)
V=json.load(open(T+'/v6.json'))
for n,i in enumerate(ids):
  e=END[i];e=(e,'הכול במדריך · קישור בביו') if isinstance(e,str) else e
  V['E_'+i]={'segs':[{'k':'end','len':54,'bg':BG[n%len(BG)],'e':list(e)}]}
json.dump(V,open(T+'/v6.json','w'),ensure_ascii=False,indent=1)
os.makedirs(S+'/share_bak_ends',exist_ok=True)
for i in ids:
  print('מתחיל',i,flush=True)
  subprocess.run(['node','r6.js','E_'+i],cwd=T,check=True,capture_output=True,timeout=900)
  src=f'{T}/{i}.mp4' if os.path.exists(f'{T}/{i}.mp4') else (f'{S}/demo/{i}.mp4' if i.startswith('d_') else f'{SH}/{i}.mp4')
  if src.startswith(SH): shutil.copy(src,f'{S}/share_bak_ends/{i}_src.mp4');src=f'{S}/share_bak_ends/{i}_src.mp4'
  d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
  cut=d-EC[i]['end_len']
  tmp=f'{S}/_cat_{i}.mp4'
  subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',src,'-i',f'{T}/E_{i}.mp4','-filter_complex',f"[0:v]trim=0:{cut:.2f},setpts=PTS-STARTPTS,scale=1080:1920,fps=30,format=yuv420p[a];[1:v]scale=1080:1920,fps=30,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0[v]",'-map','[v]','-c:v','libx264','-crf','16','-preset','medium',tmp],check=True)
  cr=CB.get(i,'')
  if not cr and i.startswith('tip_'): cr=crk(['clip:'+x for x in V3[i]['clips']])
  if not cr and i=='types1': cr=crk([('ph:'+r['ph']) if r.get('ph') else ('clip:'+r['clip']) for r in V3[i]['items'] if r.get('ph') or r.get('clip')])
  if os.path.exists(f'{SH}/{i}.mp4') and not os.path.exists(f'{S}/share_bak_ends/{i}.mp4'): shutil.copy(f'{SH}/{i}.mp4',f'{S}/share_bak_ends/{i}.mp4')
  crf=next((v for k,v in CRF.items() if i.startswith(k)),28)
  if cr: make(tmp,f'{SH}/{i}.mp4','קרדיט צילום מוויקישיתוף:'[::-1]+'\n'+cr.replace(' · ',', '),crf=crf,top=1490,fs=19,wrapw=80)
  else: subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',tmp,'-c:v','libx264','-crf',str(crf),'-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{SH}/{i}.mp4'],check=True)
  os.remove(tmp);print('הושלם',i,'קרדיט' if cr else 'בלי קרדיט',flush=True)
