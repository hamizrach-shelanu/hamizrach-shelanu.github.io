#!/usr/bin/env python3
# Japan chapter: patches the site's code after the India step, same template as india.py.
# usage:  python3 japan.py bundle IN OUT   (in the build chain, right after india.py bundle)
#         python3 japan.py src             (runs india.py src first, then adds Japan to main.js, plan/cmp sources, build.js, data/japan.json)
import json, sys, os, re, subprocess
H = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(H)
T = S + '/tips'
sys.path.insert(0, H)
from extra_jp import X, QUIZ

DF = S + '/japan/draft.json'
D = json.load(open(DF, encoding='utf-8'))
UF = S + '/japan/useful.json'
U = json.load(open(UF, encoding='utf-8')) if os.path.exists(UF) else None
DEST = {d['he']: d for d in D['dests']}
MAIN = ["טוקיו", "הקונה", "פוג׳י – קוואגוצ׳יקו", "טקאיאמה", "קיוטו", "נארה", "אוסקה"]
ADD = ["סאפורו", "אוקינאווה – נאהה"]
ALL = MAIN + ADD
CN = "יפן"
missing = [n for n in ALL if n not in DEST or n not in X]
j = lambda o: json.dumps(o, ensure_ascii=False)
ja = lambda o: json.dumps(o, ensure_ascii=True)

def rep(s, old, new, count=1, label=''):
    n = s.count(old)
    if n != count: raise SystemExit(f'ANCHOR {label or old[:60]!r}: found {n}, expected {count}')
    return s.replace(old, new)

def cat(pre, body, post):
    body = body.lstrip(',')
    sep = '' if pre.rstrip().endswith((',', '{', '[')) else ','
    return pre + sep + body + post

def rx_alt(names):
    return '|'.join(re.escape(n).replace('\\ ', ' ') for n in names)

def months(n):
    return ''.join(str(max(1, min(3, int(c)))) for c in DEST[n]['months'])

def before_line_end(s, key, tail, label):
    # find the (unique) line containing key, and insert text before `tail` at that line's end
    i = s.find(key)
    if i < 0 or s.find(key, i + 1) >= 0: raise SystemExit('ANCHOR ' + label)
    e = s.index('\n', i) if '\n' in s[i:] else len(s)
    k = s.rindex(tail, i, e)
    return s, k

ALLN = rx_alt(ALL + ['יפן', 'שינג׳וקו', 'שיבויה', 'אסקוסה', 'הוקאידו', 'אוקינאווה', 'נאהה', 'קוואגוצ׳יקו', 'פוג׳י', 'ניקו', 'קמאקורה', 'קובה', 'אוטארו', 'ניסקו', 'הירושימה', 'שיראקאווה'])

