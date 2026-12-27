// Plays The Banquet start to finish through its own buttons and fields, the way a student would.
// profile 'good' answers well; 'sloppy' takes the tempting wrong answers. Numbers come from what the page shows.
const { open } = require('./harness');
const { katz, mhRR, rr, nums, answerTraps, median, assert } = require('./play-util');

const BEST = { theory: 'log', list: 'all', lab: 'target', nonresp: 'chase', reporter: 'holding', dup: 'secondary', privacy: 'advice', wait: 'act', colleague: 'hold' };
const WORST = { theory: 'call', list: 'sick', lab: 'panel', nonresp: 'enough', reporter: 'confirm', dup: 'add', privacy: 'share', wait: 'wait', colleague: 'pull' };

function play(level, opts = {}) {
  const profile = opts.profile || 'good'; const good = profile === 'good';
  const g = open('banquet', opts.query != null ? opts.query : '', opts);
  const log = [];
  const pick = Object.assign({}, good ? BEST : WORST, opts.pick || {});
  if (!g.has('level', { v: level })) throw new Error('no level card ' + level);
  if (g.q('#ic-who')) g.type('#ic-who', opts.who || 'Test Student');
  g.act('level', { v: level });
  const S = () => g.S();
  g.act('mail', { id: 'm1' }); g.act('mail', { id: 'm2' }); g.act('mail', { id: 'm3' });
  answerTraps(g, pick, log);
  // case definition
  g.act('open', { id: 'forms' });
  const def = good ? { required: ['diarrhea'], anyOf: ['cramps', 'fever', 'nausea', 'vomiting', 'headache', 'bloody'], min: 1, win: 72 } : { required: ['diarrhea', 'fever'], anyOf: [], min: 0, win: 168 };
  def.required.forEach(s => g.check(`[data-def="required"][value="${s}"]`));
  def.anyOf.forEach(s => g.check(`[data-def="anyOf"][value="${s}"]`));
  g.select('#minAny', String(def.min)); g.select('#onsetWin', String(def.win));
  g.act('lockdef'); assert(S().defApplied, 'definition locked');
  answerTraps(g, pick, log);
  // phone
  g.act('open', { id: 'phone' }); g.act('callstart'); const askText = g.q('.asks').textContent; g.act('callq', { v: good ? 'open' : 'lead' });
  if (g.has('callg', { v: 'yes' })) g.act('callg', { v: good ? 'yes' : 'no' });
  answerTraps(g, pick, log);
  // epi curve: read the median from the line list
  g.act('open', { id: 'll' });
  const box = g.q('[data-hours]'); if (box) g.check(box, true);
  const hrs = []; const heads = g.qa('table.ll thead th').map(t => t.textContent.trim());
  const hi = heads.indexOf('Hours'), ci = heads.indexOf('Case');
  g.qa('table.ll tbody tr').forEach(tr => { const td = tr.querySelectorAll('td'); if (td[ci] && td[ci].textContent.trim() === 'Y' && td[hi] && td[hi].textContent.trim() !== '') hrs.push(Number(td[hi].textContent)); });
  const med = median(hrs);
  g.act('open', { id: 'graph' });
  const bin = good ? [1, 2, 4, 6, 12, 24].find(w => w / med >= 1 / 8 && w / med <= 1 / 3) || 6 : 24;
  g.act('binw', { w: bin });
  g.check(`input[name="shape"][value="${good ? 'point' : 'propagated'}"]`);
  g.type('#median', String(good ? med : med + 10));
  g.act('readcurve'); assert(S().curve.readDone, 'curve read');
  answerTraps(g, pick, log);
  // lab
  g.act('open', { id: 'lab' }); if (g.has('labseen')) g.act('labseen');
  answerTraps(g, pick, log);
  // attack rate table, coleslaw row by hand
  g.act('open', { id: 'tables' });
  const intro = g.text().match(/(\d+) people ate coleslaw and (\d+) were cases; (\d+) didn’t and (\d+) were cases/);
  assert(intro, 'hand row counts shown');
  const [n1, a, n0, c] = intro.slice(1).map(Number);
  const r = rr(a, n1, c, n0); const k = katz(a, n1, c, n0);
  const f2 = x => x.toFixed(2);
  const fill = (bind, v) => { const el = g.q(`[data-bind="${bind}"]`); if (el) g.type(el, opts.text && opts.text[bind] || v); };
  if (good) { fill('tab.ar1', (a / n1 * 100).toFixed(1)); fill('tab.ar0', (c / n0 * 100).toFixed(1)); fill('tab.rr', f2(r)); fill('tab.lo', f2(k.lo)); fill('tab.hi', f2(k.hi)); }
  else { fill('tab.ar1', (a / n1).toFixed(3)); fill('tab.ar0', (c / n0).toFixed(3)); fill('tab.rr', f2(1 / r)); fill('tab.lo', '0.5'); fill('tab.hi', '9'); }
  g.act('checkhand');
  let guard = 0;
  while (!S().tab.done && guard++ < 3) { fill('tab.ar1', (a / n1 * 100).toFixed(1)); fill('tab.ar0', (c / n0 * 100).toFixed(1)); fill('tab.rr', f2(r)); fill('tab.lo', f2(k.lo)); fill('tab.hi', f2(k.hi)); g.act('checkhand'); }
  assert(S().tab.done, 'hand row accepted');
  g.select('[data-bind="tab.vehicle"]', good ? 'potato' : 'slaw');
  // CI excludes 1: read the table's CI column
  if (level !== 'ug') {
    g.qa('.artable tbody tr').forEach(tr => {
      const name = tr.querySelector('th').textContent.trim(); const cells = [...tr.querySelectorAll('td')].map(t => t.textContent.trim());
      const ciTxt = cells[cells.length - 1]; const m = ciTxt.match(/([\d.]+)\D+([\d.∞]+)/);
      const key = { 'Potato salad': 'potato', 'Coleslaw': 'slaw', 'Chicken': 'chicken', 'Hot dogs': 'hotdog', 'Brownies': 'brownie', 'Lemonade': 'lemonade' }[name];
      if (m && key) { const lo = Number(m[1]), hi = m[2] === '∞' ? Infinity : Number(m[2]); const ex = lo > 1 || hi < 1; if (good ? ex : key === 'chicken') g.check(`[data-excl="${key}"]`); }
    });
  }
  g.act('readtab'); answerTraps(g, pick, log);
  // stratify coleslaw by potato salad
  g.act('open', { id: 'tables' });
  if (level === 'epi') { g.select('[data-bind="strat.by"]', good ? 'potato' : 'chicken'); g.act('stratby'); if (!S().strat.byOk) { g.select('[data-bind="strat.by"]', 'potato'); g.act('stratby'); } }
  const tabs = g.qa('section.food table.lab').filter(t => /Ate slaw/.test(t.textContent));
  assert(tabs.length === 2, 'two strata tables');
  const cellsOf = t => [...t.querySelectorAll('td.mono')].map(x => Number(x.textContent));
  const [A1, B1, C1, D1] = cellsOf(tabs[0]), [A0, B0, C0, D0] = cellsOf(tabs[1]);
  const r1 = rr(A1, A1 + B1, C1, C1 + D1), r0 = rr(A0, A0 + B0, C0, C0 + D0);
  const mh = mhRR([[A1, B1, C1, D1], [A0, B0, C0, D0]]);
  const fx = x => isFinite(x) ? f2(x) : 'NA';
  fill('strat.rr1', fx(r1)); fill('strat.rr0', fx(r0)); fill('strat.mh', fx(mh));
  g.act('checkstrat');
  if (!S().strat.tablesOk) { log.push('strata check failed first try: ' + S().strat.msg + ' | ' + JSON.stringify([A1,B1,C1,D1,A0,B0,C0,D0, r1, r0, mh])); }
  if (!S().strat.tablesOk && opts.debug) console.log('STRATA', S().seed, S().strat.msg, JSON.stringify([A1,B1,C1,D1,A0,B0,C0,D0, r1, r0, mh]));
  assert(S().strat.tablesOk, 'strata accepted');
  const cat = mh >= 1.25 ? 'partial' : 'notind';
  g.check(`input[name="interp"][value="${good ? cat : 'both'}"]`); g.act('interp');
  answerTraps(g, pick, log);
  // briefing
  g.act('open', { id: 'brief' });
  (good ? ['leftovers', 'handlers', 'concession', 'trace'] : ['slaw', 'close', 'abx']).forEach(k => g.check(`[data-rec="${k}"]`));
  if (level === 'mha') (good ? ['inspect', 'lab', 'handlers', 'notice'] : ['abx', 'closure', 'ads']).forEach(k => g.check(`[data-bud="${k}"]`));
  fill('brief.bottom', good ? 'Potato salad was the vehicle. No home-made dishes at Saturday’s concession stand, and nobody with symptoms handles food.' : 'It was probably the coleslaw, so stop serving it.');
  if (level === 'epi') fill('brief.limits', good ? 'The 35 non-responders were more likely to be sick, so leaving them out would have pushed the risk ratio down. Recall two days after a meal can misclassify exposure, and a leading question can inflate the potato salad ratio.' : 'Some people may not remember everything they ate at the banquet that night, which is always a problem.');
  g.act('sendbrief'); assert(S().brief.sent, 'briefing sent');
  g.act('mail', { id: 'm8' });
  g.check(`input[name="push"][value="${good ? 'a' : 'c'}"]`); g.act('push');
  answerTraps(g, pick, log);
  g.act('mail', { id: 'm9' }); g.act('open', { id: 'debrief' });
  const score = S().result ? S().result.score : null;
  return { g, score, log, askText, S: S() };
}
module.exports = { play };
