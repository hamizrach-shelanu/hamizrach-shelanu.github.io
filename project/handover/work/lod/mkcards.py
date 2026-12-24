# approved-by-me candidates -> swipe cards (photos downloaded from cf.bstatic.com). usage: python3 mkcards.py picks.json
import json,sys,os,re,subprocess,hashlib
P=json.load(open(sys.argv[1]));S='../swipe/site';C=json.load(open(S+'/cards.json'))
have={c['id'] for c in C}
for x in P:
  cid='lg-'+re.sub(r'[^a-z0-9]+','-',x['n'].lower()).strip('-')[:40]
  if cid in have: continue
  ims=[]
  for i,u in enumerate(x['photos'][:5]):
    u=re.sub(r'https://[^/]+/','https://cf.bstatic.com/',u);u=re.sub(r'/(max|square)\d+(x\d+)?/','/max1024x768/',u)
    f='img/%s-%d.jpg'%(cid,i)
    r=subprocess.run(['curl','-s','-m','25','-o',S+'/'+f,'-w','%{http_code}',u],capture_output=True,text=True)
    if r.stdout=='200' and os.path.getsize(S+'/'+f)>5000:
      subprocess.run(['python3','-c',"from PIL import Image;im=Image.open('%s').convert('RGB');im.thumbnail((900,900));im.save('%s',quality=72,optimize=True)"%(S+'/'+f,S+'/'+f)])
      ims.append(f)
  C.append({"id":cid,"deck":"לינות · "+x['dest'],"imgs":ims,"t":x['n'],"en":x.get('area',''),"tag":x['dest'],"s":x['why'],
    "f":[["מחיר",x['price']],["מיקום",x['loc']],["ביקורות",x['rev']]],"u":x['u'],"ul":"לעמוד בבוקינג"})
  print(cid,len(ims))
json.dump(C,open(S+'/cards.json','w'),ensure_ascii=False,indent=0)