# ------------------------------------------------------------------ bundle
def bundle(src, out):
    s0 = open(src, encoding='utf-8').read(); s = s0
    if '"יפן":{tag:' in s: raise SystemExit('already has Japan')
    # 1. choose cards + quiz (the overview map itself already has Japan: geo2/out4.txt is generated with it)
    c = D['card']
    card = '{tag:%s,for:%s,has:%s,cost:%s,time:%s,season:%s}' % tuple(j(c[k]) for k in ['tag', 'for', 'has', 'cost', 'time', 'season'])
    old = 'const N=["לאוס","וייטנאם","הפיליפינים","סרי לנקה","קמבודיה","תאילנד","הודו"];'
    i = s.index('\n};\n' + old)
    s = cat(s[:i], '\n "יפן":' + card, s[i:])
    s = rep(s, old, old.replace('"הודו"]', '"הודו","יפן"]'))
    for lab, pts in QUIZ.items():
        s = rep(s, '  [%s,{' % j(lab), '  [%s,{"יפן":%d,' % (j(lab), pts), 1, 'quiz ' + lab)
    s = rep(s, '<p class="lead">שבע מדינות,', '<p class="lead">שמונה מדינות,')
    s = rep(s, '<small>שבע המדינות במדריך · לחיצה לפתיחה</small>', '<small>שמונה המדינות במדריך · לחיצה לפתיחה</small>')
    s = rep(s, 'ובהודו החורף לדרום ולמישורים והקיץ להרים.', 'בהודו החורף לדרום ולמישורים והקיץ להרים, וביפן האביב והסתיו הכי יפים.')
    # 2. route order on the country map
    TP = {t['pair']: t['options'] for t in D['transport']}
    def legtxt(a, b):
        o = TP.get(a + '|' + b) or TP.get(b + '|' + a)
        if o:
            x = next((y for y in o if y.get('best')), o[0]); return f"{x['m']}, {x['t']}"
        for l in D['route']['legs']:
            if {l[0], l[1]} == {a, b}: return l[3].split(' · ')[0]
        return 'רכבת או אוטובוס'
    fw = [legtxt(MAIN[k], MAIN[k + 1]) for k in range(len(MAIN) - 1)]
    bw = [legtxt(MAIN[k + 1], MAIN[k]) for k in reversed(range(len(MAIN) - 1))]
    R = '"יפן":{s:[{p:%s,t:%s},{p:%s,t:%s}],o:[["מטוקיו לאוסקה","נוחתים בטוקיו, עוברים בהקונה ובפוג׳י, עולים להרים בטקאיאמה ומסיימים בקיוטו, נארה ואוסקה. טסים הביתה מאוסקה (KIX)."],["מאוסקה לטוקיו","אותו מסלול הפוך, למי שנוחת באוסקה."]],\n  n:"סאפורו ואוקינאווה רחוקות מהמסלול, ומגיעים אליהן בטיסה פנימית זולה. סאפורו מתאימה לשלג בחורף, ואוקינאווה לים מאפריל עד אוקטובר (בלי טייפונים)."}' % (
        j(MAIN), j(fw), j(MAIN[::-1]), j(bw))
    i = s.index('\n};\nconst C3=[[242,177,52]')
    s = cat(s[:i], '\n ' + R, s[i:])
    # 3. months per destination, FAQ, visa days
    W = ',\n  \'יפן\': [' + ','.join(
        '[%s,%s,%s%s]' % (j(n), j(DEST[n]['type'] if DEST[n]['type'] in ('city', 'beach', 'mountain') else 'city'), j(months(n)),
                         (',' + j(DEST[n]['monthNote'])) if DEST[n].get('monthNote') else '') for n in ALL) + ']'
    i = s.index("\n};\nconst LV = ['', 'פחות מומלץ', 'טוב', 'מצוין'];")
    s = cat(s[:i], W, s[i:])
    i = s.index("\n};\nconst VISA_DAYS = {")
    s = cat(s[:i], ',\n  \'יפן\': ' + j(D['faq']), s[i:])
    s = rep(s, "'הודו': 30 };", "'הודו': 30, 'יפן': %d };" % int(D['visa']['days']))
    # 4. journal tables (map M already has Japan)
    s = rep(s, 'cambodia: "קמבודיה", india: "הודו" };\n// photo-book', 'cambodia: "קמבודיה", india: "הודו", japan: "יפן" };\n// photo-book')
    s = rep(s, 'india: ["#ffd6c2", "#b0331b"], free:', 'india: ["#ffd6c2", "#b0331b"], japan: ["#ffe1e6", "#b3123a"], free:')
    s = rep(s, 'india: "INDIA" };', 'india: "INDIA", japan: "JAPAN" };')
    en = ', '.join('%s: %s' % (j(n), j(X[n]['en'].upper())) for n in ALL)
    k = s.index('"ביר": "BIR"'); e = s.index(' };', k)
    s = s[:e] + ', ' + en + s[e:]
    # icon: a torii gate
    i = s.index('\n  india: `<path d="M50 20c8 12 8 28 0 40')
    s = s[:i] + '\n  japan: `<path d="M14 26c24 6 48 6 72 0v9c-24 5-48 5-72 0z"/><path d="M22 44h56v7H22z"/><path d="M28 35h8v53h-8zM64 35h8v53h-8z"/><path d="M46 44h8v7h-8z"/>`,' + s[i:]
    s = rep(s, 'india: ["#ffe6d6", "#8f2a12", "#e8956b"],', 'india: ["#ffe6d6", "#8f2a12", "#e8956b"], japan: ["#ffe8ec", "#8c0f2e", "#e88aa0"],')
    s = rep(s, 'srilanka: "סרי לנקה", india: "הודו" };', 'srilanka: "סרי לנקה", india: "הודו", japan: "יפן" };', 1, 'CNAME')
    # 5. "how many nights" questions
    Qs = []
    for n in ALL:
        x = X[n]
        q = ', '.join('[%s, A(%s)]' % (j(qq), ', '.join(j(a) for a in ans)) for qq, ans in x['q'])
        Qs.append('  %s: { r: %s,%s q: [%s] }' % (j(n), j(x['r']), (' base: %d,' % x['base']) if x.get('base') else '', q))
    k = s.index('\n};\nconst KEY = "gdQz";')
    s = cat(s[:k], '\n' + ',\n'.join(Qs) + ',', s[k:])
    # 6. transport (__TP)
    a = s.index('window.__TP='); b = s.index('\n', a)
    line = s[a:b]; o = line.index('{'); e = line.rindex('}')
    TPD = json.loads(line[o:e + 1]); TPD[CN] = TP
    s = s[:a] + line[:o] + j(TPD) + line[e + 1:] + s[b:]
    # 7. place names, time zone, country of a place
    pl = ', '.join('[/%s/i, %s]' % ('|'.join(re.escape(al).replace('\\ ', '\\s?') for al in X[n]['alias']), j(n)) for n in ALL)
    k = s.index('[/phu\\s?quoc/i, "פו קווק"],'); e = s.index('];', k)
    s = s[:e] + ',\n  ' + pl + s[e:]
    s = rep(s, '/.test(d) ? "+05:30" : "+07:00";', '/.test(d) ? "+05:30" : /%s/.test(d) ? "+09:00" : "+07:00";' % ALLN)
    s = rep(s, '/, "הודו"]];\nconst ctryOf', '/, "הודו"], [/%s/, "יפן"]];\nconst ctryOf' % ALLN)
    s = rep(s, '"קמבודיה", "הודו"].map(c => `<option>${c}</option>`)', '"קמבודיה", "הודו", "יפן"].map(c => `<option>${c}</option>`)')
    s = rep(s, '"קמבודיה", "הודו"];', '"קמבודיה", "הודו", "יפן"];', 1, 'SITE_C')
    s = rep(s, 'kh: "קמבודיה", in: "הודו" };', 'kh: "קמבודיה", in: "הודו", jp: "יפן" };')
    s = rep(s, '"קמבודיה": "cambodia", "הודו": "india" };\nconst plKey', '"קמבודיה": "cambodia", "הודו": "india", "יפן": "japan" };\nconst plKey')
    # 8. route planner legs
    legs = ',\n    '.join('[%s, %s, %s, %s]' % (j(l[0]), j(l[1]), j(l[2]), j(l[3])) for l in D['route']['legs'])
    a = s.index('const ROUTES = {'); b = s.index('\n};', a)
    s = cat(s[:b], '\n  "יפן": { entry: %s, legs: [\n    %s] }' % (j(D['route']['entry']), legs), s[b:])
    s = rep(s, '/, "הודו"], [/אל נידו|קורון|בורקאי', '/, "הודו"], [/%s/, "יפן"], [/אל נידו|קורון|בורקאי' % ALLN, 1, 'CTRY_RE')
    s = rep(s, '"הפיליפינים", "הודו"];', '"הפיליפינים", "הודו", "יפן"];', 1, 'COUNTRIES')
    # 9. coordinates, visa, prices, phrases, hospitals, emergency
    pc = ', '.join('%s: [%.3f, %.3f, 9]' % (j(n), DEST[n]['lat'], DEST[n]['lng']) for n in ALL)
    a = s.index('const PLACES = {'); b = s.index('};', a)
    s = cat(s[:b].rstrip(), '\n  ' + pc + ' ', s[b:])
    v = D['visa']
    vis = '    "יפן": { days: %s, rule: %s%s },\n' % (j(v['days']), j(v['rule']), (', ext: ' + j(v['ext'])) if v.get('ext') else '')
    s = rep(s, '    _note: "נבדק בדצמבר 2026.', vis + '    _note: "נבדק בדצמבר 2026.')
    pr = '    "יפן": { items: %s%s },\n' % (j(D['prices']['items']), (', note: ' + j(D['prices']['note'])) if D['prices'].get('note') else '')
    s = rep(s, '    "הפיליפינים": { items: [["ארוחה במסעדה מקומית (קרינדריה)"', pr + '    "הפיליפינים": { items: [["ארוחה במסעדה מקומית (קרינדריה)"')
    ph = D['phrases']
    a = s.index('const PHRASES = ['); b = s.index('];\n', a)
    s = cat(s[:b], '\n  ["יפן", %s, %s]' % (j(ph['lang']), j(ph['list'])), s[b:])
    a = s.index('const HOSP = ['); b = s.index('];\n', a)
    s = cat(s[:b], '\n  ' + ', '.join('["יפן", %s, %s, %s]' % (j(h[0]), j(h[1]), j(h[2])) for h in D['hospitals']), s[b:])
    a = s.index('const SOS = ['); b = s.index('];\n', a)
    s = cat(s[:b], ',\n  ["יפן", %s, "https://new.embassies.gov.il/japan/he", "שגרירות ישראל בטוקיו"]' % j(D['emergency']), s[b:])
    open(out, 'w', encoding='utf-8').write(s)
    print('bundle japan ok', len(s) - len(s0), 'bytes added; missing', missing)


