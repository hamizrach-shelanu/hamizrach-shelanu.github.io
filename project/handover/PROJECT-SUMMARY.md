# המזרח שלנו · העברה מלאה לחשבון Claude החדש

עודכן: 24.12.2026. גרסת האתר החי: **uf148**.

הקובץ הזה מחליף את `PROJECT-SUMMARY.md` שבשורש המאגר. בקובץ הישן כתוב "אין שלב בנייה", וזה לא נכון.

> **המאגר ציבורי.** כל קובץ כאן גלוי לכל העולם. לכן אין כאן סיסמאות, מפתחות פרטיים, פרטים אישיים, את התוכנית העסקית או את ההחלטות מדף האישורים. החומר הפרטי מועבר בנפרד (סעיף 9).

---

## 1. מה נבנה

**"המזרח שלנו"** הוא מדריך חינמי בעברית לטיול במזרח, לצעירים אחרי צבא. הוא מכסה שמונה מדינות: תאילנד, לאוס, וייטנאם, הפיליפינים, סרי לנקה, קמבודיה, הודו ויפן.

**בכל יעד יש:**
- לינות שנבדקו, עם ציון, ביקורות, מחיר ומיקום
- המלצות: אטרקציות, אוכל, חופים וכושר, על מפה
- ויזה, עונות, תקציב ומסלולים
- טיפים: סים, כסף, קטנוע ואפליקציות

**כלים באתר:**
- העוזר: "שאלו את העוזר"
- שאלון שמתאים יעד
- בונה מסלולים
- "הטיול שלכם": הזמנות, יומן, הוצאות, מטבע וחירום
- "לידי": מה יש בסביבה לפי מיקום
- סנכרון טיול בין כמה אנשים ב־Firebase, מוצפן
- דף נפרד לכל יעד, בתיקייה `d/`

**מסביב לאתר:**
- דף אישורים בהחלקה, שבו טליה מאשרת לינות לפי המראה
- דף חומרים לשיתוף עם 85 סרטונים
- תסריטי טיקטוק
- הדמיית אינסטגרם
- קו עיצובי
- תוכנית עסקית

## 2. כתובות, מאגרים וחשבונות

| מה | כתובת | חשבון | הערות |
|---|---|---|---|
| **האתר החי** | https://hamizrach-shelanu.github.io | GitHub: המשתמש `hamizrach-shelanu` | GitHub Pages מפרסם אוטומטית כל push לענף `main`. |
| **המאגר** | `hamizrach-shelanu/hamizrach-shelanu.github.io` | GitHub: `hamizrach-shelanu` | **ציבורי** (נבדק ב־24.12.2026). |
| **השם הישן של המאגר** | `taliab1907-bit/taliab1907-bit.github.io` | אותו מאגר | **זה לא מאגר נפרד.** המאגר שונה בשם ו־GitHub מפנה מהשם הישן. ל־API שני השמות מחזירים את אותו מזהה (1499432274), והוא **ציבורי**. |
| **אתר התצוגה ב־Claude** | https://claude.ai/artifact/Fr6jGMT7bLCiN6AcJKjBbo | חשבון Claude הקודם | ציבורי. אותם קבצים כמו באתר החי, חוץ מ־`index.html` (ראו סעיף 4). |
| **Firebase** | הפרויקט `hamizrach-trips` | חשבון גוגל: **לא ידוע לי בוודאות באיזה** | משמש רק לסנכרון טיול (`sync.js`). תוכנית Spark החינמית. **לעולם לא לעבור ל־Blaze.** |
| **מונה כניסות** | Abacus, דרך `counter.html` | בלי חשבון | בודקים רק כשטליה מבקשת. לא יוצרים טיולים מזויפים. |
| **Google Analytics** | המזהה `G-115GC8R1ZD`, דרך `ga.html` | חשבון הגוגל של טליה | |
| **Travelpayouts** | המזהה 618805, נטען רק באתר GitHub | החשבון של טליה | Claude לא נרשם ולא מפעיל את החשבון. |

**האתרים האישיים של טליה וניצן: אסור לגעת בהם בשום מצב.**
- `hamizrach-shelanu.web.app`
- `hamizrach-vietnam.web.app`
- הארטיפקט האישי 971333c6 ("המזרח שלנו", פרטי)
- כל פרויקט Firebase אחר
- התיקיות `pers/` ו־`s971/`

