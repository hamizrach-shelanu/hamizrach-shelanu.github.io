# uf138 (22.12.2026, Talia: Vietnam route map labels mirrored again on iPhone).
# The route-map <text> labels inherit letter-spacing -0.14px from the page (V2 layer); WebKit reverses RTL SVG text
# that has non-zero letter-spacing (bug 275313, same as fix122). Zero it for every SVG label on the site.
# Inline in index.html (v2.css is cache-busted by a fixed hash).
import sys
d=sys.argv[1]; p=d+'/index.html'; s=open(p,encoding='utf8').read()
R='<style id="svgls">svg text,svg tspan{letter-spacing:0!important;word-spacing:0!important}</style>'
if R not in s:
    a='<!--/v2-->'; assert s.count(a)==1; s=s.replace(a,a+R)
open(p,'w',encoding='utf8').write(s); print('fix131 ok')