# ------------------------------------------------------------------ overlay module: destinations of the Japan tab
AVOID = [
 ("ברים ומועדונים עם ״מלווים״ ברחוב בקבוקיצ׳ו וברופונגי", "מגישים חשבון מנופח מאוד. נכנסים רק למקום שבחרתם בעצמכם, עם מחירים כתובים."),
 ("לצלם גיישות ולהיכנס לסמטאות פרטיות בגיון", "בחלק מהסמטאות יש קנס. מצלמים רק ברחובות הראשיים, ובלי להטריד."),
 ("לקנות JR Pass ארצי בלי לחשב", "מאז שהמחיר עלה, למסלול טוקיו–קיוטו–אוסקה כרטיסים בודדים יוצאים לרוב זולים יותר."),
 ("להגיע להר פוג׳י ביום מעונן", "ההר מתגלה בעיקר בבוקר מוקדם. בודקים תחזית ומצלמות חיות לפני הנסיעה."),
]
def overlay():
    def nights(n):
        r = X[n]['r']; return f"{r[0]} עד {r[1]} לילות" if r[0] != r[1] else f"{r[0]} לילה" if r[0] == 1 else f"{r[0]} לילות"
    def block(n, i):
        d = DEST[n]; mn = d.get('monthNote', '')
        return ('<div class="gd-dest ja-x" style="order:%d"><div class="gd-dest-head"><h3>%s</h3><span class="gd-nights">%s</span></div>'
                '<p class="gd-p">%s</p><div class="gd-fact"><b>איפה כדאי לישון</b><span>%s</span></div>'
                '<div class="gd-fact"><b>ישראלים</b><span>%s</span></div>%s'
                '<div class="gd-empty ja-empty">הלינות כאן בבדיקה, ויעלו אחרי אישור.</div></div>') % (
            100 + i, n, nights(n), d['what'], d['centerArea'], d['israeli'],
            ('<div class="gd-fact"><b>עונה</b><span>%s</span></div>' % mn) if mn else '')
    html = ''.join(block(n, i) for i, n in enumerate(MAIN))
    html += '<div class="gd-dest ja-x ja-sum" style="order:%d"><div class="gd-dest-head"><h3 class="ja-sumh">תוספות בטיסה פנימית</h3></div><p class="gd-p">סאפורו בצפון ואוקינאווה בדרום רחוקות מהמסלול הראשי. טיסה פנימית בחברת לואו־קוסט זולה וקצרה יותר מרכבת.</p></div>' % (100 + len(MAIN))
    html += ''.join(block(n, i + len(MAIN) + 1) for i, n in enumerate(ADD))
    avoid = '<details class="gd-det ja-x"><summary>ממה היינו מתרחקים</summary><ul class="gd-facts-l">%s</ul></details>' % ''.join('<li><b>%s.</b> %s</li>' % a for a in AVOID)
    js = """// Japan chapter overlay. Generated by india_build/japan.py; do not edit by hand.
const HTML = %s, AVOID = %s;
if (!document.getElementById('ja-css')) { const s = document.createElement('style'); s.id = 'ja-css'; s.textContent = '.ja-on>.gd-empty:not(.ja-empty){display:none}.ins-has>.ja-empty{display:none}.ja-sum{background:#ffeef1;border-radius:16px;padding:12px 14px}.ja-sumh{color:#8c0f2e}'; document.head.appendChild(s); }
const isJp = () => document.querySelector('.gd-tab.is-on')?.textContent.split('·')[0].trim() === 'יפן';
window.__japanApply = () => {
  const band = document.querySelector('.gd-tabs')?.parentElement; if (!band) return;
  if (!isJp()) { document.querySelectorAll('.ja-x').forEach(e => e.remove()); if (band.classList.contains('ja-on')) band.classList.remove('ja-on'); return; }
  if (!band.classList.contains('ja-on')) band.classList.add('ja-on');
  if (band.querySelector(':scope>.ja-x')) return;
  const t = document.createElement('template'); t.innerHTML = AVOID + HTML;
  const lastDet = [...band.children].filter(c => c.matches('details.gd-det')).pop();
  const ref = lastDet ? lastDet.nextSibling : null;
  [...t.content.children].forEach(n => band.insertBefore(n, ref));
};
if (!window.__japanObs) { window.__japanObs = new MutationObserver(() => { window.__japanObs.disconnect(); try { window.__japanApply(); } finally { window.__japanObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }); window.__japanObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
window.__japanApply();
return 'japan ok';
""" % (j(html), j(avoid))
    open(T + '/japan.src.js', 'w', encoding='utf-8').write(js)