## 3. מבנה התיקיות

```
/                         האתר החי (GitHub Pages): index.html, bundle.js, main.js, main.css, v2.css,
                          maps.json, gate.js, sync.js, journey.js, when.js, deeplink.js, assets/, img/,
                          d/ (60 דפי יעד), sitemap.xml, robots.txt, og.jpg, cal.html, yoman.ics
marketing/                מנוע סרטונים ישן (r3–r5), דף חומרים ישן, סקריפטי קרדיטים
project/
  artifact-index.html     ה־index של ארטיפקט התצוגה, בלי התוספות של GitHub
  audit_log.json          התקדמות הבדיקה של כל 3 ימים
  scheduled-tasks.md      שתי הבדיקות הקבועות, בקיצור
  handover/               ← ההעברה הזאת
    PROJECT-SUMMARY.md    הקובץ הזה
    scripts/              build.sh, test.sh, publish.sh
    work/                 כל מה שהבנייה צריכה (העתק של תיקיית העבודה, עם נתיבים יחסיים)
      tips/               הבנייה עצמה: BUILD.sh, bundle.js (המקור), *.src.js,
                          data/*.json (עובדות לכל מדינה), סקריפטי התיקון (pai.py, kr.py,
                          laos4.py, dalat.py, siargao.py, fix118–fix134 ועוד),
                          out-seed/ (קבצי בסיס שהבנייה קוראת), gh/ (counter, ga, sync.js),
                          chk147.js, e2e4.js (בדיקות)
      india_build/        india.py, japan.py, extra*.py
      india/, japan/      נתוני הודו ויפן
      recs_out/, rv/, geo2/, season/, lod/   נתוני המלצות, לינות, קואורדינטות ועונות
      v2src/              perfpatch.py, v2patch.py, v2.css (שכבת העיצוב V2; חייבת לרוץ אחרונה)
      seo/                inject.py ומחולל דפי היעד ותמונת השיתוף (gen.py, build_seo.sh)
      factaudit/          דוחות בדיקת העובדות (24.12) ו־apply.py
      video/              מנועי הסרטונים: tt/r6*.js|html, v6.json, v6l.json, conv_old.py,
                          new6/mk_v6*.py, fin6.py, fin_ends.py
      swipe-page/         כלי דף האישורים: site/index.html, site/cards.json, סקריפטי סבבים
      materials-page/     index.html של דף החומרים לשיתוף ורשימת הקרדיטים
    artifacts/            ייצוא של ארטיפקטים שאין להם עותק אחר (סעיף 8)
```

כלי העזר (סרטונים, דף ההחלקה, SEO ובדיקת העובדות) רצים מתוך `project/handover/work`. הם צריכים קובצי מדיה גדולים (תמונות וסרטונים) שלא הועברו, ולכן לא כולם ירוצו כמו שהם. אבל הקוד והנתונים שלהם שמורים.

## 4. בנייה, בדיקה ופרסום

**דרישות:** python3, node ו־Playwright עם chromium. בסביבת הענן של Claude Code הכול מותקן מראש. **לא מריצים `playwright install`.**

### שלב 0: לפני כל עבודה
```bash
cd hamizrach-shelanu.github.io && git pull
```

### שלב 1: עריכת תוכן
את `out/bundle.js` לא עורכים ישירות, כי כל בנייה דורסת אותו. עורכים את המקור:

| רוצים לשנות | איפה |
|---|---|
| עובדות לפי מדינה | `work/tips/data/{country}.json` |
| המלצות בפאי | `work/tips/pai.py` |
| המלצות בקו רונג | `work/tips/kr.py` |
| המלצות ביעדים אחרים | סקריפט חדש בתבנית של `kr.py`, שמתווסף לשרשרת ב־`BUILD.sh` |
| ויזה | `work/tips/bundle.js`, בערך שורה 4432 (`const VISA`) |

**מלכודות שכדאי להכיר:**
- **לאוס, דאלאת וסיארגאו נבנים מחדש מעותק בסיס.** תיקון שם צריך להיכנס גם לעותק הבסיס, אחרת הוא נדרס:
  - לאוס: `data/laos.json.pre-laos4`
  - דאלאת: `data/vietnam.json.pre-dalat`
  - סיארגאו: `data/philippines.json.pre-siargao`
