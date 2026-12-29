# 29.12.2026: שכבת ההבנה של הצ׳אט (brain.src.js) נכנסת ל־ai.src.js אחרי aichat.py. בלי AI בתשלום.
#   python3 brain.py src            מתקן את ai.src.js ואת aroute.src.js
#   python3 brain.py out/bundle.js  חושף לצ׳אט את הנתונים של האתר: משפטים, חירום, בתי חולים, שדות, חב״ד, מטבעות, שעות
import sys
def sub(s,a,b,n=1):
    assert s.count(a)==n,(a[:70],s.count(a)); return s.replace(a,b)
if sys.argv[1]=='src':
    p='ai.src.js'; s=open(p,encoding='utf8').read()
    if 'brain 29.12' not in s:
        s=sub(s,'// the local answer, when Claude is not available here',open('brain.src.js',encoding='utf8').read()+'// the local answer, when Claude is not available here')
        s=sub(s,'const q = enrich(q0); let a = "";','const b0 = await brain(q0); const q = BR.enr || enrich(q0); let a = "";')
        s=sub(s,'a = more(q) || facts(q) || country(q) || await local0(q);','a = b0 || more(q) || facts(q) || country(q) || await local0(q, q0);')
        s=sub(s,'finally { const d = destHits(q)[0] || keyOf(q, RECS());','finally { const d = dests(q)[0] || "";')
        s=sub(s,'async function local0(q) {','async function local0(q, q0) {')
        s=sub(s,'if (!dest) return "לא בטוח שהבנתי. " + HELP;','if (!dest || BR.miss) return lastTry(q0 || q, q);')
        s=sub(s,'if (!dest) { const sf = siteFind(q); if (sf) return sf; }','if (!dest) { const sf = siteFind(q0 || q); if (sf) return sf; }')
        s=sub(s,'if (top < Math.min(2, w.length)) return "";','if (top < Math.max(Math.min(2, w.length), Math.ceil(w.length * .6))) return "";')
        s=sub(s,'if (/מה אתה (יודע|יכול)|מה את (יודעת|יכולה)|','if (/מה אתה (יודע|יכול)(?! על)|מה את (יודעת|יכולה)(?! על)|')
        s=sub(s,'if (/מזג|עונה|עונת|עונות|','if (/מזג(?!ן)|עונה|עונת|עונות|')
        s=sub(s,'if (/הכי זול|זול(ה)? (יותר|ביותר)|תקציב|כמה עולה|עלות/.test(q) && !d0','if (/הכי זול|זול(ה)? (יותר|ביותר)|תקציב|כמה עולה|עלות/.test(q) && !(/כמה עולה/.test(q) && leftover(q).filter(w => !/טיול|מדינ|חופש|לילה|ליום|לחודש|לשבוע/.test(w)).length) && !d0')
        # תשובה כללית על מדינה רק כשאין בשאלה נושא אחר
        s=sub(s,'const c0 = ctryIn(q), P = PLAN(); if (!c0 || destHits(q).length) return "";','const c0 = ctryIn(q), P = PLAN(); if (!c0 || destHits(q).length || leftover(BR.q).length) return "";')
        # ״בפיליפינים״ ולא ״בהפיליפינים״
        s=sub(s,'const px = (p, w) => p + ','const px = (p, w0, w = /^[בל]$/.test(p) ? String(w0 || "").replace(/^הפיליפינים/, "פיליפינים") : w0) => p + ')
        # חיפוש חופשי רק מתחילת מילה (״לטוס״ לא מוצא ״טוסט״)
        s=sub(s,'const k = w.filter(x => t.includes(x)).length;','const k = w.filter(x => new RegExp("(^|[^א-תa-z0-9])[ובלמהש]{0,2}" + x + (x.length < 5 ? "(?![א-ת])" : "")).test(t)).length;')
        # שיחת חולין
        s=sub(s,'const SMALL = q => { const t = q.trim().replace(/[!?.…,\\s]+$/, "");','''const SMALL = q => { const t = q.trim().replace(/[!?.…,\\s]+$/, "").replace(/[,!]/g, "").replace(/\\s+/g, " ");
  if (/^((סבבה|תודה|עזרת|לי|מאוד|מהמם|תותח|אוקיי|אוקי|אוקייי|ok|okay|okey|קיי|יאללה|מעולה|אחלה|יופי|מושלם|וואו|נחמד|הבנתי|ענק|רבה|לך|ממש|מלך|מלכה|תודה!)( |$))+$/i.test(t)) return "בכיף! אם יש עוד שאלה, אני פה.";
  if (/^(לא הבנתי|לא ברור|מה|מה זה|אה|הא|לא זה|לא לזה התכוונתי|לא נכון|טעות)$/.test(t)) return "אולי לא הבנתי נכון. נסו לכתוב יעד ונושא, למשל ״איפה אוכלים בפאי״ או ״ויזה ללאוס״.";
  if (/^(ביי|להתראות|יום טוב|לילה טוב ותודה)$/.test(t)) return "להתראות, ונסיעה טובה!";
  if (/^(משעמם לי|מה חדש|ספר בדיחה|ספרי בדיחה|דבר איתי)$/.test(t)) return "בואו נתכנן משהו. כתבו לי חודש ואגיד לאן כדאי לטוס, או שם של יעד ואגיד מה עושים בו.";
  if (/^(דחוף|עזרה דחוף|דחוף עזרה|הצילו)$/.test(t)) return "כתבו מה קרה ובאיזו מדינה אתם. למספרי חירום: ״מספר חירום בתאילנד״. לרופא: ״בית חולים בבנגקוק״. לדרכון: ״איבדתי את הדרכון״.";''')
        # אחרי ״באיזה יעד?״ מחכים לתשובה
        s=sub(s,'finally { const d = dests(q)[0] || "";','finally { if (/^(על איזו|על איזה|באיזה|באיזו)/.test(a)) BR.wait = true; const d = dests(q)[0] || "";')
        s=sub(s,'["לאוס", /לאוס/]','["לאוס", /לאוס(?!קה)/]')
        # המשך שיחה מהיר (״הכי זול״) רק אחרי חיפוש מקומות, לא אחרי תשובה של השכבה החדשה
        s=sub(s,'if (ctx && isFollow(q)) {','if (ctx && isFollow(q) && (ctx.svc || !BR.q)) {')
        open(p,'w',encoding='utf8').write(s)
    p='aroute.src.js'; s=open(p,encoding='utf8').read()
    s=s.replace('["לאוס", /לאוס/]','["לאוס", /לאוס(?!קה)/]')
    s=sub(s,'const match = q => /מסלול/.test(q) && !/(איך|כמה עולה|מה המרחק)/.test(q);',
      'const match = q => (/מסלול(?! הליכה)/.test(q) && !/(איך|כמה עולה|מה המרחק|מסלולי הליכה)/.test(q)) || (/(תכנ(ן|ני|נו)|לתכנן|תבנ(ה|י|ו)|לבנות|תעש(ה|י) לי|תסדר(י)? לי)[^?]*(טיול|מסע|לו״ז|ימים|שבוע|חודש)/.test(q)) || (/(יש לי|יש לנו|טסים|טסה|טס|נוסעים|מתכננים|טיול של|טיול ל)[^?]*(\\d+ ?ימים|שבוע|שבועיים|שבועות|חודש|חודשיים)/.test(q) && ctries(q).length > 0 && !/ויז|מזג|עולה|תקציב|לארוז|ביטוח|סים/.test(q)) || (/(לחלק|סדר (ה)?(ערים|יעדים|מקומות)|איך לבנות)/.test(q) && ctries(q).length > 0);')
    open(p,'w',encoding='utf8').write(s)
else:
    p=sys.argv[1]; s=open(p,encoding='utf8').read()
    s=sub(s,'const PHRASES = [','const PHRASES = window.__kP = [')
    s=sub(s,'const SOS = [','const SOS = window.__kS = [')
    s=sub(s,'const HOSP','const HOSP = window.__kH' if 'const HOSP =' not in s else 'const HOSP')
    s=sub(s,'const HOSP = [','const HOSP = window.__kH = [')
    s=sub(s,'const ISR = {"בנגקוק"','const ISR = window.__kI = {"בנגקוק"')
    s=sub(s,'const AIR = {\n  "בנגקוק"','const AIR = window.__kA = {\n  "בנגקוק"')
    s=sub(s,'const CUR = [["ILS", "₪ שקל", 1]','const CUR = window.__kC = [["ILS", "₪ שקל", 1]')
    s=sub(s,'window.__wayNow = (id, t)','window.__wayOH = OH; window.__wayNow = (id, t)')
    open(p,'w',encoding='utf8').write(s)
