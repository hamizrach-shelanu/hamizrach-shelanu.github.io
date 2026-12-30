import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
a="(async()=>{const __log=[];\n";assert s.count(a)==1
s=s.replace(a,a+open('punct.src.js',encoding='utf8').read()+"\n")
open(p,'w',encoding='utf8').write(s);print('punct ok')
