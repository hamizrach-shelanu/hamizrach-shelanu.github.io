# Nights quiz ranges that the Japan data sets (Talia 16.12.2026: times that did not make sense)
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
for a,b in [('"נארה": { r: [1, 1]','"נארה": { r: [0, 1]'),('"סאפורו": { r: [3, 5]','"סאפורו": { r: [2, 4]')]:
    n=s.count(a)
    if n!=1: print('postfix: anchor count',n,a); continue
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s);print('postfix ok')
