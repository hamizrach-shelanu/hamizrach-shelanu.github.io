# The guide is not only for couples (Talia 16.12.2026: "במקומות שכתוב לזוגות תשנה את זה כי זה כבר מדריך לא רק לזוגות").
# "מיטה זוגית", "חדר זוגי", "תא/קבינה זוגי", "קיאק זוגי" stay: they say what the bed/room/boat is, not who the guide is for.
# Reviewers ("זוג ישראלי כתב", "זוגות נתנו לו 9.0 ב־Booking") stay: they report who wrote the review.
# Usage: python3 nocouple.py out/bundle.js   |   python3 nocouple.py --main out/main.js
import re, sys
P = [
  ('for:"זוגות שרוצים להאט', 'for:"מי שרוצה להאט'),
  ('for:"זוגות מים:', 'for:"אוהבי מים:'),
  ('for:"זוגות שרוצים הרפתקה גדולה', 'for:"מי שרוצה הרפתקה גדולה'),
  ('for:"זוגות שרוצים עולם אחר', 'for:"מי שרוצה עולם אחר'),
  ('מתאים לזוגות שרוצים קיאק', 'מתאים למי שרוצה קיאק'),
  ('אהוב על זוגות', 'אהוב על מטיילים'),
  ('וגם חדרים לזוגות', 'וגם חדרים לשניים'),
  ('מה הכי מתאים לכם כזוג', 'מה הכי מתאים לכם'),
  ('איזה סוג חוויה זוגית אתם מחפשים?', 'איזה סוג חוויה אתם מחפשים?'),
  ('זוג משלם בערך 100 THB כל אחד', 'שניים משלמים בערך 100 THB כל אחד'),
  ('זוג עם קעקועים צריך להיכנס בנפרד', 'שני אנשים עם קעקועים צריכים להיכנס בנפרד'),
  ('לזוג ישראלי שמטייל בדרום־מזרח אסיה', 'למטיילים ישראלים בדרום־מזרח אסיה, בהודו וביפן'),
  ('מתאים לכל זוג', 'מתאים לכולם'),
  ('ערב רגוע בזוג', 'ערב רגוע'),
  ('ערב זוגי חגיגי', 'ערב חגיגי'),
  ('ארוחת ערב זוגית', 'ארוחת ערב מיוחדת'),
  ('ערב זוגי', 'ערב מיוחד'),
  ('חוויה זוגית', 'חוויה משותפת'),
  ('פעילות זוגית', 'פעילות משותפת'),
  ('אימון זוגי', 'אימון בזוגות'),
  ('סדנת בישול זוגית', 'סדנת בישול'),
  ('שנורקלינג זוגי', 'שנורקלינג'),
  ('שיעור גלישה זוגי', 'שיעור גלישה'),
  ('טיול זוגי', 'טיול'),
  ("בראנץ' זוגי", "בראנץ'"),
  ('רכיבה זוגית', 'רכיבה'),
  ('לשיטוט זוגי', 'לשיטוט'),
  ('>שלחו לבן/בת הזוג<', '>לשלוח בוואטסאפ<'),
  ('לשלוח לבן/בת הזוג', 'לשלוח למי שנוסע איתכם'),
  ('לרשימה של בן/בת הזוג', 'לרשימה של מי שנוסע איתכם'),
  ('כדי שגם לבן/בת הזוג תהיה', 'כדי שגם למי שנוסע איתכם תהיה'),
  ('בן/בת הזוג', 'מי שנוסע איתכם'),
  ('הערכה לזוג', 'הערכה לשני אנשים'),
  ('למסלול זוגי בתקציב ביניים', 'למסלול בתקציב ביניים'),
]
def lit(t):  # the same text, written plainly or as \uXXXX escapes (the app's main.js mixes both)
  return ''.join(re.escape(ch) if ord(ch) < 128 else '(?:%s|\\\\u%04[xX]?%s)' % (re.escape(ch), '') for ch in t)
def esc_pat(t):
  out = []
  for ch in t:
    if ord(ch) < 128: out.append(re.escape(ch))
    else: h = '%04x' % ord(ch); out.append('(?:%s|\\\\u(?i:%s))' % (re.escape(ch), h))
  return ''.join(out)
main = sys.argv[1] == '--main'; f = sys.argv[-1]
s = open(f, encoding='utf8').read(); n0 = s
done = {}
for a, b in P:
  if main:
    s, k = re.subn(esc_pat(a), lambda m: b.encode('ascii', 'backslashreplace').decode().replace('\\u', '\\u') if False else b, s)
  else:
    k = s.count(a); s = s.replace(a, b)
  if k: done[a] = k
if not main:
  # a price "for two": "כ-60 ש״ח לזוג" → "לשניים" (not "לזוגות", and not the reviewers)
  s, k = re.subn(r'לזוג(?!ות|י|ית| ישראלי)', 'לשניים', s); done['לזוג→לשניים'] = k
open(f, 'w', encoding='utf8').write(s)
print('nocouple', f, sum(done.values()), 'changes')
for k, v in done.items(): print('  ', v, k)
