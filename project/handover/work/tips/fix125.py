# uf125 (19.12.2026, Talia: "שכל הכרטיסיות יהיו באותו גודל"). In a booked destination the nights pill held every stay's
# dates ("8.12–NaN.NaN · 0 לילות + 8.12–16.12 · 8 לילות"), so it wrapped into a tall column and broke on a stay with no
# check-out. The dates already show in the 📅 chip beside it: the pill now shows only the nights (valid stays, no repeats), on one line.
import sys
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
def R(a,b):
    global s; c=s.count(a); assert c==1,(a[:60],c); s=s.replace(a,b)
R('const t = B.filter(b => b.dest === name && b.from).map(b => `${fmt(b.from)}–${fmt(b.to)} · ${nights(b) === 1 ? "לילה אחד" : nights(b) + " לילות"}`).join(" + ");',
  'const seen = new Set(), n = B.filter(b => b.dest === name && b.from && nights(b) > 0 && !seen.has(b.from + b.to) && seen.add(b.from + b.to)).reduce((a, b) => a + nights(b), 0);\n'
  '    const t = n ? (n === 1 ? "לילה אחד" : n + " לילות") : "";')
R('.gd-dest-head .gd-nights{min-width:0;flex:0 1 auto;text-align:center}',
  '.gd-dest-head .gd-nights{min-width:0;flex:0 0 auto;text-align:center;white-space:nowrap}')
# booked + dated: one green chip "✅ 22.12–24.12" instead of "📅 22.12–24.12" + "✅ יש לינה" on two lines, so the head stays one line
R('const hh = (dd2 ? `<span class="hm2-chip">📅 ${fd(pd(dd2.in))}–${fd(pd(dd2.out))}</span>` : "") + (bt ?',
  'const hh = dd2 && bt ? `<span class="hm2-chip ok" title="יש לינה">✅ ${fd(pd(dd2.in))}–${fd(pd(dd2.out))}</span>` : (dd2 ? `<span class="hm2-chip">📅 ${fd(pd(dd2.in))}–${fd(pd(dd2.out))}</span>` : "") + (bt ?')
open(p,'w',encoding='utf8').write(s); print('fix125 ok')
