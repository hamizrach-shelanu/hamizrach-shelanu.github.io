import json,html,os,shutil,re,urllib.parse
B='https://hamizrach-shelanu.github.io'
SL={'בנגקוק':'bangkok','קו פנגן':'koh-phangan','קו טאו':'koh-tao','צ׳יאנג מאי':'chiang-mai','פאי':'pai','לואנג פרבאנג':'luang-prabang','ואנג ויינג':'vang-vieng','נונג קיאו':'nong-khiaw','ויינטיאן':'vientiane','לואנג נאמתה':'luang-namtha','הלופ של טאקק':'thakhek-loop','הלופ של פקסה / רמת בולאבן':'pakse-loop-bolaven','דון דט / 4000 האיים':'don-det-4000-islands',
'האנוי':'hanoi','נין בין':'ninh-binh','מאי צ׳או':'mai-chau','סאפה':'sapa','הא ג׳יאנג':'ha-giang','הואה':'hue','הוי אן':'hoi-an','הו צ׳י מין':'ho-chi-minh','קאן תו':'can-tho','פו קווק':'phu-quoc','דאלאת':'dalat','שירגאו':'siargao','אל נידו':'el-nido','קורון':'coron','בורקאי':'boracay','קנדי':'kandy','אלה':'ella','מיריסה / גאל':'mirissa-galle','קולומבו':'colombo','סיאם ריפ':'siem-reap','פנום פן':'phnom-penh','קמפוט / קו רונג':'kampot-koh-rong',
'דלהי':'delhi','רישיקש':'rishikesh','פושקר':'pushkar','אודייפור':'udaipur','ורנאסי':'varanasi','צפון גואה – ארמבול':'north-goa-arambol','דרום גואה – פלולם':'south-goa-palolem','גוקרנה':'gokarna','המפי':'hampi','ורקלה':'varkala','מנאלי העתיקה':'old-manali','קסול ועמק פרווטי':'kasol-parvati','דרמקוט ומקלאוד גאנג׳':'dharamkot-mcleod-ganj','ביר':'bir',
'טוקיו':'tokyo','הקונה':'hakone','פוג׳י – קוואגוצ׳יקו':'fuji-kawaguchiko','טקאיאמה':'takayama','קיוטו':'kyoto','נארה':'nara','אוסקה':'osaka','סאפורו':'sapporo','אוקינאווה – נאהה':'okinawa-naha'}
CS={'תאילנד':'thailand','לאוס':'laos','וייטנאם':'vietnam','הפיליפינים':'philippines','סרי לנקה':'sri-lanka','קמבודיה':'cambodia','הודו':'india','יפן':'japan'}
D=[d for d in json.load(open('seo/data.json')) if d['lod'] or d['recs']]
assert all(d['name'] in SL for d in D),[d['name'] for d in D if d['name'] not in SL]
e=html.escape
OUT='seo/out';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT+'/d')
CSS='''@font-face{font-family:fh;src:url(/assets/ASWH2R37.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:fb;src:url(/assets/YGLGW472.woff2) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}body{margin:0;background:#fdfcfb;color:#3b2716;font:16px/1.6 fb,system-ui,sans-serif}
header.hero{background:url(/assets/25GFJUNG.webp) center/cover;padding:28px 18px 34px;text-align:center}
header.hero a.home{display:inline-block;color:#3a2a22;font:700 15px fh,sans-serif;text-decoration:none;background:#fff8eecc;border-radius:99px;padding:4px 14px}
h1{font:800 clamp(30px,7vw,48px)/1.15 fh,sans-serif;color:#3a2a22;margin:14px 0 6px;text-shadow:0 1px 0 #fff8}
.sub{display:inline-block;color:#3a2a22;font-weight:700;margin:4px 0 0;background:#fff8eee6;border-radius:99px;padding:2px 14px}
main{max-width:760px;margin:0 auto;padding:18px 16px 40px}
h2{font:800 24px fh,sans-serif;color:#bb4f1d;margin:30px 0 10px}
.cta{display:block;text-align:center;background:#bb4f1d;color:#fff;font:700 18px fh,sans-serif;text-decoration:none;border-radius:99px;padding:12px 18px;margin:18px 0}
.cta:hover{background:#a5431a}
.box{background:#fff8ee;border:2px dashed #e0b88c;border-radius:18px;padding:14px 16px;margin:12px 0}
.box h3{font:700 19px fh,sans-serif;margin:0 0 4px;color:#3a2a22}
.pill{display:inline-block;background:#bb4f1d;color:#fff;border-radius:99px;padding:2px 12px;font-weight:700;font-size:15px;margin:2px 0 6px}
.tag{display:inline-block;background:#f6e3cf;color:#a5431a;border-radius:99px;padding:1px 10px;font-size:14px;margin-bottom:4px}
.bad{background:#fdf1d8;border-radius:12px;padding:8px 12px;margin-top:8px;font-size:15px}
.m{color:#5f544b;font-size:15px}p{margin:6px 0}a{color:#a5431a}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.grid a{display:block;background:#fff8ee;border:2px dashed #e0b88c;border-radius:14px;padding:10px 12px;text-decoration:none;color:#3a2a22;font-weight:700}
.grid a small{display:block;color:#5f544b;font-weight:400}
footer{text-align:center;color:#5f544b;font-size:14px;padding:20px}'''
open(OUT+'/d/s.css','w').write(CSS)
def page(path,title,desc,canon,body):
    return f'''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">
<meta property="og:type" content="website"><meta property="og:locale" content="he_IL"><meta property="og:site_name" content="המזרח שלנו">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}">
<meta property="og:image" content="{B}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#bb4f1d"><link rel="icon" type="image/png" href="/icon-192.png"><link rel="stylesheet" href="/d/s.css"></head>
<body>{body}<footer>המזרח שלנו · מדריך טיול חינמי למטיילים ישראלים · <a href="/">לאתר המלא</a> · <a href="/d/">כל היעדים</a></footer></body></html>'''
def app(d): return B+'/#d='+urllib.parse.quote(d['country']+'~'+d['name'])
urls=[];bycountry={}
for d in D:
    s=SL[d['name']];c=d['country'];bycountry.setdefault(c,[]).append(d)
    lod=''.join(f'''<div class="box"><h3>{e(l['n'])}</h3>{f'<span class="pill">{e(l["p"])}</span>' if l['p'] else ''}
{f'<p><b>{e(l["fit"])}.</b> {e(l["fitd"])}</p>' if l['fit'] else ''}{f'<p class="m">{e(l["m"])}</p>' if l['m'] else ''}{f'<div class="bad"><b>מה לא מושלם:</b> {e(l["bad"])}</div>' if l['bad'] else ''}</div>''' for l in d['lod'])
    cats={}
    for r in d['recs']: cats.setdefault(r['cat'] or 'עוד',[]).append(r)
    recs=''
    for cat,rs in cats.items():
        recs+=f'<h2>{e(cat)}</h2>'+''.join(f'''<div class="box"><h3>{e(r['n'])}</h3>{f'<p class="m">{e(r["m"])}</p>' if r['m'] else ''}<p>{e(r['d'])}</p>
{f'<p><b>מחיר:</b> {e(r["p"])}</p>' if r['p'] else ''}{f'<p><b>איך מגיעים:</b> {e(r["dist"])}</p>' if r['dist'] else ''}{f'<div class="bad">{e(r["c"])}</div>' if r['c'] else ''}{f'<p><a href="{e(r["map"])}" target="_blank" rel="noopener">במפה</a></p>' if r['map'] else ''}</div>''' for r in rs)
    nl=len(d['lod']);nr=len(d['recs'])
    title=f"{d['name']} ({c}): איפה לישון ומה לעשות · המזרח שלנו"
    desc=f"מדריך ל{d['name']}: {nl} לינות שנבדקו עם מחירים, {nr} המלצות של מטיילים, איפה כדאי לישון וכמה לילות להישאר. {d['intro']}"[:300]
    body=f'''<header class="hero"><a class="home" href="/">המזרח שלנו</a><h1>{e(d['name'])}</h1><p class="sub">{e(c)}{(' · '+e(d['nights'])) if d['nights'] else ''}</p></header><main>
<p>{e(d['intro'])}</p><a class="cta" href="{app(d)}">לפתוח את {e(d['name'])} באתר המלא: מפה, מועדפים ותכנון</a>
{f'<h2>איפה כדאי לישון</h2><p>{e(d["sleep"])}</p>' if d['sleep'] else ''}{f'<h2>ישראלים, חב״ד וכשרות</h2><p>{e(d["isr"])}</p>' if d['isr'] else ''}
{f'<h2>לינות שבדקנו</h2>{lod}' if lod else ''}{recs}<a class="cta" href="{app(d)}">לתכנן את הטיול באתר המלא</a>
<p class="m">המחירים משוערים ומשתנים. כדאי לבדוק מחיר עדכני לפני שמזמינים. ב{e(c)} יש עוד יעדים: {' · '.join(f'<a href="/d/{SL[x["name"]]}/">{e(x["name"])}</a>' for x in D if x['country']==c and x is not d)}</p></main>'''
    os.makedirs(f'{OUT}/d/{s}');open(f'{OUT}/d/{s}/index.html','w').write(page(s,title,desc,f'{B}/d/{s}/',body));urls.append(f'{B}/d/{s}/')
