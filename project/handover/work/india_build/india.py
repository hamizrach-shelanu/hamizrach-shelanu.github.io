#!/usr/bin/env python3
# India chapter: patches the site's code (bundle step, main.js, plan/cmp sources, build.js) from the India data files.
# usage:  python3 india.py bundle IN OUT     (in the build chain, after recs2.py)
#         python3 india.py src               (main.js, plan.src.js, cmp.src.js, build.js, data/india.json; from *.preindia copies, so it can be rerun)
import json, sys, os, re, shutil
H = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(H)                       # scratchpad
T = S + '/tips'
sys.path.insert(0, H)
from extra import X, QUIZ

DF = os.environ.get('INDIA_DF') or (S + '/india/draft2.json' if os.path.exists(S + '/india/draft2.json') else S + '/india/draft.json')
D = json.load(open(DF, encoding='utf-8'))
UF = S + '/india/useful.json'
U = json.load(open(UF, encoding='utf-8')) if os.path.exists(UF) else None
DEST = {d['he']: d for d in D['dests']}
WINTER = ["דלהי", "רישיקש", "פושקר", "אודייפור", "ורנאסי", "צפון גואה – ארמבול", "דרום גואה – פלולם", "גוקרנה", "המפי", "ורקלה"]
SUMMER = ["מנאלי העתיקה", "קסול ועמק פרווטי", "דרמקוט ומקלאוד גאנג׳", "ביר"]
ALL = WINTER + SUMMER
CN = "הודו"
missing = [n for n in ALL if n not in DEST or n not in X]
j = lambda o: json.dumps(o, ensure_ascii=False)
ja = lambda o: json.dumps(o, ensure_ascii=True)

def rep(s, old, new, count=1, label=''):
    n = s.count(old)
    if n != count: raise SystemExit(f'ANCHOR {label or old[:60]!r}: found {n}, expected {count}')
    return s.replace(old, new)


def cat(pre, body, post):
    # join an item into a list/object literal, with exactly one comma before it
    body = body.lstrip(',')
    sep = '' if pre.rstrip().endswith((',', '{', '[')) else ','
    return pre + sep + body + post

def rx_alt(names):
    return '|'.join(re.escape(n).replace('\\ ', ' ') for n in names)

def months(n):
    m = DEST[n]['months']
    return ''.join(str(max(1, min(3, int(c)))) for c in m)

