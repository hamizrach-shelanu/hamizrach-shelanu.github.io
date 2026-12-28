# נוחות בדרך (טליה ביקשה 27.12.2026). שימוש: python3 way.py out/bundle.js
import sys,json,os
p=sys.argv[1];s=open(p,encoding='utf8').read()
j=open('way.src.js',encoding='utf8').read().replace('__OH__',open('hours.json').read()).replace('__MP__',json.dumps(list(json.load(open(os.path.join(os.path.dirname(p),'maps.json'),encoding='utf8'))),ensure_ascii=False))
e="try{document.documentElement.classList.add('gd-ready');}catch(e){}";assert s.count(e)==1
s=s.replace(e,"try{__log.push(\"way.js\"+': '+String(await (async()=>{\n"+j+"\n})()).slice(0,80));}catch(e){__log.push(\"way.js\"+' ERR '+e);}\n"+e)
# חיפוש שמוביל לתוך כרטיס קצר פותח אותו
o='if (a.tagName === "DETAILS" && !a.open) a.open = true;';n=s.count(o);assert n>=2,n
s=s.replace(o,'if (a.classList && a.classList.contains("rc-card")) window.__wayOpen && window.__wayOpen(a); else '+o)   # else: אחת הלולאות היא בלי סוגריים
# השם במועדפים בלי תגית המחיר שנוספת לכותרת
a='n: (card.querySelector(".rc-n")?.textContent || "").trim(), r: 1';assert s.count(a)==1;s=s.replace(a,a.replace('?.textContent','?.firstChild?.textContent'))
open(p,'w',encoding='utf8').write(s);print('way',n)
