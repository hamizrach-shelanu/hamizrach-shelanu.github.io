import json
d=json.load(open('c5.json'))
meta={}
for k,v in d.items():
  for x in v['near']: meta.setdefault(x['u'],x)
B='https://www.booking.com/hotel/in/'
G=' (לפני מס GST, בדרך כלל 5%)'
P=[
 ('stay-well-dx','דלהי','פהרגנג׳, ליד מיין בזאר',"מלון פשוט ונקי בפהרגנג׳, רובע התרמילאים של דלהי. חדר זוגי עם מזגן ושירותים פרטיים. מתאים ללילה־שניים של מעבר, לא מקום חברתי.","כ־78 ₪ ללילה, Deluxe Double, כ־15 מ״ר"+G,"פהרגנג׳, כ־800 מ׳ מהמרכז ההודי של התרמילאים ומהמטרו · ציון מיקום 9.1","8.8 · 606 · ״safe, quiet and near the metro and railway station״"),
 ('anupma-a-luxury','דלהי','פהרגנג׳ / ליד קונוט פלייס',"מלון חדש עם חדרים גדולים, בין פהרגנג׳ לקונוט פלייס. הדירוג גבוה, אבל הוא על כביש ראשי רועש.","כ־104 ₪ ללילה, חדר עם נוף לעיר, כ־28 מ״ר","פהרגנג׳, כביש ראשי עם הרבה צפירות · \"The area is quite noisy\"","9.1 · 148 · ״clean and spacious… hot water all day״"),
 ('maya-cottage-new-delhi','דלהי','פהרגנג׳, רחוב ארקשן',"מלון ששופץ מחדש ב־2026 ליד תחנת הרכבת של ניו דלהי. חדר סופריור זוגי עם מזגן. נוח ללילה שלפני רכבת.","כ־115 ₪ ללילה, Superior Double, כ־17 מ״ר","ליד תחנת הרכבת ניו דלהי · ציון מיקום 9.4","8.9 · 144 · ״very clean room… large rooms and great food״"),
 ('live-free-hostel','רישיקש','טפובן',"הוסטל עם חדרים זוגיים פרטיים, קפה ומשחקים. הכי חברתי בבחירות לרישיקש: הביקורות חוזרות על ״community vibes״.","כ־81 ₪ ללילה, Standard Double, כ־15 מ״ר"+G,"טפובן, כ־400 מ׳ מלקשמן ג׳ולה · כמה כותבים שהמיקום ״could be a little better״","8.6 · 687 · ״amazing community vibes, great place to connect with fellow travelers״"),
 ('beautiful-tree-house-cottage-in-rishikes','רישיקש','ליד גשר לקשמן ג׳ולה',"גסטהאוס עם גינה וקפה, בלב האזור של לקשמן ג׳ולה ובכל זאת שקט. אווירה בינלאומית.","כ־114 ₪ ללילה, Deluxe Double, כ־22 מ״ר","מול מקדש לקשמן, 3 דק׳ מהגשר · ציון מיקום 9.4 · שימו לב: יש מדרגות תלולות","8.9 · 502 · ״in the heart but quiet… international vibe״ · היו תלונות על ריח סיגריות בחדר אחד"),
 ('the-sweven-rishikesh','רישיקש','לב טפובן',"בוטיק־הוסטל חדש בלב טפובן, עם חדרים זוגיים גדולים. זול ביחס לגודל.","כ־66 ₪ ללילה, Deluxe Double, כ־23 מ״ר","לב טפובן, הליכה קלה לגנגה · ציון מיקום 9.0","8.8 · 171 · ״location in the heart of Tapovan is great״ · וויפיי חלש (7.5)"),
 ('the-brahma-space-pushkar','פושקר','צ׳וטי בסטי, ליד האגם',"גסטהאוס עם אופי, גג עם נוף על כל העיר ופינת יוגה. מהדירוגים הכי גבוהים בפושקר.","כ־107 ₪ ללילה, חדר זוגי עם מרפסת ומזגן, כ־15 מ״ר","קרוב לשוק ולאגם · ציון מיקום 9.8","9.7 · 558 · ״It was our best stay in India״"),
 ('everest-pushkar','פושקר','באדי בסטי',"מלון משפחתי עם גג ומסעדה, חדרים גדולים יחסית למחיר. רחוק מההמולה, קרוב לרחוב הראשי.","כ־78 ₪ ללילה, Deluxe Double, כ־23 מ״ר","מרכזי, סמטה צרה בשיפוע קל · ציון מיקום 9.7","9.2 · 332 · ״rooms are huge for the money, good AC and a lovely rooftop״"),
 ('kanhaia-haveli','פושקר','צ׳וטי בסטי',"האוולי משפחתית יפה, 1,400+ ביקורות, צעד מהאגם. מזגן רק בחדרי הדלוקס.","כ־69–75 ₪ ללילה, Deluxe / Super Deluxe Double עם מזגן (הסופר דלוקס כ־17 מ״ר)","צעד מהאגם ומהשוק · ציון מיקום 9.7","9.3 · 1,439 · ״Nice and quiet but just a stones throw from the lake״"),
 ('dreamyard-udaipur','אודייפור','לאל גהאט, העיר העתיקה',"הוסטל עם אחד הגגות היפים באודייפור, מלא צמחים ואנשים. חדר זוגי פרטי עם מזגן ושירותים.","כ־114 ₪ ללילה, Deluxe Double (גודל לא מצוין)"+G,"הכי מרכזי שיש, ליד הגהאטים · ציון מיקום 9.7","9.1 · 1,262 · ״The vibe is fantastic… the most beautiful rooftop of Udaipur״ · שירותים קטנים"),
 ('madpackers-udaipur','אודייפור','האנומן גהאט',"הוסטל חברתי מאוד עם מרפסת גדולה מול האגם. חדר קינג פרטי במחיר נמוך.","כ־65 ₪ ללילה, Superior King, כ־16 מ״ר"+G,"מול האגם, צד צ׳נדפול, 5 דק׳ הליכה מהגשר · ציון מיקום 9.5","8.9 · 450 · ״lively atmosphere, great place to meet new people״"),
 ('ushaan-haveli','אודייפור','נאג מארג, צד צ׳נדפול',"האוולי קטנה ומעוצבת עם בריכה בחצר וגג לארוחת בוקר. חדרים גדולים.","כ־100 ₪ ללילה, Deluxe Double, כ־24 מ״ר","5 דק׳ הליכה מהגשר מעל האגם · ציון מיקום 9.7 · מונית לא תמיד מגיעה עד הדלת","9.2 · 220 · ״Extra large clean bedroom… beautiful pool in courtyard״"),
 ('jaisalmer-hostel-crowd','ג׳ייסלמר','מתחת למבצר',"הוסטל עם קפה על הגג ונוף למבצר. חברתי, ומארגן ספארי במדבר. חדר זוגי פרטי ומרווח.","כ־98 ₪ ללילה, Deluxe Double עם נוף למבצר, כ־23 מ״ר","ליד שער המבצר · ציון מיקום 9.5","9.2 · 729 · ״The cafe is a vibe… fort view from the terrace״"),
 ('mud-mirror-guesthouse','ג׳ייסלמר','בתוך המבצר',"גסטהאוס מבוץ בתוך המבצר החי, עם חלונות לחומות ולמקדש ג׳יין. מארח שכולם מזכירים.","כ־114 ₪ ללילה, Budget Double עם מזגן (הגודל בבוקינג שגוי, לא ידוע)","בתוך המבצר, ציון מיקום 9.9 · ריקשה לא נכנסת עד הסוף","9.7 · 245 · ״you absolutely have to stay in the fort״ · ריח בשירותים בביקורת אחת"),
 ('gaj-villas','ג׳ייסלמר','קלקאר קולוני, ליד נקודת השקיעה',"גסטהאוס יפה עם כמה מרפסות, מקום מנוחה מהעיר הרועשת. המחיר הכי נמוך פה.","כ־51 ₪ ללילה, Standard King (גודל לא מצוין)","כ־700 מ׳ מהמבצר, צריך ריקשה קצרה בערב · ציון מיקום 9.6","9.6 · 226 · ״relaxed cozy hide-out from a very noisy town״"),
 ('temple-town-homes','ורנאסי','אסי גהאט',"הומסטיי משפחתי בסמטה שקטה ליד אסי גהאט, האזור שישראלים אוהבים בוורנאסי.","כ־54 ₪ ללילה, Deluxe Double (גודל לא מצוין)","ליד אסי גהאט, כ־1.3 ק״מ מדשאשוואמד · ציון מיקום 9.6","9.4 · 184 · ״quiet smaller street but close to Assi Ghat״"),
 ('live-free-hostel-varanasi','ורנאסי','נגווה, ליד אסי',"הוסטל חברתי מאוד עם ערבים משותפים. חדר זוגי פרטי עם מזגן.","כ־81 ₪ ללילה, Deluxe Double (גודל לא מצוין)"+G,"נגווה, ליד אסי גהאט · ציון מיקום 9.3","8.8 · 810 · ״Found the best crowd and such a great vibe״ · וויפיי חלש"),
 ('happy-panda-hostel','צפון גואה – ארמבול','דרך מנדרם, ארמבול',"הוסטל עם בריכה ואווירה חברתית לא פרועה. חדר זוגי עם מרפסת ומזגן.","כ־103 ₪ ללילה, Deluxe Double עם מרפסת (גודל לא מצוין)"+G,"כ־600 מ׳ מהחוף ומהסטריפ, רוב הדברים בהליכה · ציון מיקום 9.2","9.5 · 390 · ״social vibe was amazing without being too rowdy״"),
 ('nature-of-arambol','צפון גואה – ארמבול','חלצ׳וודה, ארמבול',"גסטהאוס בתוך גינה, שקט וקריר, 5 דק׳ מהחוף. המארח ראג׳ מוזכר בכל ביקורת.","כ־90 ₪ ללילה, Double עם מזגן ונוף לגינה (גודל לא מצוין) · המחיר שנמצא לא ניתן לביטול","5 דק׳ הליכה לחוף ולשוק · ציון מיקום 9.7","9.2 · 79 · ״close to the beach and in the middle of all happening״"),
 ('mitra-palolem','דרום גואה – פלולם','מוהנבג, פלולם',"הוסטל חברתי עם אוכל טוב ופינות משותפות. חדר קינג עם מרפסת.","כ־108 ₪ ללילה, King עם מרפסת, כ־23 מ״ר","מוהנבג, כמה דקות לחוף · ציון מיקום 9.5","9.2 · 375 · ״lots of socialising and great atmosphere״"),
 ('charlotte-homes-by-nosso-amor','דרום גואה – פלולם','פלולם',"חדרים מרווחים עם מרפסת, מקרר וקומקום, דרך שוק חי עד החוף.","כ־109 ₪ ללילה, Double עם מרפסת, כ־19 מ״ר","5–7 דק׳ הליכה לחוף דרך השוק","8.7 · 119 · ״Big spacious room with a balcony״"),
 ('serene-palolem-guest-house','דרום גואה – פלולם','מוהנבג, פלולם',"גסטהאוס פשוט ונקי, שתי דקות מהחוף. שקט, לא חברתי.","כ־83 ₪ ללילה, Deluxe Double (גודל לא מצוין)","2 דק׳ הליכה לחוף · ציון מיקום 9.1","8.6 · 86 · ״Location is excellent. Rooms are ok״"),
 ('wild-village-stay-gokarna','גוקרנה','דרך קוטי טירטה, העיירה',"גסטהאוס חדש בטבע, 5 דק׳ הליכה מהעיירה. שקט ונקי. לא ליד חוף קודלה/אום, שם רוב הישראלים.","כ־83 ₪ ללילה, Deluxe Double, כ־21 מ״ר","5 דק׳ מהעיירה, כ־10 דק׳ סקוטר לקודלה · ציון מיקום 9.4","9.3 · 88 · ״only a 5 minute walk to town but removed and quiet״"),
 ('rocky-guesthouse','המפי','ג׳נטה פלוט, בזאר המפי',"גסטהאוס בין המקדשים, עם מזגן ומקלחת טובה. המארח רוקי מוזכר הרבה.","כ־102 ₪ ללילה, Deluxe Queen (גודל לא מצוין)","בין המקדשים ובזאר המפי · ציון מיקום 9.6 · קצת רעש מהסביבה","8.8 · 176 · ״Great location right amongst the temples… good AC and shower״"),
]
out=[]
for k,dest,area,why,price,loc,rev in P:
  u=B+k+'.html'
  m=next(x for uu,x in meta.items() if k in uu)
  out.append(dict(n=m['n'].split(' - ')[0].split("'")[0].strip() if 'Maya' not in m['n'] else 'Hotel Maya Cottage',dest=dest,area=area,why=why,price=price,loc=loc,rev=rev,u=u,photos=m['photos']))
json.dump(out,open('picks4.json','w'),ensure_ascii=False,indent=1)
print(len(out),[o['n'] for o in out])
