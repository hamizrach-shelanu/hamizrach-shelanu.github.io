# 23.12.2026 (Talia: "אני רוצה שהצ׳אט באתר יהיה מפותח יותר וידע לענות על שאלות בכל מיני תבניות" / "תשפר את הצ׳אט בחינם").
# The local assistant (no paid AI): spelling (צ' → צ׳, typos and English place names), synonyms, follow-ups that
# carry the last place ("ומה עם מזג האוויר שם?"), small talk, "פאי או צ׳יאנג מאי", "לאן בפברואר", country-wide
# questions, prices / scams / tips per destination, and fixes: "ים" inside "עושים", "דברים" read as the beach category.
# Runs after aifix.py (ai.src.js and aroute.src.js are rebuilt from backups earlier in BUILD.sh).
p = 'ai.src.js'; s = open(p, encoding='utf-8').read()
if 'aichat 23.12' in s:
    print('aichat already'); raise SystemExit
def R(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)

# categories: whole-word "ים" and "בר", no "לעשות"/"טיול" (a general "what to do" is ranked across all categories)
R('["חוף", /חוף|ים|שקיע|', '["חוף", /חוף|(^|[^א-ת])ים($|[^א-ת])|שקיע|')
R('["אטרקציה", /לעשות|אטרקצי|בר |ברים|מסיבה|לילה|טיול/]', '["אטרקציה", /אטרקצי|(^|[^א-ת])ברים?($|[^א-ת])|מסיב|בלילה|חיי לילה|סיור|תצפית|מקדש/]')
# "what is worth doing" ranks by reviews (not near the lodging, unless they asked for near)
R('const WANT = q => ({ rec: /מומלצ|מומלץ|הכי טוב|ביקורות|דירוג|הכי שווה/.test(q),',
  'const WANT = q => ({ rec: /מומלצ|מומלץ|הכי טוב|ביקורות|דירוג|הכי שווה/.test(q) || (/שווה|מה עושים|מה לעשות|מה יש לעשות|דברים לעשות|אטרקציות|מה לראות|מה יש ב/.test(q) && !/ליד|קרוב|במרחק|הליכה/.test(q)),')
# five places when no category was asked
R('L.slice(0, 3).map(({ r, l })', 'L.slice(0, cat ? 3 : 5).map(({ r, l })')
R('(L.slice(0, 3).every(x => x.s < 0)', '(L.slice(0, cat ? 3 : 5).every(x => x.s < 0)')
# "what to do / see" without a category: places, not cafés and restaurants (unless they asked about food)
R('  let L = (RECS()[dest] || []).filter(r => !cat || r.cat === cat)',
  '  let L = (RECS()[dest] || []).filter(r => !cat || r.cat === cat).filter(r => cat || !/עושים|לעשות|לראות|אטרקצי|שווה|לבקר/.test(q) || /אוכל|לאכול|קפה|מסעד/.test(q) || !/מסעדה|בית קפה/.test(r.cat))')
# a country name is a new question, not a follow-up on the last place
R('const isFollow = q => { const w = WANT(q); return (w.rec || w.cheap) && q.trim().length < 40 && !destHits(q).length &&', 'const isFollow = q => { const w = WANT(q); return (w.rec || w.cheap) && q.trim().length < 40 && !destHits(q).length && !ctryIn(q) &&')
# visa / tips text: keep a space between the site's blocks (it read "ויזהנדרשת ויזה")
R(r'.replace(/<\/(div|p|span)>/g, "$& ")', r'.replace(/<\/(div|p|span|b|strong|dt|dd|li|h\d)>|<br\s*\/?>/g, "$& ")')
# visa: "אשרה"
R('if (/ויז|דרכון|כניסה ל|אשר(ת)? כניסה|e-?visa|eta/i.test(q)) {', 'if (/ויז|דרכון|כניסה ל|אשר(ה|ת)|e-?visa|(^|[^a-z])eta([^a-z]|$)/i.test(q)) {')
# diet: Chabad
R('if (/טבעונ|צמחונ|vegan|vegetarian|ללא גלוטן|כשר/i.test(q)) {', 'if (/טבעונ|צמחונ|vegan|vegetarian|ללא גלוטן|כשר|חב״ד|חבד/i.test(q)) {')
R('const re = /כשר/.test(q) ?', 'const re = /כשר|חב״ד|חבד/.test(q) ?')
R('במפורש ${/כשר/.test(q) ? "כשר"', 'במפורש ${/חב״ד|חבד/.test(q) ? "בית חב״ד" : /כשר/.test(q) ? "כשר"')
# a category with nothing in it: show the best of the place instead of a dead end
R('  if (!r.places.length) return `לא מצאתי באתר ${cat ? CATN[cat] : "המלצות"} ב${dest}.`;',
  '  if (!r.places.length) { const t = cat ? rank(dest, null, "הכי מומלץ") : ""; return `לא מצאתי באתר ${cat ? CATN[cat] : "המלצות"} ב${dest}.` + (t ? "\\n\\n" + t : ""); }')
