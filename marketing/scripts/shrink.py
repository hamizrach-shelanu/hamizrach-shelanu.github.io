import json,hashlib,sys,shutil,os
S='/tmp/claude-0/s/132821562322/scratchpad';T=S+'/tt';sys.path.insert(0,S);from credov import make
C=json.load(open(S+'/credits_burned.json'));h=lambda k:hashlib.md5(k.encode()).hexdigest()[:6]
V4=json.load(open(T+'/v4.json'));V5=json.load(open(T+'/v5.json'))
J=[('r_'+h(k),f'{T}/recout/{k}.mp4',28) for k in V4]+[('l_'+h(k),f'{T}/listout/{k}.mp4',28) for k in V5]+[('choose1',T+'/choose1.mp4',26)]
J+=[(i,f'{S}/orig_share/{i}.mp4',25) for i in ['g1','g2','g3','tt1','tt2','tt3','cq3','m1','m2','cq1','cq5']]
for i,src,crf in J:
    make(src,f'{S}/share/{i}.mp4','Credits (Wikimedia Commons): '+C[i],crf=crf);print(i,os.path.getsize(f'{S}/share/{i}.mp4')//1024,flush=True)
print('done')
