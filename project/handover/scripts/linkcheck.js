// בודק שקישורי הלינה באתר החי עוברים דרך Stay22 ומגיעים למלון הנכון.  שימוש: node linkcheck.js [כמה קישורים מכל אתר]
// הבקשות נשלחות בלי המזהה, כדי לא לרשום קליקים מלאכותיים. יציאה 0 = תקין, 1 = תקלה, 2 = לא ניתן לבדוק (רשת).
const { execFileSync } = require("child_process");
const SITE = process.env.SITE || "https://hamizrach-shelanu.github.io/", N = +process.argv[2] || 6;
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1";
const curl = (...a) => { try { return execFileSync("curl", ["-s", "-m", "25", ...a], { encoding: "utf8", maxBuffer: 5e7 }); } catch (e) { return ""; } };
const html = curl(SITE), m = html.match(/<script>\/\* stay22-links[\s\S]*?<\/script>/);
if (!html) { console.log("לא ניתן לבדוק: האתר לא נטען"); process.exit(2); }
if (!m) { console.log("תקלה: קוד Stay22 חסר באתר החי"); process.exit(1); }
const w = {}; new Function("window", "addEventListener", m[0].replace(/<\/?script>/g, ""))(w, () => {});
const js = curl(SITE + "bundle.js?x=" + Date.now());
const uniq = r => [...new Set(js.match(r) || [])].sort();
const bk = uniq(/https:\/\/www\.booking\.com\/hotel\/\w\w\/[\w.-]+?\.html/g), ag = uniq(/https:\/\/www\.agoda\.com\/partners\/partnersearch\.aspx\?hid=\d+[^"'\\ <`$]*/g);
if (!bk.length || !ag.length) { console.log("תקלה: לא נמצאו קישורי לינה בקובץ האתר"); process.exit(1); }
// בכל יום נבדקת קבוצה אחרת
const day = Math.floor(Date.now() / 864e5), pick = a => Array.from({ length: Math.min(N, a.length) }, (_, i) => a[(day * N + i) % a.length]);
let bad = 0, net = 0, ok = 0;
for (const x of [...pick(bk), ...pick(ag)]) {
  const t = w.__aff(x), fail = s => { bad++; console.log("תקלה:", s, "|", x); };
  if (!t) { fail("הקישור לא עובר דרך Stay22"); continue; }
  const u = new URL(t);
  if (u.hostname !== "www.stay22.com" || u.searchParams.get("aid") !== "hamizrachshelanu") { fail("המזהה של החשבון חסר"); continue; }
  u.searchParams.delete("aid"); u.searchParams.delete("campaign");
  const r = curl("-o", "/dev/null", "-A", UA, "-w", "%{http_code} %{redirect_url}", u.href), code = r.slice(0, 3), to = r.slice(4);
  if (!r || code === "000") { net++; continue; }
  let d; try { d = new URL(to); } catch (e) { fail("אין הפניה (קוד " + code + ")"); continue; }
  const q = d.searchParams;
  if (x.includes("booking.com")) {
    const slug = x.split("/").pop().split(".")[0];
    if (d.hostname !== "www.booking.com" || !(d.pathname.includes("/" + slug + ".") || (q.get("dest_type") === "hotel" && q.get("dest_id")))) fail("לא מגיע למלון: " + to.slice(0, 160));
    else if (!q.get("aid")) fail("מספר שותף חסר בכתובת הסופית"); else ok++;
  } else {
    const hid = x.match(/hid=(\d+)/)[1];
    if (d.hostname !== "www.agoda.com" || (q.get("selectedproperty") || q.get("hid")) !== hid) fail("לא מגיע למלון: " + to.slice(0, 160));
    else if (!q.get("cid")) fail("מספר שותף חסר בכתובת הסופית"); else ok++;
  }
}
console.log(`תקינים ${ok}, תקלות ${bad}, לא נבדקו ${net} (באתר ${bk.length} Booking, ${ag.length} Agoda)`);
process.exit(bad ? 1 : net ? 2 : 0);
