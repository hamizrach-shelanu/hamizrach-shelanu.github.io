// "הדירוג שלנו" (she asked 2026-12-15): under every destination, after we have been there, 1-5 stars and one line to remember.
// Kept on the phone in localStorage "myRate" ({dest: {s, n, t}}); the backup box copies it like the rest. A small ★ badge shows in the
// destination's header, so the rating is visible also when the block is closed.
const KEY = 'myRate';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
const save = o => localStorage.setItem(KEY, JSON.stringify(o));
const WORD = ['', 'לא בשבילנו', 'בסדר', 'טוב', 'מעולה', 'הכי אהבנו'];
if (!document.getElementById('rt-css')) {
  const s = document.createElement('style'); s.id = 'rt-css';
  s.textContent = '.gd-rate{order:999;margin-top:12px;padding:12px 14px;border-radius:16px;background:#fff7ef;border:1px dashed #e6c7a8}' +
    '.gd-rate b{display:block;color:#a5431a;font-size:.95em;margin-bottom:6px}' +
    '.rt-st{display:flex;gap:4px;align-items:center;flex-wrap:wrap}' +
    '.rt-st button{background:none;border:0;padding:2px;font-size:26px;line-height:1;color:#d9cbbd;cursor:pointer}' +
    '.rt-st button.on{color:#e8a317}.rt-w{font-size:.9em;color:#7a5a3a;margin-inline-start:6px}' +
    '.rt-n{width:100%;box-sizing:border-box;margin-top:8px;padding:8px 10px;border-radius:12px;border:1px solid #e6c7a8;font:inherit;font-size:.92em;background:#fff}' +
    '.rt-cl{background:none;border:0;color:#a5431a;font-size:.85em;text-decoration:underline;cursor:pointer;margin-top:6px;padding:0}' +
    '.rt-b{flex:none;font-size:.8em;font-weight:700;color:#8a5a00;background:#fff1cc;border-radius:99px;padding:2px 8px}';
  document.head.appendChild(s);
}
const nameOf = d => (d.querySelector(':scope>.gd-dest-head h3') || d.querySelector('h3'))?.textContent.trim();
function badge(d, r) {
  const head = d.querySelector(':scope>.gd-dest-head'); if (!head) return;
  let b = head.querySelector('.rt-b');
  if (!r || !r.s) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('span'); b.className = 'rt-b'; const h3 = head.querySelector('h3'); h3 ? h3.after(b) : head.appendChild(b); }
  b.textContent = '★ ' + r.s; b.title = 'הדירוג שלנו: ' + WORD[r.s];
}
function paint(box, r) {
  box.querySelectorAll('.rt-st button').forEach((x, i) => { x.classList.toggle('on', !!r && i < r.s); x.setAttribute('aria-pressed', String(!!r && i + 1 === r.s)); });
  box.querySelector('.rt-w').textContent = r && r.s ? WORD[r.s] : 'עוד לא דירגנו';
  box.querySelector('.rt-cl').hidden = !(r && (r.s || r.n));
}
function build(d) {
  const n = nameOf(d); if (!n) return;
  const box = document.createElement('div'); box.className = 'gd-rate'; box.dataset.d = n;
  box.innerHTML = '<b>אחרי שהיינו: כמה אנחנו מדרגים את היעד?</b><div class="rt-st" role="group" aria-label="דירוג מ־1 עד 5">' +
    [1, 2, 3, 4, 5].map(i => '<button type="button" aria-label="' + i + ' כוכבים">★</button>').join('') + '<span class="rt-w"></span></div>' +
    '<input class="rt-n" maxlength="160" placeholder="משפט אחד שנזכור (לא חובה)"><button type="button" class="rt-cl">למחוק את הדירוג</button>';
  const R = load(), r = R[n];
  box.querySelector('.rt-n').value = (r && r.n) || '';
  box.querySelectorAll('.rt-st button').forEach((x, i) => x.addEventListener('click', ev => {
    ev.stopPropagation(); const A = load(); const cur = A[n] || {};
    A[n] = Object.assign(cur, { s: cur.s === i + 1 ? 0 : i + 1, t: new Date().toISOString().slice(0, 10) }); save(A);
    paint(box, A[n]); badge(d, A[n]);
  }));
  const note = box.querySelector('.rt-n');
  note.addEventListener('click', ev => ev.stopPropagation());
  note.addEventListener('change', () => { const A = load(); A[n] = Object.assign(A[n] || {}, { n: note.value.trim().slice(0, 160), t: new Date().toISOString().slice(0, 10) }); save(A); paint(box, A[n]); });
  box.querySelector('.rt-cl').addEventListener('click', ev => { ev.stopPropagation(); const A = load(); delete A[n]; save(A); note.value = ''; paint(box, null); badge(d, null); });
  box.addEventListener('click', ev => ev.stopPropagation());
  paint(box, r); badge(d, r);
  d.appendChild(box);
}
window.__rtApply = () => {
  document.querySelectorAll('.gd-dest').forEach(d => {
    if (d.classList.contains('in-sum') || d.classList.contains('ja-sum')) return;
    if (!d.querySelector(':scope>.gd-dest-head h3')) return;
    if (!d.querySelector(':scope>.gd-rate')) build(d);
    else { const n = nameOf(d), box = d.querySelector(':scope>.gd-rate'); if (box.dataset.d !== n) { box.remove(); build(d); } }
  });
};
if (!window.__rtObs) {
  let t = 0;
  window.__rtObs = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = 0; window.__rtObs.disconnect(); try { window.__rtApply(); } finally { window.__rtObs.observe(document.body, { childList: true, subtree: true }); } }, 60); });
  window.__rtObs.observe(document.body, { childList: true, subtree: true });
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.gd-tab')) [80, 400, 1200].forEach(ms => setTimeout(() => { try { window.__rtApply(); } catch (_) {} }, ms)); }, true);
window.__rtApply();
return 'rate ok';