hub=''.join(f'<h2>{e(c)}</h2><div class="grid">'+''.join(f'<a href="/d/{SL[d["name"]]}/">{e(d["name"])}<small>{len(d["lod"])} לינות · {len(d["recs"])} המלצות</small></a>' for d in ds)+'</div>' for c,ds in bycountry.items())
NL=sum(len(d['lod']) for d in D);NR=sum(len(d['recs']) for d in D)
body=f'''<header class="hero"><a class="home" href="/">המזרח שלנו</a><h1>כל היעדים במדריך</h1><p class="sub">{len(bycountry)} מדינות · {len(D)} יעדים · {NL} לינות · {NR} המלצות</p></header><main>
<p>מדריך טיול חינמי למזרח, שנכתב בשביל מטיילים ישראלים: לינות שנבדקו לפי ביקורות ומחיר, איפה כדאי לישון בכל יעד, והמלצות של מטיילים שהיו שם.</p><a class="cta" href="/">לאתר המלא: מסלול, מפה ועוזר אישי</a>{hub}</main>'''
open(f'{OUT}/d/index.html','w').write(page('','כל היעדים · המזרח שלנו: מדריך טיול למזרח',f'מדריך טיול חינמי ל־{len(D)} יעדים ב־{len(bycountry)} מדינות במזרח: תאילנד, לאוס, וייטנאם, הפיליפינים, סרי לנקה, קמבודיה, הודו ויפן. לינות שנבדקו והמלצות מטיילים.',f'{B}/d/',body))
import datetime;LM=datetime.date.today().isoformat()
urls=[B+'/',B+'/d/']+urls
open(f'{OUT}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{LM}</lastmod></url>\n' for u in urls)+'</urlset>\n')
open(f'{OUT}/robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: /m-\nSitemap: {B}/sitemap.xml\n')
json.dump({'n':len(D),'c':len(bycountry),'nl':NL,'nr':NR},open('seo/stats.json','w'))
print(len(D),'pages',NL,NR)
