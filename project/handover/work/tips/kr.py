import json,sys,re
# המלצות קו רונג שטליה אישרה 24.12.2026 (אומתו מול שני מקורות)
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.index('window.__RECS=');j=s.index('\n',i);raw=s[i+len('window.__RECS='):j];semi=raw.endswith(';')
R=json.loads(raw.rstrip(';'));K='קמפוט / קו רונג'
G='https://www.google.com/maps/search/?api=1&query='
q=lambda n:G+re.sub(r'\s+','+',n.strip())
CP='המלצה של מטיילים שהיו שם.'
N=[dict(id="kr-soksan",n="Sok San Beach (Long Beach)",cat="חוף",d="חוף ארוך ושקט בצד המערבי של האי, טוב ליום שלם ולשקיעה. בכפר סוק סאן יש מזח ומסעדות, וכ־5 דקות הליכה מהכפר יש מפל קטן עם בריכה.",c="רחוק מלונג סט: מגיעים באופנוע, בסירה מהמזח או בשביל ג׳ונגל. המפל קטן, ובסוף העונה היבשה הוא יכול להיות יבש. בגוגל מפות אפשר לחפש Long Beach Resort.",p="",m="Tripadvisor 4.1 · 117",u=q("Sok San Beach Koh Rong"),dist="בצד המערבי של קו רונג, רחוק מלונג סט"),
 dict(id="kr-bluehouse",n="Blue House Gym Long Set",cat="כושר",d="חדר כושר בלונג סט, לא גדול אבל יש בו מה שצריך. כניסה יומית כ־5 דולר.",c="פתוח כל יום 9:00–21:00. יש לו גם סניף בקוח טוץ׳.",p="כ־5 דולר ליום",m="",u=q("Blue House Gym Long Set Koh Rong"),dist="בלונג סט, ליד רחוב הברים"),
 dict(id="kr-chabad",n="בית חב״ד קו רונג",cat="מסעדה",d="בית חב״ד בלונג סט, האזור שבו נמצאים רוב הישראלים. יש תפילות, ארוחות שבת ומסעדה כשרה.",c="כדאי לבדוק באתר שלהם (chabadkohrong.com) מתי הם פתוחים.",p="",m="",u=q("Chabad Koh Rong"),dist="בלונג סט"),
 dict(id="kr-sunnyturkish",n="Sunny Turkish Fast Food",cat="מסעדה",d="מסעדה טורקית קטנה ברחוב הברים של לונג סט: פידה, קבב, ראפים וסלטים טריים.",c="פתוח כל יום, בערך 11:00–22:00.",p="",m="5.0 · 224 ביקורות",u=q("Sunny Turkish Fast Food Koh Rong"),dist="ברחוב הברים בלונג סט")]
L=R[K];have={x['id'] for x in L}
for x in N:
  if x['id'] in have: continue
  x.update(w="",ig="",ph="",far=False,cp=CP);L.append(x)
s=s[:i]+'window.__RECS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+s[j:]
open(dst,'w',encoding='utf-8').write(s);print('kr ok',len(L))
