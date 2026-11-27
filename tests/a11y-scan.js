// Keyboard and label scan of every app view, after a full run and on the start screens.
// Not a substitute for a real screen reader or a real phone; it catches controls a keyboard can't reach or that have no name.
const { open } = require('./harness');
const PLAY = { banquet: require('./play-banquet').play, hotel: require('./play-hotel').play, mainstreet: require('./play-mainstreet').play };
function scan(g, where) {
  const out = []; const d = g.d;
  d.querySelectorAll('[data-act]').forEach(el => { const t = el.tagName; if (!['BUTTON', 'A', 'INPUT', 'SELECT'].includes(t) && !el.closest('label')) out.push(`${where}: data-act="${el.dataset.act}" on a <${t.toLowerCase()}>, not reachable by keyboard`); });
  d.querySelectorAll('[tabindex]').forEach(el => { if (+el.getAttribute('tabindex') > 0) out.push(`${where}: positive tabindex on ${el.tagName}`); });
  d.querySelectorAll('input:not([type=hidden]), select, textarea').forEach(el => {
    const named = el.closest('label') || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.id && d.querySelector(`label[for="${el.id}"]`));
    if (!named) out.push(`${where}: ${el.tagName.toLowerCase()} ${el.id || el.name || el.dataset.bind || ''} has no label`);
  });
  d.querySelectorAll('button').forEach(b => { if (!b.textContent.trim() && !b.getAttribute('aria-label')) out.push(`${where}: a button with no name`); });
  return out;
}
const issues = new Set();
for (const c of Object.keys(PLAY)) {
  for (const q of ['', '?level=mph&tries=1']) { const g = open(c, q); scan(g, `${c} start${q}`).forEach(x => issues.add(x)); g.close(); }
  for (const lv of ['ug', 'epi']) {
    const r = PLAY[c](lv); const g = r.g;
    scan(g, `${c}/${lv} review`).forEach(x => issues.add(x));
    for (const app of ['mail', 'forms', 'phone', 'll', 'graph', 'lab', 'tables', 'brief']) { if (g.has('open', { id: app })) { g.act('open', { id: app }); scan(g, `${c}/${lv} ${app}`).forEach(x => issues.add(x.replace(/#\d+/, ''))); } }
    g.close();
  }
}
for (const q of ['', '?level=epi']) { const g = open('picker', q); scan(g, 'picker').forEach(x => issues.add(x)); g.close(); }
const gi = open('instructor', ''); scan(gi, 'instructor').forEach(x => issues.add(x)); gi.close();
console.log(issues.size ? [...issues].join('\n') : 'no keyboard or label problems found');
