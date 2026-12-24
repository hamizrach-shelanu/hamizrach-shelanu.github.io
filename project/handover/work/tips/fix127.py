# uf127b (19.12.2026, Talia approved "א"): audit fixes in Koh Tao.
# Nang Yuan entry is 250 baht per adult since 2026 (theworldtravelguy, visitthailandtoday, thebackpackingfamily).
# Majestic Spa is in Sairee (plus code 4R2H+3VC = 10.100,99.830; khaosanroad + visitthailandtoday), not south of Mae Haad.
import sys
d=sys.argv[1]; p=d+'/bundle.js'; s=open(p,encoding='utf8').read()
def R(a,b):
    global s; c=s.count(a); assert c>=1,(a[:60],c); s=s.replace(a,b)
R('"p":"כניסה כ-100 באט לאדם ועוד מונית סירה, כ-80-120 ש\\"ח לשניים"','"p":"כניסה 250 באט למבוגר (במזומן במזח) ועוד מונית סירה, כ-100-140 ש\\"ח לשניים"')
R('"d":"ספא ועיסויים דרומית למאה האד."','"d":"ספא ועיסויים בסאירי."')
R('"dist":"דרומית למאה האד, קרוב למזח"','"dist":"בסאירי, כ־10 דק׳ בקטנוע ממזח מאה האד"')
R('"c":"יקר יחסית. לא להתבלבל עם Majestic Sea View Resort.","p":"יקר"','"c":"לא להתבלבל עם Majestic Sea View Resort.","p":"עיסוי תאילנדי שעה כ־300-350 באט"')
open(p,'w',encoding='utf8').write(s); print('fix127 ok')
# Tanote Bay (Talia 19.12: "תשים את המקום השני תחת חוף"): category חוף; the price field held a drive time.
# Free entry: thaiholidayguide.com/attraction/tanote-bay, wanderlog, snorkeling-report (snorkel rental ~200 baht).
s=open(p,encoding='utf8').read()
R('"id":"kt-tanote","n":"Tanote Bay","cat":"מקום ליד"','"id":"kt-tanote","n":"Tanote Bay","cat":"חוף"')
R('"p":"כ-20 דקות נסיעה מסאירי","m":"Google 4.6 · 1,290"','"p":"חינם. השכרת ציוד שנורקלינג כ־200 באט","m":"Google 4.6 · 1,290"')
open(p,'w',encoding='utf8').write(s); print('fix127 tanote ok')
