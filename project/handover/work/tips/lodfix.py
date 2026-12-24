# uf113: lodging facts corrected 17.12.2026 (Agoda, 10-12.2.2027)
import sys
p=sys.argv[1];t=open(p,encoding='utf-8').read()
R=[('"n":"Urban Kandy City Hotel","p":"כ־33 ₪ ללילה"','"n":"Urban Kandy City Hotel","p":"כ־78 ₪ ללילה כולל מסים (אגודה, ל־10–12 בפברואר 2027)"'),
('"c":"אין בבוקינג תמונה של החדר הזוגי. כמו בכל הוסטל, יכול להיות רעש בערב."','"c":"כמו בכל הוסטל, יכול להיות רעש בערב."'),
('"f":["חדר קינג עם מזגן ומקלחת פרטית, כ־16 מ״ר"','"f":["חדר סופיריור דאבל קינג עם מזגן, מקלחת פרטית ונוף לאגם, 25 מ״ר. החדר בהיר ונקי"')]
for a,b in R:
  assert t.count(a)==1,a[:40]; t=t.replace(a,b)
import re
def _drop(t,name):
  # remove every JSON object whose "n" is name, plus the tags-map entry
  while True:
    m=re.search(r'\{"n":\s*"'+re.escape(name)+'"',t)
    if not m: break
    i=m.start();d=0;j=i;ins=False;esc=False
    while True:
      c=t[j]
      if ins:
        if esc: esc=False
        elif c=='\\': esc=True
        elif c=='"': ins=False
      else:
        if c=='"': ins=True
        elif c=='{': d+=1
        elif c=='}':
          d-=1
          if d==0: break
      j+=1
    j+=1
    if t[j:j+1]==',': j+=1
    elif t[j:j+2]==', ': j+=2
    elif t[i-1:i]==',': i-=1
    elif t[i-2:i]==', ': i-=2
    t=t[:i]+t[j:]
  t=re.sub(r'"'+re.escape(name)+r'":\[[^\]]*\],?','',t)
  t=re.sub(r'"'+re.escape(name)+r'":null,?','',t)
  t=re.sub(r'\["'+re.escape(name)+r'",[^\]]*\],?\n?','',t)
  return t
t=_drop(t,"Live Free Hostel Varanasi")
assert "Live Free Hostel Varanasi" not in t,'livefree left'
open(p,'w'
,encoding='utf-8').write(t);print('lodfix ok')
