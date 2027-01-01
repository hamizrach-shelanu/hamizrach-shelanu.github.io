import json,re,math,sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.index('window.__RECS=');j=s.index('\n',i);raw=s[i+len('window.__RECS='):j];semi=raw.endswith(';')
R=json.loads(raw.rstrip(';'))
K='פאי';L=(19.3589,98.4410)
G='https://www.google.com/maps/search/?api=1&query='
NOR='לא מצאנו ציון ביקורות. כדאי להציץ בגוגל לפני שהולכים'
CP='המלצה של מטיילים שהיו שם.'
def hv(a,b):
  p1,p2=map(math.radians,(a[0],b[0]));dl=math.radians(b[1]-a[1]);dp=p2-p1
  return 2*6371*math.asin(math.sqrt(math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2))
def r5(m):return max(5,int(round(m/5.0))*5)
def dist(p):
  k=hv(L,p);road=k*1.3
  if k<0.15:return 'ממש ליד רחוב ההליכה'
  if road<=1.8:return 'בעיירה פאי · כ־%d דק׳ ברגל מרחוב ההליכה'%r5(road/4.5*60)
  km=('%.1f'%road).replace('.0','') if road<3 else str(int(round(road)))
  return 'כ־%s ק״מ מרחוב ההליכה, כ־%d דק׳ בקטנוע'%(km,r5(road/28*60+3))
