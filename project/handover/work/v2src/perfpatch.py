#!/usr/bin/env python3
"""Performance patch (idempotent). Usage: python3 perfpatch.py <dir>
The bundle has ~40 MutationObservers on document.body. About a dozen of them react
synchronously to EVERY mutation batch and rescan the whole page (TreeWalker / querySelectorAll('*')
/ getComputedStyle), and each rescan mutates the DOM, which wakes the others again: a startup cascade.
This wraps those synchronous callbacks in window.__coal(), which runs them at most once per frame,
in requestAnimationFrame (before the next paint, so nothing unfixed is ever shown), with a setTimeout
fallback for hidden tabs. Behaviour is unchanged; only the number of full-page rescans drops."""
import sys, os, re
d = sys.argv[1]; p = os.path.join(d, 'bundle.js')
s = open(p, encoding='utf-8').read()
MARK = '/*perf-coal*/'
if MARK in s:
    print('perfpatch: already applied'); sys.exit(0)
HELPER = MARK + "window.__coal=f=>{let p=0;const r=()=>{if(p){p=0;try{f()}catch(e){console.warn('coal',e)}}};return()=>{if(!p){p=1;requestAnimationFrame(r);setTimeout(r,100)}}};\n"
# anchors: unique text just after 'new MutationObserver(' for each synchronous observer
ANCH = [
 "()=>{if(document.querySelector('img.gd-cill'))mount();sync();})",
 "()=>{window.__fixObs.disconnect();window.__applyFix();",
 "()=>{const c=cname(),b=document.querySelector('.rt-box');",
 "()=>{window.__insObs.disconnect();",
 "() => { window.__thObs.disconnect();",
 "thFix)",
 "() => { window.__ftObs.disconnect();",
 "run).observe(document.body,{childList:true,subtree:true});",
 "place).observe(document.body, { childList: true, subtree: true });",
 "() => { window.__inObs.disconnect();",
 "() => { window.__japanObs.disconnect();",
]
def close_paren(s, i):
    # i = index right after '('; return index of matching ')', skipping strings/templates/regex-free code
    depth = 1; q = None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"`': q = c
        elif c in '([{': depth += 1
        elif c in ')]}':
            depth -= 1
            if depth == 0: return i
        i += 1
    raise SystemExit('unbalanced')
for a in ANCH:
    k = 'new MutationObserver(' + a
    n = s.count(k)
    assert n == 1, (a, n)
    st = s.index(k) + len('new MutationObserver(')
    en = close_paren(s, st)
    s = s[:st] + 'window.__coal(' + s[st:en] + ')' + s[en:]
# bug fix: the route overlay's clear() removed every .rt-n, including the rating box's note input (input.rt-n)
old = "document.querySelectorAll('.rt-box,.rt-n,.rt-legs')"
assert s.count(old) == 1, 'rt clear anchor'
s = s.replace(old, "document.querySelectorAll('.rt-box,.rt-n:not(input),.rt-legs')")
s = HELPER + s
open(p, 'w', encoding='utf-8').write(s)
print('perfpatch: wrapped', len(ANCH), 'observers')
