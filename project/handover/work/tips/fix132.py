# uf139 (23.12.2026, Talia: "אופציה להפעיל התראה למלא ביומן כל יום סביב 21:30").
# A closed web page cannot fire a notification by itself (iOS has no scheduled local notifications for web pages),
# so the reminder is a daily recurring calendar event with an alarm, added once to the phone's own calendar.
# Floating local time (no TZ) = 21:30 by the phone's clock in whatever country they are.
import sys
d=sys.argv[1]; p=d+'/main.js'; s=open(p,encoding='utf8').read()
# 24.12.2026: קישור ישיר לקובץ ics נפתח באייפון כדף לבן (דיווח של טליה), ולכן פותחים דף ביניים yoman.html
ICS="https://hamizrach-shelanu.github.io/yoman.html"
GC=("https://calendar.google.com/calendar/render?action=TEMPLATE&text=%F0%9F%93%9D+%D7%9C%D7%9B%D7%AA%D7%95%D7%91+%D7%91%D7%99%D7%95%D7%9E%D7%9F+%D7%94%D7%98%D7%99%D7%95%D7%9C"
    "&dates=20261223T213000/20261223T214000&recur=RRULE:FREQ%3DDAILY&details=https://hamizrach-shelanu.github.io/")
J='''function JRem() {
    const R = import_react30, X = import_jsx_runtime27;
    const [open, setOpen] = R.useState(false);
    const a = (href, t, dl) => X.jsx("a", { className: "jr-b", href, target: "_blank", rel: "noopener", ...(dl ? { download: "yoman.ics" } : {}), children: t });
    return X.jsxs("section", { className: "gd-sec jr-rem", children: [
      X.jsx("button", { type: "button", className: "jr-t", onClick: () => setOpen(!open), "aria-expanded": open, children: (open ? "▴ " : "▾ ") + "\\u{1F514} הוספת תזכורת" }),
      open ? X.jsxs("div", { children: [
        X.jsx("p", { children: "כל ערב ב־21:30, לפי השעה בטלפון. מוסיפים פעם אחת ליומן של הטלפון." }),
        X.jsxs("div", { className: "jr-bs", children: [a("''' + ICS + '''", "\\u{1F4F1} אייפון: להוסיף ליומן", 0), a("''' + GC + '''", "\\u{1F4C5} יומן גוגל / אנדרואיד", 0)] }),
        X.jsx("p", { className: "jr-n", children: "לביטול: מוחקים את האירוע מהיומן." })
      ] }) : null
    ] });
  }
  '''
if 'function JRem()' not in s:
    a='function Journal() {'; assert s.count(a)==1; s=s.replace(a,J+a)
    h='"\\u05D9\\u05D5\\u05DE\\u05DF \\u05D4\\u05D8\\u05D9\\u05D5\\u05DC" }),'
    i=s.index(h); j=s.index('] }),',i)+len('] }),')
    s=s[:j]+'\n      (0, import_jsx_runtime27.jsx)(JRem, {}),'+s[j:]
    css='.jr-rem{padding:10px 14px}.jr-t{all:unset;cursor:pointer;font-weight:600;font-size:15px;display:block;width:100%}.jr-rem p{margin:10px 0 0;line-height:1.55}.jr-bs{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.jr-b{display:inline-block;padding:9px 14px;border-radius:999px;background:var(--ink,#1f2a2e);color:#fff!important;text-decoration:none;font-weight:600;font-size:15px}.jr-n{font-size:13.5px;opacity:.75}'
    ip=d+'/index.html'; t=open(ip,encoding='utf8').read()
    if 'id="jrrem"' not in t:
        b='<!--/v2-->'; assert t.count(b)==1; t=t.replace(b,b+'<style id="jrrem">'+css+'</style>'); open(ip,'w',encoding='utf8').write(t)
open(p,'w',encoding='utf8').write(s); print('fix132 ok')