- **הודו ויפן נכתבים מקבצים אחרים:**
  - הודו: `work/india/useful.json`
  - יפן: `work/japan/draft.json` ו־`work/japan/useful.json`
- **`simdata.py` לא חלק מהבנייה.** שינוי בו צריך להעתיק ידנית ל־`data/*.json`.
- **`fix118.py` מתקן אחרי הבנייה** את שורת הוויזה לסרי לנקה ואת המרחק לנה טוי, ובודק שהטקסט הישן קיים. אם משנים את הטקסט הישן, הבנייה נכשלת.

### שלב 2: בנייה
```bash
TAG=uf149 bash project/handover/scripts/build.sh
```
- `TAG` הוא מספר הגרסה, ותמיד מעלים אותו ב־1.
- הפלט נכתב ל־`project/handover/work/tips/out/`, והתיקייה הזאת לא נשמרת ב־git.

### שלב 3: בדיקה
```bash
bash project/handover/scripts/test.sh
```
- הבדיקה מריצה `node --check` על הקבצים, מעלה שרת מקומי על פורט 8810 וטוענת את האתר בשני רוחבים, 390 ו־1280.
- התוצאה צריכה להיות "שגיאות 0" בשני הרוחבים, ואחריה "הבדיקות עברו".

### שלב 4: הדמיה ואישור של טליה (חובה)
- מצלמים מסך של השינוי ב־Playwright, ב־`deviceScaleFactor: 2`, ושולחים לה.
- **בלי "כן" ממנה, לא מפרסמים.**
- חריגים: תיקון של טעות עובדתית, ודברים בחינם שהיא אישרה מראש. גם אז מספרים לה.

### שלב 5: פרסום לאתר החי
```bash
bash project/handover/scripts/publish.sh
git add -A && git commit -m "עדכון uf149: ..." && git push
```
- `publish.sh` מעתיק את הפלט לשורש המאגר, ומוסיף ל־`index.html` את Travelpayouts, המונה, Analytics ו־`sync.js`.
- הוא גם שומר ב־`project/artifact-index.html` את ה־index הנקי, כלומר הגרסה שהולכת לארטיפקט.
- **הודעות commit בעברית.**

### שלב 6: בדיקה באתר החי
- מחכים כדקה.
- מוודאים ש־`curl -s https://hamizrach-shelanu.github.io/ | grep -o "v=uf[0-9]*"` מחזיר את הגרסה החדשה.
- מוודאים שהטקסט החדש מופיע ב־`bundle.js?v=uf149`.

### שלב 7: אתר התצוגה ב־Claude (אם עדיין משתמשים בו)
- מעלים עם `publish_files` את ארבעת הקבצים מ־`work/tips/out`: `bundle.js`, `main.js`, `maps.json` ו־`index.html`.
- הגדרות: `shared_live: "public"` ו־`artifact_title: "המזרח שלנו · תצוגה"`.

**נבדק ב־24.12.2026:** עותק נקי של המאגר, בלי קבצים זמניים, בונה `bundle.js`, `main.js`, `maps.json` ושאר הקבצים **זהים בית בבית** לאתר החי uf148. גם הבדיקות עברו.

## 5. כללים והעדפות שטליה קבעה

### שפה
- כל שורה שמופיעה לה על המסך בעברית, בלשון נקבה. זה כולל:
  - עדכוני התקדמות קצרים בין פעולות
  - תיאורי פקודות
  - פלט של סקריפטים
  - הנחיות לסוכנים
  - הודעות commit
  - שדות שמופיעים לה במסכי אישור
- שמות לינות בתשובות כותבים בתעתיק עברי. את השם הלועזי מוסיפים בסוגריים רק אם צריך.
- תשובות קצרות. כמה שאלות פתוחות מאחדים לשאלה אחת.
- **באתר:** קול ניטרלי ברבים ("מי שמתחילים… יכולים"), בלי "אנחנו" ובלי "טליה". האתר לא רק לזוגות.

### עיצוב
- **לא משנים את הקו העיצובי.** טרקוטה וקרם, הגופנים הקיימים ומבנה האקורדיונים.
- מותר רק לשפר: ניגודיות, קריאות, מרווחים, ביצועים ונגישות.
- כל שינוי במראה עצמו צריך אישור מראש.
- הקו העיצובי מתועד ב־`artifacts/design-system/`.