# ------------------------------------------------------------------ bundle
def bundle(src, out):
    s = open(src, encoding='utf-8').read()
    L = s.split('\n')
    # 1. choose-section route map (line 4) with India
    new4 = open(S + '/geo2/out4.txt', encoding='utf-8').read()
    a = s.index('const SVG="<svg class=\\"rm-map\\"'); b = s.index('",CSS=".rm-map', a)
    s = s[:a] + 'const SVG="' + new4 + s[b:]
    # 2. choose cards + quiz
    c = D['card']
    card = '{tag:%s,for:%s,has:%s,cost:%s,time:%s,season:%s}' % tuple(j(c[k]) for k in ['tag', 'for', 'has', 'cost', 'time', 'season'])
    i = s.index('\n};\nconst N=["לאוס","וייטנאם","הפיליפינים","סרי לנקה","קמבודיה","תאילנד"];')
    s = cat(s[:i], '\n "הודו":' + card, s[i:])
    s = rep(s, 'const N=["לאוס","וייטנאם","הפיליפינים","סרי לנקה","קמבודיה","תאילנד"];', 'const N=["לאוס","וייטנאם","הפיליפינים","סרי לנקה","קמבודיה","תאילנד","הודו"];')
    for lab, pts in QUIZ.items():
        s = rep(s, '  [%s,{' % j(lab), '  [%s,{"הודו":%d,' % (j(lab), pts), 1, 'quiz ' + lab)
    s = rep(s, '<p class="lead">שש מדינות,', '<p class="lead">שבע מדינות,')
    s = rep(s, '<small>שש המדינות במדריך · לחיצה לפתיחה</small>', '<small>שבע המדינות במדריך · לחיצה לפתיחה</small>')
    s = rep(s, '<b>קודם עונה, אחר כך יעד</b>בדקו מתי טסים: בחורף צפון וייטנאם קר, במרץ לאוס חמה ומעושנת.',
            '<b>קודם עונה, אחר כך יעד</b>בדקו מתי טסים: בחורף צפון וייטנאם קר, במרץ לאוס חמה ומעושנת, ובהודו החורף לדרום ולמישורים והקיץ להרים.')
    # 3. route order on the country map (js_10 R): winter route both ways
    TP = {}
    for t in D['transport']:
        TP[t['pair']] = t['options']
    def legtxt(a, b):
        o = TP.get(a + '|' + b) or TP.get(b + '|' + a)
        if o:
            x = next((y for y in o if y.get('best')), o[0]); return f"{x['m']}, {x['t']}"
        for l in D['route']['legs']:
            if {l[0], l[1]} == {a, b}: return l[3].split(' · ')[0]
        return 'טיסה פנימית או נסיעה ארוכה'
    fw = [legtxt(WINTER[k], WINTER[k + 1]) for k in range(len(WINTER) - 1)]
    bw = [legtxt(WINTER[k + 1], WINTER[k]) for k in reversed(range(len(WINTER) - 1))]
    R = '"הודו":{s:[{p:%s,t:%s},{p:%s,t:%s}],o:[["מהצפון לדרום","נוחתים בדלהי, עולים לרישיקש, ממשיכים לראג׳סטאן ולוורנאסי, ומסיימים בחופים בדרום."],["מהדרום לצפון","מתחילים בחוף ובסוף עולים צפונה. בדצמבר–ינואר בצפון קר ויש ערפיח, אז עדיף להשאיר אותו לפברואר–מרץ."]],\n  n:"זה מסלול החורף (אוקטובר עד מרץ). יעדי ההימלאיה (דרמקוט, ביר, קסול ומנאלי) מתאימים לקיץ, והם מופיעים בנפרד למטה. בין המישורים לדרום טסים: הטיסות הפנימיות זולות וחוסכות יום־יומיים."},\n' % (
        j(WINTER), j(fw), j(WINTER[::-1]), j(bw))
    i = s.index('\n};\nconst C3=[[242,177,52]')
    s = cat(s[:i], '\n ' + R.rstrip(',\n'), s[i:])
    # 4. months per destination, FAQ, visa days
    W = ',\n  \'הודו\': [' + ','.join(
        '[%s,%s,%s%s]' % (j(n), j(DEST[n]['type'] if DEST[n]['type'] in ('city', 'beach', 'mountain') else 'city'), j(months(n)),
                         (',' + j(DEST[n]['monthNote'])) if DEST[n].get('monthNote') else '') for n in ALL) + ']'
    i = s.index("\n};\nconst LV = ['', 'פחות מומלץ', 'טוב', 'מצוין'];")
    s = cat(s[:i], W, s[i:])
    F = ',\n  \'הודו\': ' + j(D['faq'])
    i = s.index("\n};\nconst VISA_DAYS = {")
    s = cat(s[:i], F, s[i:])
    s = rep(s, "'סרי לנקה': 30, 'קמבודיה': 30 };", "'סרי לנקה': 30, 'קמבודיה': 30, 'הודו': 30 };")
    # 5. journal map pins + country tables
    M = open(S + '/geo2/outM.json', encoding='utf-8').read()
    a = s.index('const M = {"W":760'); b = s.index('\n', a)
    s = s[:a] + 'const M = ' + M + ';' + s[b:]
    s = rep(s, 'srilanka: "סרי לנקה", cambodia: "קמבודיה" };\n// photo-book', 'srilanka: "סרי לנקה", cambodia: "קמבודיה", india: "הודו" };\n// photo-book')
    s = rep(s, 'cambodia: ["#ffe2a6", "#8a3a8f"], free:', 'cambodia: ["#ffe2a6", "#8a3a8f"], india: ["#ffd6c2", "#b0331b"], free:')
    s = rep(s, 'srilanka: "SRI LANKA", cambodia: "CAMBODIA" };', 'srilanka: "SRI LANKA", cambodia: "CAMBODIA", india: "INDIA" };')
    en = ', '.join('%s: %s' % (j(n), j(X[n]['en'].upper())) for n in ALL)
    s = rep(s, '"קמפוט / קו רונג": "KAMPOT" };', '"קמפוט / קו רונג": "KAMPOT", ' + en + ' };')
    # icon: a lotus over water
    i = s.index('\n  srilanka: `<path d="M50 90C20 70 18 36 50 10c32 26 30 60 0 80z"/>')
    s = s[:i] + '\n  india: `<path d="M50 20c8 12 8 28 0 40-8-12-8-28 0-40z"/><path d="M50 60c-6-14-18-22-32-22 4 14 16 22 32 22z"/><path d="M50 60c6-14 18-22 32-22-4 14-16 22-32 22z"/><path d="M18 70h64" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M26 80h48" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,' + s[i:]
    s = rep(s, 'srilanka: ["#fdf0cf", "#6e4a08", "#e3b94e"],\n  other:', 'srilanka: ["#fdf0cf", "#6e4a08", "#e3b94e"], india: ["#ffe6d6", "#8f2a12", "#e8956b"],\n  other:')
    s = rep(s, 'const CNAME = { thailand: "תאילנד", vietnam: "וייטנאם", laos: "לאוס", cambodia: "קמבודיה", philippines: "הפיליפינים", srilanka: "סרי לנקה" };',
            'const CNAME = { thailand: "תאילנד", vietnam: "וייטנאם", laos: "לאוס", cambodia: "קמבודיה", philippines: "הפיליפינים", srilanka: "סרי לנקה", india: "הודו" };')
    # 6. "how many nights" questions per destination
    Qs = []
    for n in ALL:
        x = X[n]
        q = ', '.join('[%s, A(%s)]' % (j(qq), ', '.join(j(a) for a in ans)) for qq, ans in x['q'])
        Qs.append('  %s: { r: %s,%s q: [%s] }' % (j(n), j(x['r']), (' base: %d,' % x['base']) if x.get('base') else '', q))
    m = re.search(r'\n  "קמפוט / קו רונג": \{ r: \[[^\n]*\},\n\};\nconst KEY = "gdQz";', s)
    if not m: raise SystemExit('ANCHOR Q kampot')
    k = m.end() - len('\n};\nconst KEY = "gdQz";')
    s = s[:k] + '\n' + ',\n'.join(Qs) + ',' + s[k:]
    # 7. transport (__TP)
    a = s.index('window.__TP='); b = s.index('\n', a)
    line = s[a:b]; o = line.index('{'); e = line.rindex('}')
    TPD = json.loads(line[o:e + 1]); TPD[CN] = {t['pair']: t['options'] for t in D['transport']}
    s = s[:a] + line[:o] + j(TPD) + line[e + 1:] + s[b:]
    # 8. place names from booking text, time zone, country of a place
    pl = ', '.join('[/%s/i, %s]' % ('|'.join(re.escape(al).replace('\\ ', '\\s?') for al in X[n]['alias']), j(n)) for n in ALL)
    s = rep(s, '[/phu\\s?quoc/i, "פו קווק"]];', '[/phu\\s?quoc/i, "פו קווק"],\n  ' + pl + '];')
    alln = rx_alt(ALL + ['הודו', 'גואה', 'מנאלי', 'קסול', 'דרמסלה', 'לה', 'ג׳איפור', 'אגרה', 'מומבאי', 'קוצ׳ין', 'בנגלור'])
    s = rep(s, '/קנדי|אלה|מיריסה|קולומבו|סרי לנקה/.test(d) ? "+05:30"', '/קנדי|אלה|מיריסה|קולומבו|סרי לנקה|' + alln + '/.test(d) ? "+05:30"')
    s = rep(s, '|דה נאנג|דלאט|וייטנאם/, "וייטנאם"]];\nconst ctryOf', '|דה נאנג|דלאט|וייטנאם/, "וייטנאם"], [/' + alln + '/, "הודו"]];\nconst ctryOf')
    s = rep(s, '"סרי לנקה", "קמבודיה"].map(c => `<option>${c}</option>`)', '"סרי לנקה", "קמבודיה", "הודו"].map(c => `<option>${c}</option>`)')
    s = rep(s, 'const SITE_C = ["תאילנד", "לאוס", "וייטנאם", "הפיליפינים", "סרי לנקה", "קמבודיה"];', 'const SITE_C = ["תאילנד", "לאוס", "וייטנאם", "הפיליפינים", "סרי לנקה", "קמבודיה", "הודו"];')
    s = rep(s, 'const CC = { th: "תאילנד", la: "לאוס", vn: "וייטנאם", ph: "הפיליפינים", lk: "סרי לנקה", kh: "קמבודיה" };', 'const CC = { th: "תאילנד", la: "לאוס", vn: "וייטנאם", ph: "הפיליפינים", lk: "סרי לנקה", kh: "קמבודיה", in: "הודו" };')
    s = rep(s, '"סרי לנקה": "srilanka", "קמבודיה": "cambodia" };\nconst plKey', '"סרי לנקה": "srilanka", "קמבודיה": "cambodia", "הודו": "india" };\nconst plKey')
    # 9. route planner legs
    legs = ',\n    '.join('[%s, %s, %s, %s]' % (j(l[0]), j(l[1]), j(l[2]), j(l[3])) for l in D['route']['legs'])
    a = s.index('const ROUTES = {'); b = s.index('\n};', a)
    s = cat(s[:b], '\n  "הודו": { entry: %s, legs: [\n    %s] }' % (j(D['route']['entry']), legs), s[b:])
    s = rep(s, '[/קולומבו|קנדי|אלה|מיריסה|גאל|סרי לנקה/, "סרי לנקה"], [/אל נידו|קורון|בורקאי', '[/קולומבו|קנדי|אלה|מיריסה|גאל|סרי לנקה/, "סרי לנקה"], [/' + alln + '/, "הודו"], [/אל נידו|קורון|בורקאי', 1, 'CTRY_RE')
    s = rep(s, 'const COUNTRIES = ["תאילנד", "וייטנאם", "לאוס", "קמבודיה", "סרי לנקה", "הפיליפינים"];', 'const COUNTRIES = ["תאילנד", "וייטנאם", "לאוס", "קמבודיה", "סרי לנקה", "הפיליפינים", "הודו"];')
    # 10. coordinates, visa, prices, phrases, hospitals, emergency
    pc = ', '.join('%s: [%.2f, %.2f, 5.5]' % (j(n), DEST[n]['lat'], DEST[n]['lng']) for n in ALL)
    a = s.index('const PLACES = {'); b = s.index('};', a)
    s = cat(s[:b].rstrip(), '\n  ' + pc + ' ', s[b:])
    v = D['visa']
    vis = '    "הודו": { days: %s, rule: %s%s },\n' % (j(v['days']), j(v['rule']), (', ext: ' + j(v['ext'])) if v.get('ext') else '')
    s = rep(s, '    _note: "נבדק בדצמבר 2026.', vis + '    _note: "נבדק בדצמבר 2026.')
    pr = '    "הודו": { items: %s%s },\n' % (j(D['prices']['items']), (', note: ' + j(D['prices']['note'])) if D['prices'].get('note') else '')
    s = rep(s, '    "הפיליפינים": { items: [["ארוחה במסעדה מקומית (קרינדריה)"', pr + '    "הפיליפינים": { items: [["ארוחה במסעדה מקומית (קרינדריה)"')
    ph = D['phrases']
    a = s.index('const PHRASES = ['); b = s.index('];\n', a)
    s = cat(s[:b], '\n  ["הודו", %s, %s]' % (j(ph['lang']), j(ph['list'])), s[b:])
    a = s.index('const HOSP = ['); b = s.index('];\n', a)
    s = cat(s[:b], '\n  ' + ', '.join('["הודו", %s, %s, %s]' % (j(h[0]), j(h[1]), j(h[2])) for h in D['hospitals']), s[b:])
    em = D['emergency']
    a = s.index('const SOS = ['); b = s.index('];\n', a)
    sos = ',\n  ["הודו", %s, "https://new.embassies.gov.il/india/he", "שגרירות ישראל בניו דלהי"]' % j(em)
    s = cat(s[:b], sos, s[b:])
    open(out, 'w', encoding='utf-8').write(s)
    print('bundle india ok', len(s) - len(open(src, encoding='utf-8').read()), 'bytes added; data', os.path.basename(DF), 'missing', missing)