# whole-guide search: drop generic verbs, match word stems
R('const SFSTOP = new Set("של על עם את זה זו מה איפה איך יש אני אנחנו לנו לי מקום מקומות הכי טוב טובה כדאי אפשר רוצה רוצים מחפש מחפשת בבקשה תמליץ תמליצי המלצה המלצות באתר לא כן גם או".split(" "));',
  'const SFSTOP = new Set("של על עם את זה זו מה איפה איך יש אני אנחנו לנו לי מקום מקומות הכי טוב טובה כדאי אפשר רוצה רוצים מחפש מחפשת בבקשה תמליץ תמליצי המלצה המלצות באתר לא כן גם או לעשות לאכול לראות ללכת לטוס לנסוע לעשות שווה יודע יודעת יכול יכולה צריך צריכים משהו דברים עושים עושה הולכים נוסעים טסים אוכלים רואים מומלץ מומלצת טובים יותר איזה איזו אילו עשות אכול ראות לכת נסוע בקר".split(" "));')
R('.filter(x => x.length >= 3 && !SFSTOP.has(x)); if (!w.length) return "";',
  '.filter(x => x.length >= 3 && !SFSTOP.has(x)).map(x => x.length >= 5 ? x.replace(/(ות|ים|ה)$/, "") : x); if (!w.length) return "";')
# the fallback text
R('return "לא הבנתי באיזה יעד מדובר. אני יודע לענות על: ויזה לכל מדינה, מזג אוויר ועונה לפי חודש, כמה ימים צריך, איך מגיעים בין יעדים, לינות לפי תקציב, ומקומות ליד הלינה. למשל: מזג האוויר בסאפה בינואר.";',
  'return "לא בטוח שהבנתי. " + HELP;')