# ------------------------------------------------------------------ sources
def srcs():
    r = subprocess.run([sys.executable, H + '/india.py', 'src'], capture_output=True, text=True)
    print(r.stdout.strip(), r.stderr.strip())
    if r.returncode: raise SystemExit('india src failed')
    # main.js
    p = T + '/out/main.js'; s = open(p, encoding='utf-8').read()
    v = D['visa']
    rows = [{"label": "ויזה", "value": v['rule']}]
    if v.get('ext'): rows.append({"label": "הארכה", "value": v['ext']})
    srcl = [{"text": "משרד החוץ של יפן: פטור מוויזה", "href": "https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html"},
            {"text": "Visit Japan Web", "href": "https://www.vjw.digital.go.jp/"}]
    ent = '    japan: { rows: %s, note: %s, src: %s }' % (ja(rows), ja(D.get('visaNote', "ממלאים את Visit Japan Web לפני הטיסה, ומציגים את קודי ה־QR בשדה.")), ja(srcl))
    i = s.index('\n  };\n  var SKIP = {')
    s = cat(s[:i], '\n' + ent, s[i:])
    s = rep(s, 'cambodia: c_cambodia_default, india: c_srilanka_default };', 'cambodia: c_cambodia_default, india: c_srilanka_default, japan: c_srilanka_default };')
    fact = [{"label": "עלות ליום לאדם", "value": D['card']['cost'].split(' · ')[0]},
            {"label": "עונה", "value": D['card']['season']},
            {"label": "לינה", "value": "בבדיקה. נוסיף לינות אחרי שנבדוק אותן לפי הקריטריונים."}]
    e1 = '    { key: "japan", name: %s, line: %s, facts: %s }\n  ];\n  var rules = [' % (ja(CN), ja(D['card']['tag']), ja(fact))
    k = s.index('\n  ];\n  var rules = [')
    s = s[:k] + ',\n' + e1 + s[k + len('\n  ];\n  var rules = ['):]
    mj = open(S + '/geo2/mapsJapan.json', encoding='utf-8').read()
    a = s.index('  var MAPS = {'); b = s.index('\n', a)
    line = s[a:b]; e = line.rindex('}')
    s = s[:a] + line[:e] + ', "japan": ' + mj + line[e:] + s[b:]
    s = rep(s, 'sel === "india" ? ', 'sel === "japan" ? %s : sel === "india" ? ' % ja("הלינות ביפן בבדיקה ויעלו אחרי אישור. בינתיים, היעדים והמידע כבר כאן."))
    open(p, 'w', encoding='utf-8').write(s)
    # plan.src.js
    p = T + '/plan.src.js'; s = open(p, encoding='utf-8').read()
    stops = ', '.join('[%s, %d]' % (j(n), X[n]['pr']) for n in ALL)
    k = s.index('    "הודו": { start:'); e = s.index('\n', k)
    s = s[:e] + '\n    "יפן": { start: f => f === "טוקיו" ? "נוחתים בטוקיו." : "נוחתים בטוקיו (או באוסקה), וממשיכים ל" + f + ".", stops: [%s] },' % stops + s[e:]
    Lg = {}
    for l in D['route']['legs']:
        Lg[l[0] + '>' + l[1]] = [l[3].split(' · ')[0], 1 if l[2] >= 6 else 0.5]
    lg = ''.join('    %s: %s,\n' % (j(k_), j(v_)) for k_, v_ in Lg.items())
    s = rep(s, '  };\n  const leg = (a, b) =>', lg + '  };\n  const leg = (a, b) =>')
    SZ = {'3': 'G', '2': 'O', '1': 'B'}
    MI = []
    for n in ALL:
        d, x = DEST[n], X[n]
        sz = ''.join(SZ[c] for c in months(n))
        bad = ','.join(str(k_ + 1) for k_, c in enumerate(months(n)) if c == '1')
        notes = [[bad, d['monthNote']]] if bad and d.get('monthNote') else []
        MI.append('    %s: { cap: %s, t: %s, why: %s, cut: %s, sz: %s, n: %s }' % (j(n), j(n), j(x['t']), j(d['what']), j(x['cut']), j(sz), j(notes)))
    i = s.index('\n  };\n  const STY = [')
    s = cat(s[:i], '\n' + ',\n'.join(MI), s[i:])
    k = s.index('"ביר": [2, 4],'); e = s.index('\n  };', k)
    s = s[:e] + '\n    ' + ', '.join('%s: %s' % (j(n), j(X[n]['r'])) for n in ALL) + ',' + s[e:]
    k = s.index('"ביר": "Bir Billing"'); e = s.index(' };', k)
    s = s[:e] + ',\n    ' + ', '.join('%s: %s' % (j(n), j(X[n]['bk'])) for n in ALL) + s[e:]
    open(p, 'w', encoding='utf-8').write(s)
    # cmp.src.js
    p = T + '/cmp.src.js'; s = open(p, encoding='utf-8').read()
    k = s.index('"ביר": "Bir, India"'); e = s.index(' };', k)
    s = s[:e] + ', ' + ', '.join('%s: %s' % (j(n), j(X[n]['en'] + ', Japan')) for n in ALL) + s[e:]
    open(p, 'w', encoding='utf-8').write(s)
    # build.js
    p = T + '/build.js'; s = open(p, encoding='utf-8').read()
    s = rep(s, 'india: "הודו" };\nconst DESTS', 'india: "הודו", japan: "יפן" };\nconst DESTS')
    s = rep(s, '"ביר"];', '"ביר",' + ','.join(j(n) for n in ALL) + '];')
    s = rep(s, ' + mod("india.js", fs.readFileSync(__dirname + "/india.src.js", "utf8"));', ' + mod("india.js", fs.readFileSync(__dirname + "/india.src.js", "utf8")) + mod("japan.js", fs.readFileSync(__dirname + "/japan.src.js", "utf8"));')
    open(p, 'w', encoding='utf-8').write(s)
    overlay()
    if U: json.dump(U, open(T + '/data/japan.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('sources japan ok; useful', bool(U), 'missing', missing)

if __name__ == '__main__':
    if missing: print('WARNING missing dests:', missing)
    if sys.argv[1] == 'bundle': bundle(sys.argv[2], sys.argv[3])
    else: srcs()
