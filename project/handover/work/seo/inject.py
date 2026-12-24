import sys
p=sys.argv[1];s=open(p).read()
B='https://hamizrach-shelanu.github.io'
m=('<link rel="canonical" href="'+B+'/"><meta property="og:type" content="website"><meta property="og:locale" content="he_IL"><meta property="og:site_name" content="המזרח שלנו">'
 '<meta property="og:title" content="המזרח שלנו · מדריך טיול חינמי למזרח"><meta property="og:description" content="לינות שנבדקו, איפה כדאי לישון בכל יעד, מסלולים, ויזות, תקציב והמלצות מטיילים לשמונה מדינות במזרח.">'
 '<meta property="og:url" content="'+B+'/"><meta property="og:image" content="'+B+'/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
 '<script defer src="deeplink.js"></script>')
if 'og:image' not in s:
    assert s.count('</head>')==1; s=s.replace('</head>',m+'</head>')
open(p,'w').write(s)