### לינות
- **המיקום הוא הקריטריון החשוב ביותר.** הלינה צריכה להיות במרכז העניינים, וצריך לאמת את זה מול הביקורות הכתובות ולא רק לפי המפה. מקום על גבעה או מרוחק לא עובר.
- **מחיר:** הזול ביותר שעובר את כל הקריטריונים, לפי מה שריאלי באזור.
  - בדרך כלל עד כ־120 ₪ ללילה.
  - ביעדים יקרים (יפן, הפיליפינים, מיריסה, קולומבו) התקרה ריאלית לפי היעד, וכותבים בכרטיס שהמחיר מעל הרגיל.
  - בהודו מחפשים מלמטה: כ־35–60 ₪ בצפון וכ־60–90 ₪ בדרום.
- **ציון:** 8.5 ומעלה, עם מספר ביקורות אמיתי. הביקורות הכתובות חשובות יותר מהציון.
- **בחדר:** מיטה זוגית, מקלחת פרטית, מזגן וחדר של 15 מ״ר לפחות.
- **עוד:** אווירה צעירה וחברתית, כ־7 דקות בקטנוע מהמרכז. חדר כושר, פילאטיס או יוגה קרובים הם בונוס.
- **אישור:** טליה מאשרת רק את המראה, בדף ההחלקה. Claude מאמת את כל השאר לפני שכרטיס מגיע אליה. כשיש כמה אפשרויות טובות, שולחים לה רק את המשתלמות ביותר.
- **לא מוחקים לינות** בלי בקשה מפורשת. רק מוסיפים.

### עובדות
- כל עובדה באתר צריכה להיות מאומתת בשני מקורות עצמאיים לפחות. מקום שיש בו ספק כותבים בזהירות.
- המלצה נכנסת רק אם היא חוזרת בכמה מקורות, ולא ממקור יחיד.
- **ויזה ובריאות:** רק ממקורות רשמיים.

### סרטונים
- **תוכן:**
  - התוכן לקוח מהאתר ומאומת שוב במקור נוסף.
  - עברית יומיומית וקלילה, כמו פוסט של מטיילת ולא כמו פרסומת. המותג מופיע רק בסוף, בעדינות.
  - כשיש כמה אפשרויות סבירות, כמו סדר מסלול, מציגים אותן כאפשרויות ולא כ"טעות מול נכון".
- **ויזואליה:**
  - הרבה תמונות וקטעי וידאו, עם חיתוכים מהירים, שמראים בדיוק את מה שהטקסט מדבר עליו.
  - יותר איים, חופים ומפלים, ופחות מקדשים.
- **מדיה מותרת:**
  - רק Wikimedia או CC עם קרדיט, או צילומים שלה.
  - לא תמונות של משתמשים מגוגל מפות, לא תמונות מבוקינג או מאינסטגרם, ולא תמונות של לינות ששייכות לאחרים.
  - **בלי פנים מזוהות של זרים. בלי סרטונים שרואים אותה בהם.** הקליפ IMG_8515 מותר, ואת own14 לא משתמשים.

### אסור
- **תשלום:** לא משתמשים בכלים בתשלום בלי "כן" מפורש: לא Composio, לא Google Places בתשלום, לא Firebase Blaze. ב־Apify מריצים רק פעולות חינמיות.
- **פרטים רגישים:**
  - לא מבקשים ולא מקבלים סיסמאות, קודי אימות או פרטי בנק.
  - מפתחות API מתקבלים רק דרך טופס הפרטים המאובטח, ולא בצ׳אט.
- **חשבונות:** Claude לא נרשם ולא מפעיל בעצמו את החשבונות שלה: Travelpayouts, TikTok, Search Console.
- **אתרים:** לא שואבים מבוקינג ולא מאינסטגרם, ולא עוקפים אתרים חסומים.
- **פרטיות:** לא שולחים מיילים מהחשבון המחובר, ולא שולחים את המייל שלה לשירותים חיצוניים.
- **וואטסאפ:** המספר באתר מיועד רק לטפסים באתר.

## 6. סטטוס

