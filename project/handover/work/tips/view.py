# תצוגה קצרה ונוחה. שימוש: python3 view.py out/bundle.js . אחרי way.py ולפני smooth.py
import sys,json,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
P=json.load(open('picks.json',encoding='utf8'))
for d,L in P.items():
    assert len(L)==len(set(L)),d
    for i in L: assert f'"{i}"' in s,(d,i)
j=open('view.src.js',encoding='utf8').read().replace('__PK__',json.dumps(P,ensure_ascii=False))
e="try{document.documentElement.classList.add('gd-ready');}catch(e){}";assert s.count(e)==1
s=s.replace(e,"try{__log.push(\"view.js\"+': '+String(await (async()=>{\n"+j+"\n})()).slice(0,80));}catch(e){__log.push(\"view.js\"+' ERR '+e);}\n"+e)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
# חיפוש שמוביל לתוך כרטיס לינה קצר פותח אותו
rep('if (a.classList && a.classList.contains("rc-card")) window.__wayOpen','if (a.classList && (a.classList.contains("rc-card") || a.classList.contains("gd-lodge"))) window.__wayOpen',s.count('if (a.classList && a.classList.contains("rc-card")) window.__wayOpen'))
# המסננים יושבים בתוך שורה אחת, אז מה שמתווסף אחריהם נכנס אחרי השורה
rep('body.insertBefore(bar, body.querySelector(".rc-cats")?.nextSibling || body.firstChild);','body.insertBefore(bar, (body.querySelector(":scope>.vf") || body.querySelector(":scope>.rc-cats"))?.nextSibling || body.firstChild);')
rep('const cats = body.querySelector(".rc-cats");\n  if (cats) cats.after(wrap);','const cats = body.querySelector(":scope>.vf") || body.querySelector(".rc-cats");\n  if (cats) cats.after(wrap);')
open(p,'w',encoding='utf8').write(s);print('view',len(P))
