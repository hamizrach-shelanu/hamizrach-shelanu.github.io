import json,sys
b=open('bundle.orig.js',encoding='utf-8').read()
jr=open('jr.src.js',encoding='utf-8').read().replace('__LODGES__',json.dumps(json.load(open('lodges.json',encoding='utf-8')),ensure_ascii=False))
old_share='share(dayText(e) + "\\n\\n— " + SIGN(), await Promise.all(recs.map((r, i) => fileOf(r, i, e))), msg);'
assert b.count(old_share)==1
b=b.replace(old_share,'share(parentText(e), await Promise.all(recs.map((r, i) => fileOf(r, i, e))), msg);')
anchor='const fileOf = async (rec, i, e) =>'
assert b.count(anchor)==1
pt='''// the message to the parents ("שיתוף היום", she asked 2026-12-07): "היי מ[המקום] ❤️" and below it the first sentences of the day, no date, no symbols
const shortOf = (s, max = 200) => {
  const units = [];
  String(s || "").split(/\\n+/).map(l => l.replace(/\\s+/g, " ").trim()).filter(Boolean).forEach(l => (l.match(/[^.!?…]+(?:[.!?…]+|$)/g) || [l]).forEach((u, i) => { u = u.trim(); if (u) units.push({ u, nl: i === 0 && units.length > 0 }); }));
  let out = "", n = 0;
  for (const x of units) { const add = (out ? (x.nl ? "\\n" : " ") : "") + x.u; if (n && (n >= 2 || out.length + add.length > max)) break; out += add; n++; }
  if (out.length > max + 60) out = out.slice(0, max).replace(/\\s+\\S*$/, "") + "…";
  return out;
};
const parentText = e => {
  const p = String(e.place || "").trim();
  const hi = p ? `היי מ${/^[\\u05d0-\\u05ea]/.test(p) ? "" : "־"}${p} ❤️` : "היי ❤️";
  const t = shortOf(e.text);
  return t ? hi + "\\n" + t : hi;
};
'''
b=b.replace(anchor,pt+anchor)
end="return __log.join('\\n');})()"
assert b.count(end)==1
b=b.replace(end,jr+end)
open('bundle.js','w',encoding='utf-8').write(b)
print("ok",len(b))
