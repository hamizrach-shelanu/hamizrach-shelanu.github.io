# תיקון 134: הוספה ליומן באייפון. באייפון הקובץ נפתח בחלון נפרד שלא רואה את הקובץ שנוצר באתר, ולכן מופיע דף ריק.
# באייפון שולחים את תוכן היומן לדף cal.html בתוך הקישור עצמו, והדף פותח אותו ליומן.
import re,sys
p=sys.argv[1] if len(sys.argv)>1 else 'out/bundle.js'
import shutil,os
shutil.copy('cal.src.html',os.path.join(os.path.dirname(p),'cal.html'))
s=open(p).read()
if '__saveIcs' in s: print('fix134 כבר הוחל');raise SystemExit
R=re.compile(r'const a = document\.createElement\("a"\); a\.href = URL\.createObjectURL\(new Blob\(\[(.+?)\], \{ type: "text/calendar;charset=utf-8" \}\)\); a\.download = (.+?); document\.body\.appendChild\(a\); a\.click\(\); setTimeout\(\(\) => \{ URL\.revokeObjectURL\(a\.href\); a\.remove\(\); \}, 1000\);')
s,n=R.subn(lambda m:f'window.__saveIcs({m.group(1)}, {m.group(2)});',s)
assert n==3,n
helper='''window.__saveIcs=(txt,name)=>{const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(ios){const b=btoa(unescape(encodeURIComponent(txt))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');const u='cal.html#'+encodeURIComponent(name)+'|'+b;
  const w=window.open(u,'_blank');if(!w)location.href=u;return;}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/calendar;charset=utf-8"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);};
'''
i=s.find('const ICS_ITEMS');assert i>0
s=s[:i]+helper+s[i:]
open(p,'w').write(s);print('fix134 תוקנו',n,'מקומות')
