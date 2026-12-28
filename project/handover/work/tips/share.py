# "ההמלצות שלי": דף המלצות אישי בקישור. שימוש: python3 share.py out/bundle.js . אחרי view.py ולפני smooth.py
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
j=open('share.src.js',encoding='utf8').read()
e="try{document.documentElement.classList.add('gd-ready');}catch(e){}"
rep(e,"try{__log.push(\"share.js\"+': '+String(await (async()=>{\n"+j+"\n})()).slice(0,80));}catch(e){__log.push(\"share.js\"+' ERR '+e);}\n"+e)
rep('  now: nowStop,\n','  now: nowStop, goRec: goRecFav, goLodge, goDest,\n')
# הטיפ של מי שהמליץ מופיע גם במועדפים
tip='${v.tip ? `<span>${v.by ? "הטיפ של " + esc(v.by) + ": " : ""}${esc(v.tip)}</span>` : ""}'
rep('<span>${esc(v.cat || "המלצה")}</span>','<span>${esc(v.cat || "המלצה")}</span>'+tip)
rep('<span>${v.p ? esc(v.p) : ""}</span><span class="hm2-fa">','<span>${v.p ? esc(v.p) : ""}</span>'+tip+'<span class="hm2-fa">')
open(p,'w',encoding='utf8').write(s);print('share')