def q(n):return G+re.sub(r'\s+','+',n.strip()).replace('&','%26')
N=[
# id, cat, name, d, c, p, pin or manual dist, maps query, m
("pai-morpaeng","אטרקציה","Mor Paeng Waterfall","מפל מדורג בין סלעים חלקים, עם בריכות קטנות לטבול בהן ביום חם.","הסלעים חלקלקים. בעונה היבשה יש פחות מים.","לפי רוב המקורות כ־100 באט לזרים (כ־10 ₪), ועוד תשלום קטן על חניה","כ־9 ק״מ מרחוב ההליכה, כ־20 דק׳ בקטנוע","Mor Paeng Waterfall Pai","Google 4.1 · כ־1,900"),
("pai-huachang","אטרקציה","Hua Chang Waterfall","מפל משולש בתוך הג׳ונגל, בסוף מסלול הליכה עם חציות נחל. כמעט אין שם אנשים.","לפי מדריכי טיולים זו הליכה ארוכה של כמה שעות, והכניסה לשביל קלה לפספס. יוצאים מוקדם, עם מים ונעליים שמתאימות למים.","חינם","כ־7 ק״מ בקטנוע עד תחילת השביל, ומשם ברגל","Hua Chang Waterfall Pai",NOR),
("pai-hotsprings-resort","ספא","Pai Hotsprings Spa Resort","ריזורט עם בריכות של מים חמים ממעיין. אפשר להיכנס לבריכות גם בלי ללון שם, בתשלום.","את מחיר הכניסה למי שלא לן במקום כדאי לבדוק מראש.","",(19.30881,98.46188),"Pai Hotsprings Spa Resort",NOR),
("pai-saingam","אטרקציה","Sai Ngam Hot Spring","בריכה טבעית של מים חמימים בתוך יער, מהמעיינות החמים שמטיילים הכי ממליצים עליהם סביב פאי. הכי נעים להגיע מוקדם בבוקר, לפני שמתמלא.","יש כמה מעיינות חמים סביב פאי. החלופה הקרובה יותר היא Tha Pai Hot Springs בפארק הלאומי, כ־8 ק״מ דרומה. דמי הכניסה מופיעים במקורות שונים בסכומים שונים.","","כ־20 ק״מ מרחוב ההליכה, כ־35 דק׳ בקטנוע","Sai Ngam Hot Spring Pai",NOR),
("pai-twohuts","אטרקציה","Two Huts Pai","נקודת תצפית על גבעה עם שתי בקתות ונוף לעמק. יושבים לשקיעה עם קפה או משקה פשוט.","פתוח בערך 11:00–21:00. האוכל והקפה בסיסיים, באים בשביל הנוף.","",(19.322,98.45527),"Two Huts Pai","Google 4.7 · 1,358"),
("pai-nilin","בית קפה","NiliN Cafe at Pai","עגלת קפה קטנה.","","",(19.35558,98.44531),"NiliN Cafe at pai",NOR),
("pai-ganita","בית קפה","Ganita Cafe","בית קפה במרכז העיירה.","","",(19.35777,98.44097),"Ganita Cafe Pai",NOR),
("pai-nigiri","מסעדה","Nigiri House","מסעדת סושי.","","",(19.3576,98.4394),"Nigiri house restaurant Pai",NOR),
("pai-limoncello","מסעדה","Limoncello Italian Restaurant & Wine Bar","מסעדה איטלקית ובר יין.","","",(19.35833,98.44462),"Limoncello Italian Restaurant & Wine Bar Pai",NOR),
("pai-siam","מסעדה","Pai Siam Bar & Bistro","אוכל תאילנדי.","","",(19.35894,98.44483),"Pai Siam Bar & Bistro",NOR),
("pai-time","בית קפה","Time Cafe and Bistro","בית קפה וביסטרו עם תפריט ארוחות בוקר, למשל ביצים בנדיקט, סלמון מעושן, בייגלים וקערות סמותי, ובצהריים גם סלטים וכריכים.","לפי מדריך אחד הוא סגור בימי ראשון, אז כדאי לבדוק לפני שמגיעים.","",(19.35884,98.44422),"Time Cafe and Bistro Pai","ציון 4.5–4.6 · כ־300 ביקורות (Wanderlog)"),
("pai-nordic","בית קפה","Nordic","בית קפה.","לא מצאנו אותו במפות או באתרים, אז הקישור הוא חיפוש בגוגל מפות. כדאי לבדוק שהוא פתוח לפני שהולכים.","","בפאי","Nordic cafe Pai",NOR),
("pai-crispy","שוק","עוף קריספי וייטנאמי בשוק","דוכן עוף קריספי בסגנון וייטנאמי בשוק הלילה של רחוב ההליכה.","זה דוכן ואין לו עמוד משלו. מחפשים אותו בשוק בערב.","",(19.35889,98.44375),"Pai Walking Street",""),
("pai-nongbeer","מסעדה","Nong Beer Restaurant","מסעדה תאילנדית.","","",(19.36086,98.43985),"Nong Beer Restaurant Pai",NOR),
("pai-dearyourmind","בית קפה","Dear Your Mind","בית קפה יפה עם נוף לשדות, באווירה שאנטית ורגועה מאוד. מגישים קפה ותה צ׳אי.","יש רק שתייה, אין אוכל.","",(19.3624,98.44788),"Dear Your Mind Pai",NOR),
("pai-truffles","מסעדה","Truffles","ברחוב ההליכה.","לא מצאנו אותו במפות או באתרים, אז הקישור הוא חיפוש בגוגל מפות. כדאי לבדוק לפני שהולכים.","","ברחוב ההליכה","Truffles Pai Walking Street",NOR),
("pai-spirit","מסעדה","Spirit Bar & Jewelry","בר עם מוזיקה חיה ברוב הערבים, ובצמוד אליו חנות של תכשיטי אבנים בעבודת יד. יש גם גג שממנו רואים את השקיעה.","באים בעיקר בשביל האווירה והמוזיקה. המשקאות במחיר נוח, והתכשיטים לא בהכרח זולים.","בירה קטנה כ־70 באט (כ־7 ₪), לפי ביקורת",(19.35931,98.44248),"Spirit Bar & Jewelry Pai","ציון 4.7 · 248 ביקורות (לפי Wanderlog)"),
("pai-hommy","כושר","Hommy Pai Fitness Club","חדר כושר.","","",(19.357,98.4432),"Hommy Pai Fitness Club",NOR),
("pai-joy","כושר","Joy Yoga Studio","סטודיו קטן ואהוב לשיעורי יוגה בערסלים (Aerial). לפי הביקורות מתאים גם למתחילים.","לוח השיעורים משתנה, אז כדאי לבדוק מראש מתי יש שיעור ערסלים.","כ־300 באט לשיעור ערסלים (כ־30 ₪)","ברחוב Mae Hi, מחוץ למרכז העיירה","Joy Yoga Studio Pai","ציון 4.9–5 · עשרות ביקורות (לפי אתרים שמרכזים ביקורות)"),
("pai-bodhi","כושר","Bodhi Tree Yoga","סטודיו ליוגה.","","",(19.35707,98.44103),"Bodhi Tree Yoga Pai",NOR),
("pai-mua","קניות","MU@Pai","חנות תכשיטים קטנה ליד Cafe De Pai. עגילים במחיר נמוך, ולפי מטיילת שקנתה שם הם לא משחירים.","","עגילים מ־40 באט (כ־4 ₪)","בעיירה פאי, ליד Cafe De Pai","MU@Pai",NOR),
("pai-naskitchen","מסעדה","Na's Kitchen","מסעדה משפחתית קטנה ופשוטה, באים בשביל הקארי. מטיילים ממליצים על קארי מסמן, קארי פננג ושייק קוקוס.","לפי הדף שלה בגוגל פתוחה בעיקר שישי עד ראשון בערב, 17:00–22:00, ויש מטיילים שהגיעו ומצאו סגור. כדאי לבדוק בגוגל מפות לפני שהולכים. בלי מזגן.","זול",(19.35762,98.441378),"Na's Kitchen Pai","Google 4.6 · 1,095"),
("pai-twosisters","מסעדה","Two Sisters Restaurant","מסעדה בורמזית ותאילנדית קטנה, מחוץ לעיירה. ממליצים על תבשיל הבקר הבורמזי, סלט עלי תה וקאו סוי.","פתוח כל יום 09:00–18:30, אז מתאים לצהריים ולא לארוחת ערב. נוח להגיע בקטנוע.","זול",(19.362993,98.451635),"Two Sisters Restaurant Pai","Google 4.8 · 1,363"),
("pai-mayaburger","מסעדה","Maya Burger Queen","המבורגרים ביתיים במרכז, עם הרבה אפשרויות צמחוניות וצ׳יפס עם מיונז שום.","פתוח כל יום 13:00–22:00. יש שכותבים שהמנות לא גדולות.","",(19.357594,98.444403),"Maya Burger Queen Pai","Google 4.3 · 1,087"),
("pai-khaosoipai","מסעדה","Khao Soi Pai","מקום קטן לקאו סוי, מרק הקארי והאטריות של צפון תאילנד. יש עם בקר, עוף או צמחוני.","פתוח כל יום 09:00–20:00. יש בפאי כמה מקומות עם שם דומה, אז כדאי להיכנס דרך הקישור.","כ־60–80 באט לקערה",(19.357316,98.439164),"Khao Soi Pai restaurant","Google 4.9 · 391"),
# המלצות שטליה קיבלה, 24.12.2026
("pai-thapai","אטרקציה","Tha Pai Hot Spring","מעיינות חמים בתוך פארק לאומי, עם בריכות טבילה בין העצים. המים חמים כמו ג׳קוזי, אז הכי כיף ביום קריר או מוקדם בבוקר.","המעיין הראשי רותח, כ־80 מעלות, והוא לצפייה בלבד. טובלים רק בבריכות הקרירות יותר. פתוח בערך 08:00–17:00.","כ־300 באט למבוגר זר (כ־30 ₪)","כ־8 ק״מ מרחוב ההליכה, כ־20 דק׳ בקטנוע","Tha Pai Hot Spring",NOR),
("pai-bombowls","בית קפה","Bom Bowls","בית קפה טבעוני קטן לקערות אסאי וסמוזי ולפנקייקים. קערת האסאי היא המנה שהכי משבחים.","סוגרים מוקדם, בערך ב־16:00–16:30. יום הסגירה שונה ממקור למקור, אז כדאי לבדוק בגוגל מפות לפני שהולכים.","","באזור Mae Hi בפאי","Bom Bowls Pai","Tripadvisor 4.5 · 47"),
("pai-hungrybird","בית קפה","Hungry Bird","מקום לבראנץ׳ עם אוכל מערבי ותאילנדי, שייקים וקפה.","לא מצאנו שעות פתיחה מאומתות, אז כדאי לבדוק בגוגל מפות לפני שהולכים.","","ברחוב Rat Damrong, במרכז העיירה","Hungry Bird Pai","Google 4.9 · 270 (לפי אתר שמרכז ביקורות)"),
("pai-lili","בית קפה","Lili Breakfast Cafe","בית קפה קטן לארוחות בוקר, עם מנות אירופאיות ותאילנדיות.","הציון מבוסס על מעט ביקורות. לפי Tripadvisor נפתח ב־08:00 וסגור בימי ראשון, וכדאי לבדוק בגוגל מפות לפני שהולכים.","","בעיירה פאי","Lili Breakfast Cafe Pai","ציון 4.8 · 94 (לפי Restaurant Guru)"),
# שלוש חנויות יד שנייה שטליה אישרה בדף האישורים, 24.12.2026
("pai-tassanee","קניות","Tassanee Second-hand","חנות קטנה לבגדי יד שנייה וינטג׳, שמתוארת כמקום עם מבחר מוקפד ויחס חם.","לא מצאנו שעות פתיחה ומחירים. כדאי לבדוק בגוגל מפות לפני שהולכים.","","בעיירה פאי, ברחוב בלי שם. הכי קל לנווט עם גוגל מפות","Tassanee Second-hand clothing Pai","ציון 5 · 36 ביקורות (לפי אתר שמרכז ביקורות)"),
("pai-secondhand","קניות","Second-hand clothes shop Pai","חנות יד שנייה קטנה וחמודה. לא משהו מיוחד, נחמד להיכנס אם עוברים ליד.","לא מצאנו עליה מידע מעבר להמלצה. כדאי לבדוק בגוגל מפות שהיא פתוחה לפני שהולכים.","","בפאי, לפי הסימון בגוגל מפות","Second-hand clothes shop Pai",NOR),
("pai-pangpai","קניות","Pang Pai","חנות בגדי יד שנייה, עם וינטג׳ ופריטים חדשים יותר.","לא מצאנו שעות פתיחה ומחירים. כדאי לבדוק בגוגל מפות לפני שהולכים.","",(19.35981,98.441435),"Pang Pai",NOR),
("pai-escape","מסעדה","Escape sunset bar","בר על גבעה עם נוף פתוח להרים, משקאות פירות ואווירה רגועה. באים לשקיעה.","כדאי להגיע בערך שעה לפני השקיעה, כי המקום מתמלא. פתוח בערך 11:00–20:00, ולא מצאנו מחירים.","","על גבעה מחוץ לעיירה פאי. את הדרך בודקים בגוגל מפות","Escape sunset bar Pai","Google 4.7 · 45 (לפי אתר שמרכז ביקורות)"),
("pai-greenview","מסעדה","The Green View – Sunset bar and restaurant","בר ומסעדה על גבעה מחוץ למרכז פאי, עם דשא, נוף להרים ואווירה רגועה. באים לשקיעה.","לפי ביקורות, גם האוכל והשייקים טובים. כדאי לבדוק שעות בגוגל מפות לפני שיוצאים.","עד 200 באט לאדם (כ־20 ₪), לפי גוגל",(19.332699,98.454208),"The Green View Sunset bar and restaurant Pai","Google 5.0 · 69"),
("pai-10rai","בית קפה","10RAI sunsetviewcafe","בית קפה עם דשא גדול מול שדות והרים, עם כריות, פופים, נדנדות, מגדל תצפית ושרשראות אורות. באים לשקיעה.","פתוח 12:00–20:00, מזומן בלבד. לא מצאנו מחירים.","",(19.3344404,98.4528583),"10RAI sunsetviewcafe Pai","Google 4.7 · כ־220"),
("pai-panorama","מסעדה","Pai Sunset Panorama","בר על גבעה עם נוף פתוח לשדות ולהרים. באים לשקיעה.","פתוח 10:30–20:00. לא מצאנו מחירים.","",(19.3250984,98.4540392),"Pai Sunset Panorama","Google 4.8 · 74"),
("pai-barn","מסעדה","The Barn: Panoramic Bar","בר ומסעדה על גבעה, עם ספות גדולות וכריות רביצה בחוץ מול ההרים. נוח לשבת בו הרבה זמן, ויפה בשקיעה.","פתוח 11:00–21:00. יש מי שכתבו שהוא מתאים יותר למשקה מאשר לאוכל. שייך למלון Puripai Villa, ולא מצאנו מחירים.","",(19.3879807,98.4340886),"The Barn Panoramic Bar Pai","Google 4.9 · 68"),
("pai-greenbar","מסעדה","GreenBar","בר פתוח עם כריות רביצה, מדורה ומוזיקה חיה בשקיעה. אווירה רגועה ופחות עמוס מברים אחרים.","פתוח 10:00–23:30. לא מצאנו מחירים. לא להתבלבל עם The Green View.","",(19.3544938,98.4471389),"GreenBar Pai","Google 4.8 · 32"),
("pai-housecafe","בית קפה","The House Cafe' Pai","בית קפה בגינה עם בריכת דגים וצבים, ספות, כיסאות נדנדה ונדנדות. מתאים לבוקר או לצהריים ארוכים.","פתוח 9:00–17:00. לפעמים השירות קצת איטי.","",(19.353545,98.4525),"The House Cafe Pai","Google 4.6 · 431"),
("pai-thammadaa","בית קפה","Tham Ma Daa Cafe","בית קפה ומסעדה עם מרפסת מעל בריכת לוטוס ודגים, וערסל לשכב בו. מבקרים משבחים את הפאד תאי.","פתוח בערך מ־9:30 עד 19:00 או 20:00, המקורות לא מסכימים. כדאי לבדוק במפה.","","את הדרך בודקים בגוגל מפות","Tham Ma Daa Cafe Pai","ציון 4.8 · 250 ביקורות (לפי Wanderlog)"),
("pai-lalamal","בית קפה","Lalamal Cafe","בית קפה על גבעה, קרוב למרכז ורחוק מהרעש. מתאים לשתייה ולשקיעה, ומבקרים משבחים את המשקאות.","פתוח 9:00–20:00, לפי אתר אחד. יש מעט אוכל, והמחירים קצת גבוהים. יש מי שכתבו שהפריע להם עשן קנאביס.","",(19.3643313,98.4494978),"Lalamal Cafe Pai","Google 4.6 · 252"),
("pai-kaijeaw","מסעדה","Kai Jeaw Bar","מסעדה תאילנדית פשוטה. בבלוג טיולים שיבחו את הפאד תאי, הפאד קראפאו והפאד סי איו.","לא מצאנו מחירים ושעות. כדאי לבדוק במפה לפני שהולכים.","","ברחוב ההליכה בפאי","Kai Jeaw Bar Pai","לא מצאנו ציון ביקורות. כדאי להציץ בגוגל לפני שהולכים"),
("pai-sweetart","בית קפה","Sweet 'Art Cafe","בית קפה ויצירה בין עצים, עם נדנדות בחוץ. אפשר לשכור ערכת ציור ולשבת לצייר, ויש גם סדנאות אמנות.","פתוח 10:00–17:00, שני עד שישי בלבד. לא מצאנו מחירים לערכת הציור ולסדנאות.","",(19.3776875,98.4470625),"Sweet Art Cafe Pai","Google 4.9 · 161"),
("pai-setsail","בית קפה","Set Sail Pai Café","בראנץ׳ בגינה שקטה מחוץ למרכז, עם לחם מחמצת שאופים במקום. מבקרים משבחים את הביצים בנדיקט, הקפה והמאצ׳ה.","פתוח 8:00–17:00. מעט אפשרויות טבעוניות, תלוי ביום. לא מצאנו מחירים מדויקים.","",(19.3432311,98.4325731),"Set Sail Pai Cafe","Google 4.8 · 261"),
("pai-baandoi","בית קפה","Baandoi Cafe and Eatery","בית קפה עם מרפסת עץ מול שדות והרים, חתולים ויוקללי שמותר לנגן בה. מבקרים משבחים את הקפה, הפאד תאי והמנות הגדולות.","פתוח 9:00–18:00, סגור בשני.","שתייה כ־45–75 באט (כ־5–8 ₪)",(19.3306421,98.4345836),"Baandoi Cafe and Eatery Pai","Google 4.6 · 119"),
("pai-changpai","בית קפה","Changpai cafe","בית קפה נסתר על גבעה בין עצים, עם נוף פתוח וגלידה. שקט, ומבקרים משבחים את הקפה וההמבורגר הצמחוני.","פתוח 8:00–19:00. העלייה אליו תלולה מאוד.","",(19.3530194,98.4528988),"Changpai cafe Pai","Google 4.8 · 38"),
("pai-soulcafe","בית קפה","Soul Café & Shop","בית קפה קטן ורגוע עם גינה, קול של מים ומוזיקה נעימה. מבקרים משבחים את קערות הסמותי, הלחם והשירות, ויש אפשרויות טבעוניות וללא גלוטן.","פתוח 8:30–17:00, סגור בראשון. יש מי שכתבו שהמחירים קצת גבוהים לפאי ושהשתייה פחות מוצלחת.","",(19.3569077,98.4408906),"Soul Cafe Shop Pai","Google 4.8 · 163"),
("pai-jomyoot","מסעדה","Jomyoot","אורז עם עוף או בשר חזיר בבישול ארוך, בשולחנות מתחת לעצים. מקום פשוט וזול שגם מקומיים אוכלים בו, עם הרבה רטבים לבחירה.","פתוח 8:00–15:00, סגור ברביעי. חלק מהמנות נגמרות מוקדם.","כ־40–60 באט למנה (כ־4–6 ₪)",(19.3627046,98.4359791),"Jomyoot chicken rice Pai","Google 4.9 · 254"),
("pai-poolbar","אטרקציה","Pai pool bar","בריכה עם בר ונוף להרים, מחוץ למרכז. הכניסה כוללת בירה או שתייה קלה. יש פאד תאי, ולפעמים ערבי ג׳אם עם מוזיקה חיה.","מתקלחים לפני שנכנסים לבריכה. לא מצאנו שעות פתיחה, כדאי לבדוק במפה לפני שיוצאים.","כניסה לבריכה 100 באט לאדם (כ־10 ₪), השכרת מגבת 20 באט (כ־2 ₪)",(19.337158,98.431641),"Pai pool bar","Google 4.3 · 17"),
("pai-boombar","מסעדה","Boom Bar","בר מסיבות במרכז, עם די־ג׳יי, ביר פונג והרבה מטיילים. מתמלא בערך בין 22:00 ל־23:30.","יותר מקום למסיבה מאשר לקוקטיילים. פתוח 18:00–00:00, ולא מצאנו מחירים.","",(19.3578877,98.4444223),"Boom Bar Pai","Google 4.3 · 249"),
# מהחיפוש ברשתות, טליה אישרה בדף האישורים, 24.12.2026
("pai-banhpun","מסעדה","Banh Banh Pun","כריכי באן מי וייטנאמיים גדולים, גם עם עוף מטוגן. מומלץ גם ברשתות.","בשעות העומס יש תור, לפעמים עד שעה, אז כדאי לבוא מוקדם. פתוח בערך 11:30–22:00, ומקור אחד כותב שסגור בימי שישי.","כריך כ־70 באט (כ־7 ₪)","בעיירה פאי","Banh Banh Pun Pai Sandwich Vietnam","ציון 4.4 · 614 ביקורות (לפי אתר שמרכז ביקורות)"),
("pai-nata","בית קפה","NATA farmstay & cafe","בית קפה וחווה על גדת הנהר, מחוץ לעיירה. נותנים מחצלות לשבת על הדשא ליד המים. אין דמי כניסה, משלמים רק על מה שמזמינים.","פתוח 10:00–17:00, אז לא לבוא מאוחר.","",(19.4276959,98.3999937),"NATA farmstay cafe Pai","Google 5.0"),
("pai-khunsi","מסעדה","Khun Si","דוכן אוכל תאילנדי פשוט וזול במרכז. ממליצים על הפאד תאי, הפאד קראפאו (מוקפץ עם בזיליקום) וסלט הפפאיה, ואפשר לבקש תוספת עוף.","לא מצאנו שעות פתיחה ומחירים. כדאי לבדוק במפה לפני שהולכים.","",(19.357568,98.4412577),"Khun Si Pai","Google 4.6 · 378"),
("pai-curve","בית קפה","Curve Cafe","בית קפה מחוץ לעיירה, צפונית לפאי. מתאים לשילוב עם סיבוב בקטנוע.","לא מצאנו שעות פתיחה ומחירים. כדאי לבדוק במפה לפני שיוצאים.","",(19.3858062,98.4404678),"Curve Cafe Pai",NOR),
("pai-artinchai","בית קפה","Art in Chai","בית קפה קטן עם ציורים על הקירות וצ׳אי שמשבחים אותו הרבה. בחמישי בערב יש במה פתוחה.","בערב הבמה הפתוחה מתמלא מוקדם. פתוח בערך 09:00–22:00, אבל המקורות לא מסכימים על השעות ועל יום הסגירה. כדאי לבדוק בגוגל מפות לפני שהולכים.","","במרכז העיירה פאי","Art in Chai Pai","Google 4.5 · 477 (לפי אתר שמרכז ביקורות)"),
]
lst=R[K];have={x['id'] for x in lst}
for x in lst:
  if x['id'] in ('pai-bamboo','pai-canyon','pai-omgarden'):x['cp']=CP