# ------------------------------------------------------------------ overlay module: destinations of the India tab
AVOID = [
 ("״משרד תיירות ממשלתי״ ליד תחנת ניו דלהי", "נוכלים שולחים אליו ומוכרים חבילות יקרות. כרטיסי רכבת קונים רק ב־IRCTC או בקופה של התחנה."),
 ("ריקשה בלי מחיר סגור מראש", "לסגור מחיר לפני שעולים, או להזמין ב־Uber, Ola או Rapido."),
 ("״באנג לאסי״ ומסיבות עם סמים", "החוק בהודו מחמיר, והבריאות והביטוח לא שווים את זה."),
 ("מים מהברז וקרח לא ידוע", "רק מים בבקבוק סגור. הבטן הרגישה היא הבעיה הנפוצה ביותר."),
]
def overlay():
    def nights(n):
        r = X[n]['r']; return f"{r[0]} עד {r[1]} לילות"
    def block(n, i):
        d = DEST[n]
        mn = d.get('monthNote', '')
        return ('<div class="gd-dest in-x" style="order:%d"><div class="gd-dest-head"><h3>%s</h3><span class="gd-nights">%s</span></div>'
                '<p class="gd-p">%s</p><div class="gd-fact"><b>איפה כדאי לישון</b><span>%s</span></div>'
                '<div class="gd-fact"><b>ישראלים</b><span>%s</span></div>%s'
                '<div class="gd-empty in-empty">הלינות כאן בבדיקה, ויעלו אחרי אישור.</div></div>') % (
            100 + i, n, nights(n), d['what'], d['centerArea'], d['israeli'],
            ('<div class="gd-fact"><b>עונה</b><span>%s</span></div>' % mn) if mn else '')
    html = ''.join(block(n, i) for i, n in enumerate(WINTER))
    html += '<div class="gd-dest in-x in-sum" style="order:%d"><div class="gd-dest-head"><h3 class="in-sumh">יעדי הקיץ בהימלאיה</h3></div><p class="gd-p">מאפריל עד אוקטובר, כשבמישורים חם מדי. בחורף רובם קפואים, ובחלק מהמקומות הגסטהאוסים סגורים.</p></div>' % (100 + len(WINTER))
    html += ''.join(block(n, i + len(WINTER) + 1) for i, n in enumerate(SUMMER))
    avoid = '<details class="gd-det in-x"><summary>ממה היינו מתרחקים</summary><ul class="gd-facts-l">%s</ul></details>' % ''.join('<li><b>%s.</b> %s</li>' % a for a in AVOID)
    js = """// India chapter overlay (she approved the destination list 2026-12-15). Generated by india_build/india.py; do not edit by hand.
const HTML = %s, AVOID = %s;
if (!document.getElementById('in-css')) { const s = document.createElement('style'); s.id = 'in-css'; s.textContent = '.in-on>.gd-empty:not(.in-empty){display:none}.ins-has>.in-empty{display:none}.in-sum{background:#fff3e6;border-radius:16px;padding:12px 14px}.in-sumh{color:#8f2a12}'; document.head.appendChild(s); }
const isIn = () => document.querySelector('.gd-tab.is-on')?.textContent.split('·')[0].trim() === 'הודו';
window.__inApply = () => {
  const band = document.querySelector('.gd-tabs')?.parentElement; if (!band) return;
  if (!isIn()) { document.querySelectorAll('.in-x').forEach(e => e.remove()); band.classList.remove('in-on'); return; }
  band.classList.add('in-on');
  if (band.querySelector(':scope>.in-x')) return;
  const t = document.createElement('template'); t.innerHTML = AVOID + HTML;
  const lastDet = [...band.children].filter(c => c.matches('details.gd-det')).pop();
  const ref = lastDet ? lastDet.nextSibling : null;
  [...t.content.children].forEach(n => band.insertBefore(n, ref));
};
if (!window.__inObs) { window.__inObs = new MutationObserver(() => { window.__inObs.disconnect(); try { window.__inApply(); } finally { window.__inObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } }); window.__inObs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
window.__inApply();
return 'india ok';
""" % (j(html), j(avoid))
    open(T + '/india.src.js', 'w', encoding='utf-8').write(js)

