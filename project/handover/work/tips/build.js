// usage: node build.js <in bundle> <out bundle>
const fs = require("fs"); const [, , IN, OUT] = process.argv;
const CC = { thailand: "תאילנד", vietnam: "וייטנאם", laos: "לאוס", philippines: "הפיליפינים", srilanka: "סרי לנקה", cambodia: "קמבודיה", india: "הודו", japan: "יפן" };
const DESTS = ["בנגקוק","קו פנגן","קו טאו","צ׳יאנג מאי","פאי","אל נידו","קורון","בורקאי","שירגאו","ויינטיאן","ואנג ויינג","לואנג פרבאנג","נונג קיאו","לואנג נאמתה","הלופ של טאקק","הלופ של פקסה / רמת בולאבן","דון דט / 4000 האיים","סיאם ריפ","פנום פן","קמפוט / קו רונג","קנדי","אלה","מיריסה / גאל","קולומבו","האנוי","הא ג׳יאנג","סאפה","מאי צ׳או","נין בין","הואה","הוי אן","דאלאת","הו צ׳י מין","קאן תו","פו קווק","דלהי","רישיקש","פושקר","אודייפור","ורנאסי","צפון גואה – ארמבול","דרום גואה – פלולם","גוקרנה","המפי","ורקלה","מנאלי העתיקה","קסול ועמק פרווטי","דרמקוט ומקלאוד גאנג׳","ביר","טוקיו","הקונה","פוג׳י – קוואגוצ׳יקו","טקאיאמה","קיוטו","נארה","אוסקה","סאפורו","אוקינאווה – נאהה"];
const T = { c: {}, d: {} }; const probs = [];
const str = x => typeof x === "string" ? x.trim() : "";
const url = u => /^https:\/\/[^\s"'<>]+$/.test(str(u)) && !/apps\.apple\.com/.test(str(u)) ? str(u) : "";
const app = x => ({ n: str(x.n), d: str(x.d), u: url(x.u) });
for (const [f, cc] of Object.entries(CC)) {
  const p = (process.env.DATA || __dirname + "/data") + "/" + f + ".json"; if (!fs.existsSync(p)) { probs.push("missing " + f); continue; }
  const j = JSON.parse(fs.readFileSync(p, "utf8"));
  T.c[cc] = { apps: (j.country.apps || []).map(app).filter(a => a.n), money: str(j.country.money), bike: str(j.country.bike), src: (j.country.src || []).map(url).filter(Boolean),
    sim: j.country.sim ? { best: str(j.country.sim.best), need: str(j.country.sim.need), esim: str(j.country.sim.esim),
      plans: (j.country.sim.plans || []).map(x => ({ i: str(x.i), p: str(x.p), n: str(x.n) })).filter(x => x.i && x.p), src: (j.country.sim.src || []).map(url).filter(Boolean) } : null };
  for (const d of j.dests) {
    if (!DESTS.includes(d.dest)) { probs.push("unknown dest " + d.dest); continue; }
    T.d[d.dest] = { cc, apps: (d.apps || []).map(app).filter(a => a.n),
      prices: (d.prices || []).map(x => ({ i: str(x.i), p: str(x.p), n: str(x.n) })).filter(x => x.i && x.p),
      bikes: (d.bikes || []).map(x => ({ n: str(x.n), d: str(x.d), u: url(x.u) })).filter(x => x.n),
      scams: (d.scams || []).map(str).filter(Boolean), tips: (d.tips || []).map(str).filter(Boolean), sim: str(d.sim), src: (d.src || []).map(url).filter(Boolean) };
  }
}
for (const d of DESTS) if (!T.d[d]) probs.push("no data for " + d);
let s = fs.readFileSync(IN, "utf8");
const mod = (name, body) => `try{__log.push(${JSON.stringify(name)}+': '+String(await (async()=>{\n${body}\n})()).slice(0,80));}catch(e){__log.push(${JSON.stringify(name)}+' ERR '+e);}\n`;
const data = mod("tips-data.js", "window.__TIPS = " + JSON.stringify(T) + ";\nreturn 'tips data';");
const ui = mod("tips.js", fs.readFileSync(__dirname + "/tips.src.js", "utf8")) + mod("selfupd.js", fs.readFileSync(__dirname + "/selfupd.src.js", "utf8")) + mod("backup.js", fs.readFileSync(__dirname + "/backup.src.js", "utf8")) + mod("kpglodge.js", fs.readFileSync(__dirname + "/kpglodge.src.js", "utf8")) + mod("maps.js", fs.readFileSync(__dirname + "/maps.src.js", "utf8").replace("__TAG__", process.env.TAG || "x")) + mod("fit.js", fs.readFileSync(__dirname + "/fit.src.js", "utf8")) + mod("mylodge.js", fs.readFileSync(__dirname + "/mylodge.src.js", "utf8").replace("__TAG__", process.env.TAG || "x")) + mod("cmp.js", fs.readFileSync(__dirname + "/cmp.src.js", "utf8")) + mod("plan.js", fs.readFileSync(__dirname + "/plan.src.js", "utf8")) + mod("lodge-data.js", fs.readFileSync(__dirname + "/lodge-data.js", "utf8")) + mod("ai.js", fs.readFileSync(__dirname + "/ai.src.js", "utf8").replace("__TAG__", process.env.TAG || "x")) + mod("rate.js", fs.readFileSync(__dirname + "/rate.src.js", "utf8")) + mod("hm2.js", fs.readFileSync(__dirname + "/hm2.src.js", "utf8").replace("__HM2TAGS__", () => fs.readFileSync(__dirname + "/hm2tags.json", "utf8"))) + mod("tabs.js", fs.readFileSync(__dirname + "/tabs.src.js", "utf8")) + mod("prbar.js", fs.readFileSync(__dirname + "/prbar.src.js", "utf8")) + mod("book.js", fs.readFileSync(__dirname + "/book.src.js", "utf8")) + mod("nav.js", fs.readFileSync(__dirname + "/nav.src.js", "utf8")) + mod("near.js", fs.readFileSync(__dirname + "/near.src.js", "utf8").replace("__NEARXY__", () => fs.readFileSync(__dirname + "/nearxy.json", "utf8")).replace("__ISR__", () => fs.readFileSync(__dirname + "/isr.json", "utf8"))) + mod("svc.js", fs.readFileSync(__dirname + "/svc.src.js", "utf8")) + mod("aroute.js", fs.readFileSync(__dirname + "/aroute.src.js", "utf8")) + mod("price.js", fs.readFileSync(__dirname + "/price.src.js", "utf8")) + mod("docs.js", fs.readFileSync(__dirname + "/docs.src.js", "utf8")) + mod("season.js", fs.readFileSync(__dirname + "/season.src.js", "utf8").replace("__SEASON__", () => fs.readFileSync(__dirname + "/../season/season.json", "utf8"))) + mod("pack.js", fs.readFileSync(__dirname + "/pack.src.js", "utf8").replace("__CLIMATE__", () => fs.readFileSync(__dirname + "/climate.json", "utf8"))) + mod("recform.js", fs.readFileSync(__dirname + "/recform.src.js", "utf8")) + mod("india.js", fs.readFileSync(__dirname + "/india.src.js", "utf8")) + mod("japan.js", fs.readFileSync(__dirname + "/japan.src.js", "utf8"));
s = s.replace(/try\{__log\.push\("tips-data\.js"[\s\S]*?__log\.push\("(tips|selfupd)\.js"\+' ERR '\+e\);\}\n(try\{__log\.push\("selfupd\.js"[\s\S]*?__log\.push\("selfupd\.js"\+' ERR '\+e\);\}\n)?(try\{__log\.push\("backup\.js"[\s\S]*?__log\.push\("backup\.js"\+' ERR '\+e\);\}\n)?/, "");
const at = s.lastIndexOf("return __log.join('\\n');})()"); if (at < 0) throw "no end";
s = s.slice(0, at) + data + ui + "try{document.documentElement.classList.add('gd-ready');}catch(e){}\n" + s.slice(at);
fs.writeFileSync(OUT, s);
console.log("dests", Object.keys(T.d).length, "countries", Object.keys(T.c).length, "bytes", data.length, "\n" + probs.join("\n"));