M=json.load(open('out/maps.json',encoding='utf-8'));pins=M[K]['pins']
for (id,cat,n,d,c,p,loc,mq,m) in N:
  assert id not in have,id
  if isinstance(loc,tuple):ds=dist(loc) if id!='pai-crispy' else 'בשוק הלילה של רחוב ההליכה';pins[id]=[loc[0],loc[1]]
  else:ds=loc
  far=bool(re.search(r'(\d+) ק״מ',ds) and int(re.search(r'(\d+) ק״מ',ds).group(1))>=10)
  lst.append({"id":id,"n":n,"cat":cat,"d":d,"c":c,"p":p,"m":m,"u":q(mq),"w":"","ig":"","ph":"","dist":ds,"far":far,"cp":CP})
  print(n,'|',ds)
# קישורים מדויקים למקום בגוגל מפות, ותוספת לגשר הבמבוק (המלצות שטליה קיבלה, 24.12.2026)
PID={"pai-nata":("NATA+farmstay+%26+cafe+Pai","ChIJhx-CLgB_0DARfhXFIkqbYVM"),"pai-khunsi":("Khun+Si+Pai","ChIJEc8qJDOA2jARZY6lRB2Aw9Q"),"pai-poolbar":("Pai+pool+bar","ChIJSZxKg6WB2jARZejSTxH_vgE"),"pai-jomyoot":("Jomyoot+chicken+rice+Pai","ChIJ2cLyfmWB2jARROsFUBsRCqw"),"pai-soulcafe":("Soul+Cafe+%26+Shop+Pai","ChIJhaGwZDWB2jARObNvBW2z7iY"),"pai-sweetart":("Sweet+Art+Cafe+Pai","ChIJ65krybN_0DARGD9ef3y7cyE"),"pai-setsail":("Set+Sail+Pai+Cafe","ChIJMYUittaB2jARrDRBOvSwba4"),"pai-baandoi":("Baandoi+Cafe+and+Eatery+Pai","ChIJceXBr_yB2jARNsVYTA4n3aA"),"pai-changpai":("Changpai+cafe+Pai","ChIJ09d85_WB2jARLIOiiEkNAJ8"),"pai-lalamal":("Lalamal+Cafe+Pai","ChIJQUn5zb2B2jARXLgXQLg-qw0"),"pai-barn":("The+Barn+Panoramic+Bar+Pai","ChIJb5i1Nv5_0DARbdXzIRHCh1Q"),"pai-greenbar":("GreenBar+Pai","ChIJhTSTGNqB2jARPZH2EAy0EPE"),"pai-housecafe":("The+House+Cafe+Pai","ChIJT3CcQzKA2jARohNbdkRYXsI"),"pai-10rai":("10RAI+sunsetviewcafe+Pai","ChIJP4Eu5TCB2jARTvxV_joccMQ"),"pai-panorama":("Pai+Sunset+Panorama","ChIJu3n8J1qB2jAR91537LZc3OM"),"pai-boombar":("Boom+Bar+Pai","ChIJsWywsDOA2jARaW0dDrUCCD4"),"pai-mua":("MU%40Pai","ChIJs8KtXgCB2jARHKVZeqY2Jhg"),"pai-joy":("JOY+YOGA+STUDIO","ChIJZQ99dKKB2jARWgrvBoDjXKk"),"pai-thapai":("Tha+Pai+Hot+Spring","ChIJTYvcnZCA2jARJ0cTRELloL0"),"pai-bombowls":("Bom+Bowls","ChIJ75E8uS-A2jAR_Gi3AS91TXs"),
 "pai-tassanee":("Tassanee+Second-hand+clothing","ChIJR1JxS26B2jARXXfFHWJs1lU"),"pai-secondhand":("Second-hand+clothes+shop+Pai","ChIJoWm1wHWB2jARhnLUElG3aLc"),"pai-pangpai":("Pang+Pai","ChIJRaLTZgCB2jAReo5yBD8ApoA"),"pai-spirit":("Spirit+Bar+%26+Jewelry","ChIJ7StBjTKA2jARb5KBQdNj2WY")}
