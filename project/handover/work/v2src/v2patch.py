# V2 = the original design, refined. Applies to a copy of the build output (dir arg): colour fixes, index.html head, v2.css.
# Usage: python3 v2patch.py ../site     (idempotent)
import sys,re,os,shutil,hashlib
D=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__))
SWAP={'d9622b':'bb4f1d','d9612a':'bb4f1d','b45a2a':'9a4520'}   # same hue, one step deeper: white on it 4.9:1, it on cream 4.9:1
for f in ('main.css','bundle.js'):
  p=os.path.join(D,f); s=open(p,encoding='utf-8').read(); n=0
  for a,b in SWAP.items():
    s,k=re.subn(a,b,s,flags=re.I); n+=k
  open(p,'w',encoding='utf-8').write(s); print(f,'colour swaps',n)
shutil.copy(os.path.join(HERE,'v2.css'),os.path.join(D,'v2.css'))
css_v=hashlib.sha1(open(os.path.join(D,'v2.css'),'rb').read()).hexdigest()[:8]
p=os.path.join(D,'index.html'); s=open(p,encoding='utf-8').read()
s=re.sub(r'<!--v2-->.*?<!--/v2-->','',s,flags=re.S)
ver=re.search(r'bundle\.js\?v=(\w+)',s).group(1)
head=('<!--v2--><meta name="description" content="מדריך טיול אישי למזרח: לינות שנבדקו, מסלולים, ויזות, תקציב והמלצות מטיילים לשמונה מדינות.">'
 '<meta name="theme-color" content="#bb4f1d">'
 '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Ccircle cx=%2732%27 cy=%2732%27 r=%2730%27 fill=%27%23bb4f1d%27/%3E%3Cpath d=%27M14 40q18-22 36 0%27 stroke=%27%23fff4e4%27 stroke-width=%275%27 fill=%27none%27/%3E%3C/svg%3E">'
 '<link rel="preload" href="assets/YGLGW472.woff2" as="font" type="font/woff2" crossorigin>'
 '<link rel="preload" href="assets/ASWH2R37.woff2" as="font" type="font/woff2" crossorigin>'
 f'<link rel="preload" href="bundle.js?v={ver}" as="script">'
 f'<link rel="stylesheet" href="v2.css?v={css_v}"><!--/v2-->')
s=s.replace('<link rel="stylesheet" href="main.css">','<link rel="stylesheet" href="main.css">'+head,1)
open(p,'w',encoding='utf-8').write(s); print('index.html head ok, v2.css',css_v)
