# 29.12.2026: "בקצרה" בראש כל מדינה, הכנה לביקורת בתאילנד, מעברי גבול לפי מעבר וסדר אחיד. שימוש: python3 brief.py out/bundle.js . אחרי share.py ולפני smooth.py
import sys,json,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a));s=s.replace(a,b)
EV="לווייטנאם: ויזה אלקטרונית מראש, ובטופס בוחרים את %s כמעבר כניסה."
# ויזות בלאוס: לפי רשימת המעברים של מחלקת ההגירה של לאוס, immigration.gov.la, נקראה ב־29.12.2026. מעברים של וייטנאם לוויזה אלקטרונית: baochinhphu.vn
B=[
dict(id="thkh",t="תאילנד ↔ קמבודיה",shut=1,how="כל המעברים ביבשה סגורים מאז יוני 2025, ובדצמבר 2026 ראש ממשלת תאילנד אמר שהם יישארו סגורים עד שתהיה התקדמות בסימון הגבול. עוברים בטיסה.",warn="לא לתכנן מעבר יבשתי בין שתי המדינות."),
dict(id="thla",t="בנגקוק ↔ ויינטיאן",how="דרך גשר הידידות 1 בנונג קאי. רכבת לילה ישירה יוצאת מבנגקוק (תחנת קרונג תפ אפיוואט, 21:25) לתחנת קהמסוואט ליד ויינטיאן, והביקורת בנונג קאי.",time="בערך 12 שעות.",visa="ללאוס: בהגעה, או אלקטרונית מראש.",warn="את שעות הרכבת לבדוק מול רכבת תאילנד לפני שקונים."),
dict(id="thla4",t="נחון פנום ↔ טאקק",how="דרך גשר הידידות 3, למי שמתחיל בלופ של טאקק. כמה אוטובוסים ביום בין תחנות האוטובוס של שתי הערים. את הגשר לא חוצים ברגל.",time="שעה וחצי עד שעתיים, כולל הגבול.",visa="ללאוס: בהגעה בלבד. ויזה אלקטרונית לא מתקבלת כאן.",warn="שעות ומחיר משתנים, אז בודקים בתחנה יום לפני.",k="נחון פנום|נקון פנום|nakhon phanom|thakhek"),
dict(id="thla3",t="אובון ↔ פקסה",how="דרך צ׳ונג מק וואנג טאו, הדרך הנוחה לדרום לאוס. אוטובוס ישיר פעמיים ביום, בבוקר ואחר הצהריים.",time="כ־3 שעות, ולפעמים יותר.",price="כ־200 באט.",visa="ללאוס: בהגעה בלבד. ויזה אלקטרונית לא מתקבלת כאן.",warn="מטיילים כתבו שהאוטובוס יוצא לפעמים באיחור של שעה ויותר. לא לקבוע טיסה באותו ערב.",k="אובון|צ׳ונג מק|ואנג טאו|ubon|chong mek"),
dict(id="thla2",t="צ׳יאנג ראי ↔ לואנג פרבאנג",how="דרך הגשר בצ׳יאנג קונג והואי סאי, ואז סירה איטית עם לילה בפאקבנג.",time="יומיים.",visa="ללאוס: בהגעה, או אלקטרונית מראש.",warn="מצאנו טענה אחת שישראלים לא מורשים לעבור במעבר הזה מאוקטובר 2025. לא מצאנו לה אישור, אבל לפני שבוחרים במסלול הזה, לבדוק מול שגרירות ישראל בבנגקוק.",k="סירה איטית|צ׳יאנג קונג|הואי סאי|slow boat"),
dict(id="vnkh",t="הו צ׳י מין ↔ פנום פן",how="באוטובוס, דרך מוק באי ובאוואט (למשל Giant Ibis).",time="6 עד 7 שעות.",price="כ־28 עד 34 דולר.",visa=EV%"מוק באי"+" לקמבודיה: אלקטרונית או בהגעה."),
dict(id="vnkh2",t="צ׳או דוק ↔ פנום פן",how="בסירה על המקונג, יוצאת בסביבות 7:00 עד 7:30.",time="5 עד 6 שעות.",visa=EV%"וין שואונג (Vinh Xuong)",warn="לא מצאנו לוח זמנים מעודכן ל־2026. שעות וויזה לקמבודיה בודקים מול חברת הסירה."),
dict(id="vnkh3",t="קמפוט ↔ פו קווק",how="במיניוואן דרך הא טיאן, ומשם סירה מהירה לאי. אין סירה ישירה מקמפוט.",time="4 עד 6 שעות. הסירה עצמה כשעה ו־20 דקות.",price="כ־16 עד 30 דולר, תלוי אם הסירה כלולה.",visa=EV%"הא טיאן"+" הפטור של פו קווק לא מתאים כאן, הוא רק לטיסה ישירה מחו״ל לאי. לקמבודיה: בהגעה, עם דולרים ותמונת פספורט.",warn="בכיוון לקמבודיה דווח שהוויזה האלקטרונית לא מתקבלת במעבר הזה, אז לבדוק לפני שיוצאים.",k="הא טיאן|ha tien|prek chak"),
dict(id="vnla2",t="הואה ↔ סוואנקט",how="דרך לאו באו ודנסוואן. אוטובוס אחד או שניים ביום, לרוב בבוקר. מסוואנקט ממשיכים לטאקק או לפקסה.",time="8 עד 14 שעות.",price="כ־23 עד 33 דולר.",visa="ללאוס: בהגעה בלבד, וזה המעבר היחיד מווייטנאם עם ויזה בהגעה. "+EV%"לאו באו",k="סוואנקט|סאוואנקט|לאו באו|דנסוואן|lao bao|savannakhet"),
dict(id="lavn",t="לואנג פרבאנג או ויינטיאן ↔ האנוי",how="אוטובוס לילה ארוך, שלעיתים קרובות מתעכב. טיסה חוסכת יום שלם.",time="מלואנג פרבאנג 24 עד 26 שעות, מוויינטיאן 22 עד 24.",visa="ללאוס: אין ויזה בהגעה במעברים שבקו הזה, וגם אלקטרונית לא מתקבלת. מוציאים מראש בשגרירות או בקונסוליה של לאוס. לווייטנאם: ויזה אלקטרונית מראש, ובודקים עם חברת האוטובוס באיזה מעבר עוברים.",warn="מי שמגיע לגבול בלי ויזה בדרכון לא נכנס ללאוס במעברים האלה."),
dict(id="lakh",t="דון דט או פקסה ↔ סיאם ריפ",how="במיניוואן, דרך נונג נוק קיאן וטראפאנג קריאל.",visa="ללאוס: בהגעה בלבד. ויזה אלקטרונית לא מתקבלת כאן. לקמבודיה: אלקטרונית מראש.")]
for b in B: b["src"]=1
i=s.index('borders: [')
m=re.compile(r'src: 1 \}\],').search(s,i);assert m and m.end()-i<6000
s=s[:i]+'borders: '+json.dumps(B,ensure_ascii=False)+','+s[m.end():]
rep('`<p>${esc(x.how)}</p>${x.warn ? `<p class="my-up-warn">${esc(x.warn)}</p>` : ""}${x.src ? ','`${window.__BZB(x)}${x.src ? ')
# התקציר נבנה באותו רגע עם שורת הניווט של המדינה
rep("  const faq = mk('details', 'gd-det ft-faq', faqHTML(c, band));\n  band.appendChild(faq);","  const faq = mk('details', 'gd-det ft-faq', faqHTML(c, band));\n  band.appendChild(faq);\n  try { window.__bzPut(band, c, nav, mk); } catch (e) { console.warn('brief', e); }")
rep("  const c = cname(); window.__thApply?.();\n","  const c = cname(); window.__thApply?.(); try { window.__bzFix(band); } catch (e) {}\n")
# מסך הטעינה נעלם רק כשהגופן מוכן, כדי שהתפריט העליון לא יזוז אחר כך (לכל היותר 1.5 שניות)
rep("(async()=>{const __log=[];","window.__ffP=Promise.all([350,400,600].map(w=>document.fonts.load(w+' 16px \"KMR Melange Grotesk\"','אב1'))).catch(()=>{});\n(async()=>{const __log=[];")
rep("try{document.documentElement.classList.add('gd-ready');}catch(e){}","try{await Promise.race([window.__ffP,new Promise(r=>setTimeout(r,1500))]);}catch(e){}\ntry{window.__fit&&window.__fit();}catch(e){}\ntry{document.documentElement.classList.add('gd-ready');}catch(e){}")
rep("if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);","window.__fit = fit;\nif (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);")
# הסגירה הכללית בטעינה משאירה את "בקצרה" פתוח
rep('document.querySelectorAll("details[open]").forEach(d => { d.open = false; });','document.querySelectorAll("details[open]:not(.bz)").forEach(d => { d.open = false; });')
# קיצורי הדרך (עונה, ויזה, תקציב…) פותחים קודם את הכרטיסייה המתאימה
rep("  const fold = { when: 'kn', budget: 'kn', route: 'km' }[k];","  { const z = { when: 'kn', budget: 'kn', route: 'km', visa: 'visa', faq: 'faq' }[k]; if (z && window.__bzShow) window.__bzShow(z); }\n  const fold = { when: 'kn', budget: 'kn', route: 'km' }[k];")
rep("(async()=>{const __log=[];\n","(async()=>{const __log=[];\n"+open('brief.src.js',encoding='utf8').read()+"\n")
open(p,'w',encoding='utf8').write(s);print('brief',len(B))
