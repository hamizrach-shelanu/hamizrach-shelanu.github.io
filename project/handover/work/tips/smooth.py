# גלילה חלקה בלי קפיצות (טליה ביקשה 27.12.2026). שימוש: python3 smooth.py out . חייב לבוא אחרון, אחרי way.py.
# 1. חלקים שמתווספים אחרי טעינה, החלפת מדינה או פתיחה: כל המשקיפים רצים מיד ולא אחד אחרי השני, והאזור מוצג רק כשהוא שלם.
# 2. גרסה חדשה נבדקת בזמן מסך הפתיחה בלבד. אחרי שהאתר מוצג אין רענון עצמי, רק הודעה קטנה.
import sys,re
o=sys.argv[1];p=o+'/bundle.js';s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a));s=s.replace(a,b)
rep("(async()=>{const __log=[];\n","(async()=>{const __log=[];\n"+open('smooth-head.src.js',encoding='utf8').read()+"\n")
rep("setInterval(place, 1500); place();\nreturn \"upgrades2 ok\"","setInterval(place, 1500); place(); window.__u2Place = place;\nreturn \"upgrades2 ok\"")
rep('window.__rcMap = (box, key, cur) =>','window.__rcMapLoad = load;\nwindow.__rcMap = (box, key, cur) =>')
rep('if (!window.__updWired) {','if (false) {   // הוחלף בבדיקה בזמן מסך הפתיחה (smooth.py)\n ')
rep("try{document.documentElement.classList.add('gd-ready');}catch(e){}","try{await __smReady();}catch(e){}\ntry{document.documentElement.classList.add('gd-ready');}catch(e){}")
# שני תיקוני הטקסט שסורקים את כל הדף רצים פעם אחת בסוף, ולא בכל שלב
rep("window.__coal=f=>","window.__coalL=f=>{let p=0;const r=()=>{if(!p)return;if(window.__smBusy&&window.__smBusy()&&p++<120)return void window.setTimeout(r,16);p=0;try{f()}catch(e){console.warn('coal',e)}};return()=>{if(!p){p=1;window.setTimeout(r,16)}}};\nwindow.__coal=f=>")
rep("window.__coal(()=>{window.__fixObs.disconnect()","window.__coalL(()=>{window.__fixObs.disconnect()")
rep("window.__coal(thFix)","window.__coalL(thFix)")
open(p,'w',encoding='utf8').write(s)
p=o+'/index.html';h=open(p,encoding='utf8').read()
v=re.search(r'bundle\.js\?v=([\w-]+)',h)[1]
j=open('smooth-page.src.js',encoding='utf8').read().replace('__V__',v)
h=re.sub(r'<script id="smv">.*?</script>','',h,flags=re.S)
a='<head><meta charset="utf-8">';assert h.count(a)==1
h=h.replace(a,a+'<script id="smv">'+j+'</script>');open(p,'w',encoding='utf8').write(h)
print('smooth',v)