for x in lst:
  if x['id'] in PID:x['u']=G+PID[x['id']][0]+'&query_place_id='+PID[x['id']][1]
  if x['id'] in ('pai-tassanee','pai-secondhand','pai-pangpai','pai-escape','pai-boombar','pai-greenview','pai-10rai','pai-panorama','pai-barn','pai-greenbar','pai-housecafe','pai-thammadaa','pai-lalamal','pai-kaijeaw','pai-sweetart','pai-setsail','pai-baandoi','pai-changpai','pai-soulcafe','pai-jomyoot','pai-banhpun','pai-artinchai','pai-curve','pai-khunsi','pai-nata'):x['cp']='' # לא ידוע שמי שהמליץ היה שם
  if x['id']=='pai-omgarden':x['c']+='. לפי רוב המקורות סגור בימי שני, ובשאר הימים פתוח בערך 08:30–17:00, אז מתאים לבוקר ולצהריים'
  if x['id']=='pai-bamboo':x['d']+=' כדאי לבוא בלי לחץ, לשבת לקפה ולהישאר שם כמה שעות.'
json.dump(M,open('out/maps.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
s=s[:i]+'window.__RECS='+json.dumps(R,ensure_ascii=False,separators=(',',':'))+(';' if semi else '')+s[j:]
o='["כושר", "כושר ויוגה"]]'
if '["קניות", "קניות"]]' not in s:
  assert s.count(o)==1;s=s.replace(o,'["כושר", "כושר ויוגה"], ["קניות", "קניות"]]')
open(dst,'w',encoding='utf-8').write(s);print('pai total',len(lst))