JS = r'''// aichat 23.12.2026: spelling, synonyms, typos, follow-ups, small talk and more question shapes, all from the site's data
const HELP = "אני עונה מתוך המידע שבאתר. אפשר לשאול למשל:\n• מה עושים בצ׳יאנג מאי / איפה אוכלים בפאי\n• לינה זולה בדאלאת עד 100 ₪\n• מזג האוויר בסאפה בינואר / לאן כדאי לטוס בפברואר\n• כמה ימים בהוי אן / פאי או צ׳יאנג מאי?\n• איך מגיעים מבנגקוק לקו טאו\n• ויזה לווייטנאם, סים בפיליפינים, כספומט בלאוס\n• כמה עולה קטנוע בפאי, ממה להיזהר בהאנוי\n• 🗺️ תבנה לי מסלול לתאילנד לשבועיים\nאפשר גם לשאול המשך, כמו ״ומה עם לינה שם?״";
const GER = q => String(q || "").replace(/([גזצתחש])['’`]/g, "$1׳").replace(/([א-ת])["“”]([א-ת])/g, "$1״$2");
const ENN = { "bangkok": "בנגקוק", "chiang mai": "צ׳יאנג מאי", "pai": "פאי", "koh tao": "קו טאו", "ko tao": "קו טאו", "koh phangan": "קו פנגן", "ko phangan": "קו פנגן", "hanoi": "האנוי", "ninh binh": "נין בין", "sapa": "סאפה", "ha giang": "הא ג׳יאנג", "hue": "הואה", "hoi an": "הוי אן", "da nang": "הוי אן", "ho chi minh": "הו צ׳י מין", "saigon": "הו צ׳י מין", "phu quoc": "פו קווק", "luang prabang": "לואנג פרבאנג", "vang vieng": "ואנג ויינג", "vientiane": "ויינטיאן", "el nido": "אל נידו", "coron": "קורון", "boracay": "בורקאי", "kandy": "קנדי", "ella": "אלה", "mirissa": "מיריסה", "siem reap": "סיאם ריפ", "phnom penh": "פנום פן", "kampot": "קמפוט", "tokyo": "טוקיו", "kyoto": "קיוטו", "osaka": "אוסקה", "rishikesh": "רישיקש" };
const HEN = { "סייגון": "הו צ׳י מין", "הוצימין": "הו צ׳י מין", "קופנגן": "קו פנגן", "קוטאו": "קו טאו", "דה נאנג": "הוי אן", "דנאנג": "הוי אן", "אנגקור": "סיאם ריפ" };
const SYN = [[/אשרה|אשרת/, "ויזה"], [/חב״ד|חבד/, "כשר"], [/ללון|מקום לישון|איפה ישנים|גסט ?האוס|בית הארחה/, "לינה"],
  [/טמפרטור|כמה מעלות|חם שם|קר שם|יורד גשם|אקלים|מה לגבי גשם/, "מזג"], [/כמה זמן להישאר|כמה זמן לבלות|כמה זמן צריך|כמה לילות|כמה זמן מומלץ/, "כמה ימים"],
  [/אוכל טוב|הכי טעים|מסעדה טובה|איפה כדאי לאכול/, "מומלץ"], [/טעים/, "אוכל"], [/מה לראות|שווה לראות|לבקר/, "הכי שווה"]];
const STOPF = new Set("המפה המפות הכי היום הזה הזאת אותה אותו מאוד כמה למה איפה מתי שבוע שבועות חודש חודשים ימים לילות לינה לינות מלון אוכל חוף חופים שוק שווקים קפה טיול טיולים מסלול מומלץ ויזה כסף זמן שווה".split(" "));
const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let pr = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c.push(Math.min(pr[j] + 1, c[j - 1] + 1, pr[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); pr = c; } return pr[b.length]; };
const fuzzDest = q => { const w = norm(q).split(" ").filter(Boolean), al = [];
  for (const d of allDests()) for (const x of [...d.split("/"), ...(DAL[d] || [])]) { const a = norm(x).replace(/\s+/g, ""); if (a.length >= 4 && /[א-ת]/.test(a)) al.push([a, d]); }
  for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= w.length; i++) { const part = w.slice(i, i + n); if (n === 1 && STOPF.has(part[0])) continue; const g = part.join("");
    for (const v of [g, g.replace(/^[בלמוה]/, ""), g.replace(/^(ול|וב|ומ|מה|בה|לה)/, "")]) { if (v.length < 4 || STOPF.has(v)) continue; const tol = v.length >= 7 ? 2 : 1; for (const [a, d] of al) if (lev(v, a) <= tol) return d; } }
  return ""; };
let lastDest = "";
const enrich = q0 => { let q = GER(q0); const ql = " " + q.toLowerCase().replace(/[^a-z\u0590-\u05ff]+/g, " ") + " ";
  for (const [e, h] of Object.entries(ENN)) if (ql.includes(" " + e + " ")) q += " ב" + h;
  for (const [h, c] of Object.entries(HEN)) if (q.includes(h)) q += " ב" + c;
  for (const [re, w] of SYN) if (re.test(q)) q += " " + w;
  if (!destHits(q).length && !keyOf(q, RECS()) && !ctryIn(q)) { const f = fuzzDest(q); if (f) q += " ב" + f.split("/")[0].trim(); }
  if (lastDest && !destHits(q).length && !ctryIn(q) && !/לאן|איזו מדינה|איזה יעד|אילו יעדים/.test(q) && (/(^|\s)(שם|לשם|משם|באותו מקום|באזור|בעיר|באי)(?=$|[\s?!.,])/.test(q) || /^\s*ו[א-ת]/.test(q0) || /^מה עם(\s|$)/.test(q0.trim()))) q += " ב" + lastDest.split("/")[0].trim();
  return q; };
const SMALL = q => { const t = q.trim().replace(/[!?.…,\s]+$/, "");
  if (/^(היי|הי|שלום|אהלן|הלו|בוקר טוב|ערב טוב|לילה טוב|מה קורה|מה נשמע|מה המצב|מה שלומך)( לך| שם| עוזר)?$/.test(t)) return "היי! 👋 " + HELP;
  if (/^(תודה|תודה רבה|תודה לך|מעולה|אחלה|סבבה|יופי|מגניב|אלוף|אלופה|thanks|thank you|תנקס)( רבה| לך| ממש)?$/i.test(t)) return "בכיף! אם יש עוד שאלה, אני פה.";
  if (/מה אתה (יודע|יכול)|מה את (יודעת|יכולה)|מי אתה|מי את$|איך זה עובד|על מה (אתה|את) (עונה|יודע)|^עזרה$|^help$|במה (אתה|את) (יכול|יכולה) לעזור/i.test(t)) return HELP;
  return ""; };
const scR = id => { const v = (window.__RVD || {})[id]; return v ? (v[1] * v[0] + 100 * 4.3) / (v[1] + 100) : -1; };
const topRec = d => { const L = (RECS()[keyOf(d, RECS()) || d] || []).slice().sort((a, b) => scR(b.id) - scR(a.id)); const r = L[0]; if (!r) return ""; const v = (window.__RVD || {})[r.id]; return r.n + (v ? ` · גוגל ${v[0]}` : ""); };
const minLodge = d => { const k = keyOf(d, LODGE()); const ps = k ? LODGE()[k].map(l => priceN(l.p)).filter(x => x != null) : []; return ps.length ? Math.min(...ps) : null; };
const destsOf = c => allDests().filter(d => ctryOfDest(d) === c);
function more(q) {
  const P = PLAN(), dh = destHits(q), d0 = dh[0] || "", c0 = ctryIn(q), mon = monthIn(q), T = (window.__TIPS || {}).d || {};
  // "לאן כדאי לטוס בפברואר" / "איפה טוב במרץ בווייטנאם"
  if (P && mon && !d0 && /לאן|איפה|איזה יעד|אילו יעדים|איזו מדינה|לאיזו|לאיזה|מה מומלץ|מה כדאי/.test(q)) {
    const cs = c0 ? [c0] : Object.keys(P.C), out = [];
    for (const c of cs) { const g = destsOf(c).filter(d => P.M[d] && P.season(d, mon).s === "G"); if (g.length) out.push(`• ${c}: ${g.join(", ")}`); }
    if (!out.length) return `לא מצאתי באתר יעדים ${c0 ? px("ב", c0) + " " : ""}שבעונה טובה ב${MONS[mon - 1]}.`;
    return `יעדים בעונה טובה ב${MONS[mon - 1]}:\n${out.join("\n")}\n\nאפשר לשאול על יעד אחד, למשל: מזג האוויר ${px("ב", (out[0].match(/: ([^,]+)/) || [])[1] || "")} ב${MONS[mon - 1]}.`;
  }
  // "פאי או צ׳יאנג מאי?"
  if (dh.length >= 2 && /(^|\s)או(\s|$)|מול|לעומת|השוו|עדיף|ההבדל|הבדל בין/.test(q) && !/איך (מגיעים|עוברים|נוסעים|להגיע)|להגיע|לעבור|טיסה|אוטובוס|מעבורת/.test(q)) {
    const m = new Date().getMonth() + 1;
    const row = d => { const n = P && P.NIGHTS[d], s = P && P.M[d] ? P.season(d, m) : null, ml = minLodge(d), k = keyOf(d, RECS()), tr = topRec(d);
      return `• ${d}: ${n ? `${n[0]}–${n[1]} לילות` : ""}${goodMonths(d) ? ` · עונה טובה: ${goodMonths(d)}` : ""}${s ? ` · ב${MONS[m - 1]}: ${SZ[s.s] || ""}` : ""}${ml != null ? ` · לינה באתר מכ־${ml} ₪` : ""}${k ? ` · ${(RECS()[k] || []).length} המלצות` : ""}${tr ? `\n  הכי מומלץ: ${tr}` : ""}`; };
    const [a, b] = dh, l = P && (P.L[a + ">" + b] || P.L[b + ">" + a]);
    return `${a} מול ${b}, לפי האתר:\n${row(a)}\n${row(b)}${l ? `\n\nאפשר גם את שתיהן: מ${a} ל${b} ${l[0]}.` : ""}`;
  }
  // a destination's prices, scams, tips, scooter rental
  const td = d0 && T[d0];
  if (td && dh.length < 2) {
    if (/עקיצ|הונא|להיזהר|נוכל|רמא|scam|סכנ|בטוח|בטיחות/i.test(q) && (td.scams || []).length) return `ממה להיזהר ב${d0}:\n` + td.scams.map(x => "• " + x).join("\n");
    if (/טיפים|כדאי לדעת|חשוב לדעת|מה לדעת/.test(q) && (td.tips || []).length) return `טיפים ל${d0}:\n` + td.tips.map(x => "• " + x).join("\n");
    if (/קטנוע|אופנוע|השכרת|לשכור/.test(q) && ((td.bikes || []).length || (td.prices || []).length)) { const pr = (td.prices || []).filter(x => /קטנוע|אופנוע/.test(x.i)); return `קטנוע ב${d0}:${pr.length ? "\n" + pr.map(x => `• ${x.i}: ${x.p}${x.n ? " (" + x.n + ")" : ""}`).join("\n") : ""}${(td.bikes || []).length ? "\nהשכרה שבדקנו:\n" + td.bikes.map(x => `• ${x.n}: ${x.d}${x.u ? "\n" + x.u : ""}`).join("\n") : ""}${(td.scams || []).length ? "\nלהיזהר: " + td.scams[0] : ""}`; }
    if (/כמה עולה|כמה עולים|מחיר|מחירים|כמה זה|יקר|כמה כסף/.test(q) && !/לישון|לינ|מלון|הוסטל|חדר/.test(q) && (td.prices || []).length) {
      const ws = norm(q).split(" ").filter(x => x.length >= 3 && !/כמה|עולה|עולים|מחיר|מחירים/.test(x)), hit = td.prices.filter(x => ws.some(w => norm(x.i).includes(w.replace(/^[בלמוה]/, ""))));
      return `מחירים ב${d0} (הערכה מהאתר):\n` + (hit.length ? hit : td.prices).map(x => `• ${x.i}: ${x.p}${x.n ? " (" + x.n + ")" : ""}`).join("\n");
    }
  }
  // country-wide cost: "מה הכי זול בלאוס"
  if (c0 && !d0 && /זול|תקציב|עלות|כמה עולה|יקר|כמה כסף/.test(q) && !/ויז|סים|כספומט|מזומן/.test(q)) {
    const cd = cards().find(x => x.n === c0), L = destsOf(c0).map(d => [d, minLodge(d)]).filter(x => x[1] != null).sort((a, b) => a[1] - b[1]);
    return `${c0}${cd && cd["עלות"] ? `: ${cd["עלות"]}` : ""}${L.length ? `\nהלינה הכי זולה באתר בכל יעד:\n` + L.map(([d, p]) => `• ${d}: מכ־${p} ₪ ללילה`).join("\n") : ""}\n\nלשאלה על יעד אחד: מה הכי זול ב${(L[0] || [destsOf(c0)[0] || c0])[0]}.`;
  }
  return "";
}
// a country with no destination: "המלצות בתאילנד", "מה עושים בווייטנאם"
function country(q) {
  const c0 = ctryIn(q), P = PLAN(); if (!c0 || destHits(q).length) return "";
  const ds = destsOf(c0); if (!ds.length) return "";
  return `${c0} באתר: ${ds.length} יעדים. מה הכי מומלץ בכל אחד:\n` + ds.map(d => { const n = P && P.NIGHTS[d], tr = topRec(d); return `• ${d}${n ? ` (${n[0]}–${n[1]} לילות)` : ""}${tr ? ": " + tr : ""}`; }).join("\n") + `\n\nכתבו שם של יעד ואפרט, למשל: מה עושים ב${ds[1] || ds[0]}.`;
}
window.__aiDest = q => destHits(GER(q)).length > 0;
// the local answer, when Claude is not available here'''
R('// the local answer, when Claude is not available here', JS)
R('async function local(q) {\n  { const fx = facts(q); if (fx) return fx; }',
  '''async function local(q0) {
  const sm = SMALL(GER(q0)); if (sm) return sm;
  const q = enrich(q0); let a = "";
  try { a = more(q) || facts(q) || country(q) || await local0(q); } finally { const d = destHits(q)[0] || keyOf(q, RECS()); if (d) lastDest = d; else if (ctryIn(q)) lastDest = ""; }
  return a;
}
async function local0(q) {
  { const fx = facts(q); if (fx) return fx; }''')
R('if (window.__srOpen && /לא הבנתי|לא מצאתי|', 'if (window.__srOpen && /לא הבנתי|לא בטוח שהבנתי|לא מצאתי|')
open(p, 'w', encoding='utf-8').write(s)

# the route builder must not take "מקום לישון בדאלאת זול" (a lodging question with a place) as a route follow-up
p = 'aroute.src.js'; s = open(p, encoding='utf-8').read()
if 'aichat' not in s:
    R('    if (!last) { form(out, box, c, d, s, f.pace, f.lp); return true; }',
      '    if (!/מסלול/.test(q) && window.__aiDest && window.__aiDest(q)) return false; // aichat: a question about a place\n    if (!last) { if (!f.pace && !ans) return false; form(out, box, c, d, s, f.pace, f.lp); return true; }')
    open(p, 'w', encoding='utf-8').write(s)
print('aichat ok')