### גמור
- שמונה מדינות עם 60 יעדים, עוזר, שאלון, בונה מסלולים, "לידי" וסנכרון טיול.
- **בדיקת עובדות מלאה בכל המדינות** (uf147, 24.12). הדוחות נמצאים ב־`work/factaudit/`.
- **בפאי:** 4 המלצות חדשות מטיקטוק.
- **בקו רונג:** 4 המלצות (uf148, 24.12):
  - חוף סוק סאן (לונג ביץ') יחד עם המפל
  - חדר הכושר בלו האוס בלונג סט
  - בית חב״ד
  - סאני טורקיש
- **הסרטונים:** כל 85 הסרטונים עברו שיפור (פחות פרסומתיים, עם קרדיטים) והועלו לדף החומרים.

### באמצע
- **25 סרטוני רשימה ישנים עדיין בלי תמונות.** שליפת התמונות מ־Wikimedia (`fetch10.py`) נעצרה בגלל הגבלת קצב. צריך להריץ שוב לאט, ואז להרחיב את `CM` ב־`video/tt/conv_old.py`.
- **סרטון איי הפיליפינים** (`quiz_islands`), וסצנות ה־gems הריקות.
- **בדיקת האמינות של כל 3 ימים:** ההתקדמות ב־`project/audit_log.json`.

### מחכה לטליה
- **קו רונג:** קישורים מגוגל מפות או שמות מלאים לחמשת המקומות שלא נמצאו ברשת: גרין האוס (לינה, שצריכה לעבור את הקריטריונים ולעלות לדף ההחלקה), וונדררס, אווה, היווני ובית הקפה של הישראלים ליד חדר הכושר.
- **אישור "הטורקי":** הזיהוי של "הטורקי" כסאני טורקיש פאסט פוד סביר, אבל לא ודאי.
- **Search Console:** תג המטא של Google Search Console. היא צריכה לשלוח את התג. Claude לא נכנס לחשבון שלה.

### פתוח
- **ביקורת סופית** על כל הלינות וההמלצות.
- **מחיר Baytique.**
- **שאלת הקרדיטים.**
- **שתי בדיקות קטנות:**
  - להוסיף "כרטיס יציאה" לסעיף הסים בפיליפינים.
  - לבדוק את המחיר SLT 821 LKR בסרי לנקה ואת טווח המחירים של Vande Bharat בהודו.
- **סטטיסטיקה פרטית** לטליה.
- **מאגר ידע:** בריאות, חירום, גבולות, שדות תעופה וחגים.
- **סדרות סרטונים:** טיפים לפי מדינה, איפה לישון, והדגמות של האתר.

## 7. שתי הבדיקות הקבועות

שתיהן קיימות כמשימות מתוזמנות **בחשבון Claude הקודם**. **הן לא עוברות אוטומטית.** בחשבון החדש צריך להקים אותן מחדש עם הנוסח שלמטה.

> **שימו לב:** הבדיקה של כל 3 ימים רצה היום **בתוך שיחת העבודה הישנה** (persistent session). בחשבון החדש כדאי להקים אותה כ"שיחה חדשה בכל הפעלה", כי השיחה הישנה לא עוברת.

### בדיקה שבועית: "בדיקה שבועית: המזרח שלנו"
- **מתי:** כל יום ראשון ב־14:13, שעון בנגקוק. ה־cron הוא `CRON_TZ=Asia/Bangkok 13 14 * * 0`.
- **מצב:** בכל הפעלה נפתחת שיחה חדשה, עם התראה לטלפון.
- **נוסח מלא (מילה במילה):**

```
משימה שבועית קבועה שטליה ביקשה (16.12.2026): "פעם בשבוע, גם בלי שאני מבקשת, תריץ בדיקה כוללת על האתר לוודא שכל המידע עדיין עדכני, ואם צריך לעדכן בהתאם".

THE SITE: the general travel-guide site "המזרח שלנו · תצוגה", Claude artifact slug 783aea99-b22b-4c1f-bff8-d6c978129cda (public, https://claude.ai/artifact/Fr6jGMT7bLCiN6AcJKjBbo). Its content lives in the artifact file bundle.js (plus index.html, gate.js). Use the claude-artifacts tools: list_files / read_file to read the live files, and edit_version with path "bundle.js" (shared_live "public", artifact_title "המזרח שלנו · תצוגה", base_version = the live version from get_artifact) for targeted text fixes. Never rewrite the design or structure; content fixes only.

STRICT LIMITS:
- Change ONLY artifact 783aea99. Never touch artifact 971333c6, hamizrach-shelanu.web.app or hamizrach-vietnam.web.app (her personal sites).
- No paid tools of any kind (no Composio, no paid Apify runs, no paid APIs). Booking.com blocks robots: don't scrape it.
- Never delete lodgings or sections. Never add personal details. Keep the neutral plural voice ("כדאי", "אפשר"), no "אנחנו/טליה".
- Read first the user's memory notes (memory_list / memory_read), especially the Hebrew-only, lodging-criteria and design-line notes, and follow them.

WHAT TO CHECK each week, for every country chapter (תאילנד, לאוס, וייטנאם, הפיליפינים, סרי לנקה, קמבודיה, הודו, יפן) and the "לפני הנסיעה" parts (visa check, health & insurance, cost estimate):
1. Entry/visa rules for Israeli passport holders, e-visa/arrival-card names, fees and official URLs: against official government/embassy sources only. Note: the site currently says Thailand's visa exemption for Israelis is 30 days since 15.9.2026 and TDAC is free at tdac.immigration.go.th; verify such statements.
2. Health notices (Israeli Ministry of Health travel pages), safety/travel warnings (e.g. Israeli NSC / gov.il), currency names.
3. Broken official links.
4. Obvious outdated facts (closed attractions, changed ferry/transport operators) when a reliable current source shows it.
Only change a fact when an official or clearly reliable current source contradicts it; cite the source to yourself. If unsure, don't change: list it in the report instead. Prices on the site are estimates: don't chase small price drift.

AFTER EDITING: run `node --check` on the downloaded bundle.js with your edits before publishing, publish once with edit_version, then open the live page with Playwright (chromium is preinstalled) and confirm it loads without page errors.

REPORT (in Hebrew only, feminine address to Talia, short): what was checked, what was changed with the source for each change, what could not be verified, and anything that needs her decision. If nothing changed, say so in one line.
```

**שלושה דברים חשובים כשמקימים אותה מחדש:**

1. **הנוסח הישן מתקן ישירות בארטיפקט.** הוא נכתב לפני שהאתר עבר ל־GitHub, ולפני שטליה ביקשה הדמיה ואישור לפני כל שינוי (16.12). לכן מומלץ לעדכן את הנוסח כך:
   - מתקנים במקור, ב־`project/handover/work`.
   - בונים ובודקים לפי סעיף 4.
   - שולחים לטליה הדמיה, **ומפרסמים רק אחרי האישור שלה.**

   כך זה כתוב גם ב־`project/scheduled-tasks.md`.
2. **הנוסח מזכיר עובדה ישנה.** הוא אומר שהאתר מציג פטור ויזה של 30 יום לתאילנד. אחרי בדיקת העובדות של 24.12 האתר כולל גם הארכה פעם אחת ב־30 יום, תמורת 1,900 באט.
3. **ארטיפקט התצוגה נשאר בחשבון הקודם.** אם הוא כבר לא בשימוש, הבדיקה צריכה לעבוד רק מול GitHub.

### בדיקת אמינות כל 3 ימים: "בדיקת אמינות האתר כל 3 ימים"
- **מתי:** ב־14:17, שעון בנגקוק, בכל יום שלישי בחודש. ה־cron הוא `CRON_TZ=Asia/Bangkok 17 14 */3 * *`.
- **נוסח מלא (מילה במילה):**

```
בדיקה תקופתית שטליה ביקשה (17.12.2026): לעבור על כל הלינות וההמלצות באתר הכללי (artifact 783aea99 + hamizrach-shelanu.github.io), ולוודא שכל פריט נכון ועדכני. לכל פריט צריך ביקורות טובות מכמה מקורות שונים, כלומר המלצה חוזרת ולא ממקור יחיד. צריך גם לוודא שהמקום עדיין פתוח ושהמיקום והמחיר נכונים. לעבוד בכל פעם על חלק אחר באתר, בסבב לפי מדינות, ולתעד את ההתקדמות בקובץ audit_log.json בתיקיית העבודה. פריט שנכשל לא מוחקים לבד: מציגים לטליה בעברית פריט שמומלץ להסיר או לתקן, עם הסיבה, ומחכים לאישור שלה לפני כל שינוי באוויר. בלי כלים בתשלום.
```

ב־`audit_log.json` כדאי לציין את הנתיב המלא: `project/audit_log.json` במאגר.

## 8. כל הארטיפקטים של הפרויקט

כל הארטיפקטים נמצאים **בחשבון Claude הקודם, ולא עוברים לבד.** הקישורים הציבוריים ימשיכו לעבוד כל עוד החשבון הקודם קיים.

| שם | קישור | למה משמש | איפה המקור |
|---|---|---|---|
| המזרח שלנו · תצוגה | https://claude.ai/artifact/Fr6jGMT7bLCiN6AcJKjBbo (ציבורי) | העותק של האתר ב־Claude. הבדיקה השבועית עובדת מולו. | הקבצים בשורש המאגר, ו־`project/artifact-index.html` |
| המזרח שלנו · חומרים לשיתוף | https://claude.ai/artifact/WHfPtrB7rMEBeUCqEc95jS (ציבורי) | 85 סרטונים לטיקטוק ואינסטגרם, עם כיתובים וקרדיטים | `work/materials-page/index.html` (הרשימה והכיתובים) ומנועי הסרטונים ב־`work/video/`. **קובצי הווידאו עצמם (כ־250MB) לא במאגר.** |
| אישורים · המזרח שלנו | https://claude.ai/artifact/KJ1oLLVj5zj2JcNzq1DZzM (פרטי) | דף ההחלקה: טליה מאשרת לינות ואטרקציות לפי המראה | `artifacts/approval-page/` (`index.html`, `cards.json`), כלי הסבבים ב־`work/swipe-page/`. **ההחלטות (550) בחבילה הפרטית.** התמונות (54MB, 486 קבצים) לא במאגר. |
| המזרח שלנו (קו עיצובי) | https://claude.ai/artifact/7iveLZzMfuSZFkj2aNaDVp | הקו העיצובי: צבעים, גופנים, טוקנים | `artifacts/design-system/` |
| תסריטים לטיקטוק | https://claude.ai/artifact/5Nsqg6nHZgziFCRhu5SqNA (פרטי) | 12 תסריטים והקו לטיקטוק | `artifacts/tiktok-scripts.md` |
| הדמיית אינסטגרם | https://claude.ai/artifact/HHL9Ny3nPh2mSkHM86o5Ep (פרטי) | איך הפרופיל והפוסטים ייראו, ותוכנית פוסטים | `artifacts/instagram-mockup/` |
| תוכנית עסקית ושיווקית | https://claude.ai/artifact/Ec8dh8BorXahcpJQKKtGa2 (פרטי) | תוכנית עסקית ושיווק | **בחבילה הפרטית בלבד** |

**לא יוצאו:**
- **שני דפי עבודה ישנים:** "בדיקה חוזרת · לינות שאישרנו" (15.12) ו"כיוונים לאיורים באתר" (16.12). התוכן שלהם כבר באתר.
- **הארטיפקטים האישיים של הטיול:** 971333c6, "מסלול בלאוס", "חודש בווייטנאם", "הטיול למזרח" ו"סטורי מהיומן". הם לא חלק מהאתר הכללי, ולא נגעתי בהם.

## 9. מפתחות, חשבונות וחומר פרטי

**אין במאגר אף מפתח סודי.** המזהים שכן מופיעים בו ציבוריים מטבעם:
- הגדרות Firebase ב־`sync.js`. מפתח של אפליקציית ווב ב־Firebase אינו סוד, וההגנה היא בכללי Firestore.
- מזהה Travelpayouts.
- מזהה Analytics.

**מה צריך להגדיר בחשבון החדש:**

| מה חסר | איפה מגדירים |
|---|---|
| הרשאת push למאגר `hamizrach-shelanu/hamizrach-shelanu.github.io` | ב־Claude Code: חיבור GitHub ב־claude.ai/settings, והוספת המאגר לסביבה. בלי זה אי אפשר לפרסם. |
| גישה ל־Firebase `hamizrach-trips` | נדרשת רק לשינוי בכללים או בסנכרון. מוסיפים את חשבון הגוגל הנכון ב־console.firebase.google.com, בהגדרות הפרויקט, תחת "Users and permissions". |
| מפתח API, אם יידרש בעתיד | רק דרך טופס הפרטים המאובטח של Claude (request_credential), ולעולם לא בצ׳אט. |

**החבילה הפרטית (לא במאגר):**
- התוכנית העסקית
- 550 ההחלטות מדף האישורים, וקובצי ההחלטות מסבבים קודמים
- אפשרות: קובצי הסרטונים ותמונות דף האישורים

את החבילה מעבירים בערוץ פרטי. האפשרויות מוצגות לאבא של טליה בצ׳אט.
