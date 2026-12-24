# uf133: price tags verified one by one (Talia 19.12.2026: "תוודא שזה באמת נכון").
# Each word-only tag ("זול"/"בינוני"/"יקר") was searched; a found price replaces it,
# and a tag with no price found is removed (p = null). Data: fix128_prices.json.
import json, os, sys
d = sys.argv[1]; f = d + '/bundle.js'
F = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/fix128_prices.json'))
s = open(f, encoding='utf-8').read()
k = s.index('window.__RECS='); e = s.index('\n', k)
line = s[k+14:e]; semi = line.endswith(';')
R = json.loads(line[:-1] if semi else line)
n = 0
for L in R.values():
    for r in L:
        if r.get('id') in F: r['p'] = F[r['id']]; n += 1
assert n == len(F), (n, len(F))
s = s[:k+14] + json.dumps(R, ensure_ascii=False, separators=(',', ':')) + (';' if semi else '') + s[e:]
open(f, 'w', encoding='utf-8').write(s)
print('fix128: prices', n)