# ------------------------------------------------------------------ sources (main.js, plan, cmp, build, data)
def pristine(p):
    if not os.path.exists(p + '.preindia'): shutil.copy(p, p + '.preindia')
    return open(p + '.preindia', encoding='utf-8').read()

def srcs():
    # main.js: tab, visa box, route map
    p = T + '/out/main.js'; s = pristine(p)
    v = D['visa']
    rows = [{"label": "ויזה", "value": v['rule']}]
    if v.get('ext'): rows.append({"label": "הארכה", "value": v['ext']})
    srcl = [{"text": "האתר הרשמי של הוויזה ההודית", "href": "https://indianvisaonline.gov.in/evisa/tvoa.html"}]
    srcl += [{"text": x.get('t', 'מקור'), "href": x['u']} for x in D.get('visaSrc', []) if x.get('u')]
    before = '    india: { rows: %s, note: %s, src: %s },\n' % (ja(rows), ja(D.get('visaNote', "להגיש רק באתר הרשמי. אתרים אחרים גובים עמלה, ולפעמים הם הונאה.")), ja(srcl))
    i = s.index('\n  };\n  var SKIP = {')
    s = cat(s[:i], '\n' + before.rstrip(',\n'), s[i:])
    s = rep(s, 'srilanka: c_srilanka_default, cambodia: c_cambodia_default };', 'srilanka: c_srilanka_default, cambodia: c_cambodia_default, india: c_srilanka_default };')
    fact = [{"label": "עלות ליום לאדם", "value": D['card']['cost'].split(' · ')[0]},
            {"label": "עונה", "value": D['card']['season']},
            {"label": "לינה", "value": "בבדיקה. נוסיף לינות אחרי שנבדוק אותן לפי הקריטריונים."}]
    ent = '    { key: "india", name: %s, line: %s, facts: %s }\n  ];\n  var rules = [' % (ja(CN), ja(D['card']['tag']), ja(fact))
    s = rep(s, '\n    ] }\n  ];\n  var rules = [', '\n    ] },\n' + ent)
    mi = open(S + '/geo2/mapsIndia.json', encoding='utf-8').read()
    a = s.index('  var MAPS = {'); b = s.index('\n', a)
    line = s[a:b]; e = line.rindex('}')
    s = s[:a] + line[:e] + ', "india": ' + mi + line[e:] + s[b:]
    s = rep(s, '"\\u05D4\\u05DC\\u05D9\\u05E0\\u05D5\\u05EA \\u05D1\\u05EA\\u05D0\\u05D9\\u05DC\\u05E0\\u05D3 \\u05D1\\u05D4\\u05DB\\u05E0\\u05D4."',
            'sel === "india" ? %s : "\\u05D4\\u05DC\\u05D9\\u05E0\\u05D5\\u05EA \\u05D1\\u05EA\\u05D0\\u05D9\\u05DC\\u05E0\\u05D3 \\u05D1\\u05D4\\u05DB\\u05E0\\u05D4."' % ja("הלינות בהודו בבדיקה ויעלו אחרי אישור. בינתיים, היעדים והמידע כבר כאן."))
    open(p, 'w', encoding='utf-8').write(s)
    # plan.src.js (route builder): India last, so saved route links keep working
    p = T + '/plan.src.js'; s = pristine(p)
    stops = ', '.join('[%s, %d]' % (j(n), X[n]['pr']) for n in ALL)
    s = rep(s, '["פנום פן", 3], ["קמפוט / קו רונג", 2]] },\n  };', '["פנום פן", 3], ["קמפוט / קו רונג", 2]] },\n    "הודו": { start: f => f === "דלהי" ? "נוחתים בדלהי." : "נוחתים בדלהי (או טסים ישר לגואה), וממשיכים ל" + f + ".", stops: [%s] },\n  };' % stops)
    Lg = {}
    for l in D['route']['legs']:
        Lg[l[0] + '>' + l[1]] = [l[3].split(' · ')[0], 1 if l[2] >= 6 else 0.5]
    for k in range(len(WINTER) - 1):
        a_, b_ = WINTER[k], WINTER[k + 1]
        if a_ + '>' + b_ not in Lg and b_ + '>' + a_ not in Lg:
            o = None
            for t in D['transport']:
                if set(t['pair'].split('|')) == {a_, b_}: o = t['options']
            if o:
                x = next((y for y in o if y.get('best')), o[0]); hrs = re.findall(r'\d+(?:\.\d+)?', x['t'])
                Lg[a_ + '>' + b_] = [x['m'] + ', ' + x['t'], 1 if hrs and float(hrs[-1]) >= 6 else 0.5]
    lg = ''.join('    %s: %s,\n' % (j(k), j(v)) for k, v in Lg.items())
    s = rep(s, '  };\n  const leg = (a, b) =>', lg + '  };\n  const leg = (a, b) =>')
    SZ = {'3': 'G', '2': 'O', '1': 'B'}
    MI = []
    for n in ALL:
        d, x = DEST[n], X[n]
        sz = ''.join(SZ[c] for c in months(n))
        bad = ','.join(str(k + 1) for k, c in enumerate(months(n)) if c == '1')
        notes = [[bad, d['monthNote']]] if bad and d.get('monthNote') else []
        MI.append('    %s: { cap: %s, t: %s, why: %s, cut: %s, sz: %s, n: %s }' % (j(n), j(n), j(x['t']), j(d['what']), j(x['cut']), j(sz), j(notes)))
    i = s.index('\n  };\n  const STY = [')
    s = cat(s[:i], '\n' + ',\n'.join(MI), s[i:])
    s = rep(s, '"קמפוט / קו רונג": [4, 7],\n  };', '"קמפוט / קו רונג": [4, 7],\n    ' + ', '.join('%s: %s' % (j(n), j(X[n]['r'])) for n in ALL) + ',\n  };')
    s = rep(s, '"סיאם ריפ": "Siem Reap", "פנום פן": "Phnom Penh", "קמפוט / קו רונג": "Kampot" };', '"סיאם ריפ": "Siem Reap", "פנום פן": "Phnom Penh", "קמפוט / קו רונג": "Kampot",\n    ' + ', '.join('%s: %s' % (j(n), j(X[n]['bk'])) for n in ALL) + ' };')
    open(p, 'w', encoding='utf-8').write(s)
    # cmp.src.js: English city for the price-comparison links
    p = T + '/cmp.src.js'; s = pristine(p)
    s = rep(s, '"פו קווק": "Phu Quoc" };', '"פו קווק": "Phu Quoc", ' + ', '.join('%s: %s' % (j(n), j(X[n]['en'] + ', India')) for n in ALL) + ' };')
    open(p, 'w', encoding='utf-8').write(s)
    # build.js + data/india.json ("useful stuff" card)
    p = T + '/build.js'; s = pristine(p)
    s = rep(s, 'srilanka: "סרי לנקה", cambodia: "קמבודיה" };\nconst DESTS', 'srilanka: "סרי לנקה", cambodia: "קמבודיה", india: "הודו" };\nconst DESTS')
    s = rep(s, '"פו קווק"];', '"פו קווק",' + ','.join(j(n) for n in ALL) + '];')
    s = rep(s, ' + mod("recform.js", fs.readFileSync(__dirname + "/recform.src.js", "utf8"));', ' + mod("recform.js", fs.readFileSync(__dirname + "/recform.src.js", "utf8")) + mod("india.js", fs.readFileSync(__dirname + "/india.src.js", "utf8"));')
    overlay()
    open(p, 'w', encoding='utf-8').write(s)
    if U:
        json.dump(U, open(T + '/data/india.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('sources india ok; data', os.path.basename(DF), 'useful', bool(U), 'missing', missing)

if __name__ == '__main__':
    if missing: print('WARNING missing dests:', missing)
    if sys.argv[1] == 'bundle': bundle(sys.argv[2], sys.argv[3])
    else: srcs()
