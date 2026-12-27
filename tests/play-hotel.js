// Plays The Hotel start to finish through its own buttons and fields. Numbers come from what the page shows.
const { open } = require('./harness');
const { or, woolf, mhOR, answerTraps, assert } = require('./play-util');
const BEST = { theory: 'log', list: 'random', lab: 'culture', reporter: 'holding', dup: 'match', privacy: 'notice', wait: 'close', colleague: 'hold' };
const WORST = { theory: 'lead', list: 'complaints', lab: 'serology', reporter: 'confirm', dup: 'add', privacy: 'share', wait: 'wait', colleague: 'pull' };
const EXKEY = { 'Spa (hot tub)': 'spa', 'Pool': 'pool', 'Lobby fountain': 'fountain', 'Fitness room': 'gym', 'Hotel restaurant': 'restaurant', 'Realtors’ conference': 'conference' };

function play(level, opts = {}) {
  const good = (opts.profile || 'good') === 'good';
  const g = open('hotel', opts.query || '', opts); const log = []; const pick = Object.assign({}, good ? BEST : WORST, opts.pick || {}); const S = () => g.S();
  const f2 = x => isFinite(x) ? x.toFixed(2) : 'NA';
  const fill = (bind, v) => { const el = g.q(`[data-bind="${bind}"]`); if (el) g.type(el, opts.text && opts.text[bind] || v); };
  if (g.q('#ic-who')) g.type('#ic-who', opts.who || 'Test Student');
  g.act('level', { v: level });
  ['m1', 'm2', 'm3'].forEach(id => { if (g.has('mail', { id })) g.act('mail', { id }); });
  answerTraps(g, pick, log);
  g.act('open', { id: 'forms' });
  const def = good ? { required: ['pneumonia'], anyOf: ['ua', 'cx'], min: 1, arrive: 2, leave: 14 } : { required: ['pneumonia', 'ua'], anyOf: [], min: 0, arrive: 0, leave: 30 };
  def.required.forEach(s => g.check(`[data-def="required"][value="${s}"]`)); def.anyOf.forEach(s => g.check(`[data-def="anyOf"][value="${s}"]`));
  g.select('#minAny', String(def.min));
  const opt = (sel, v) => { const el = g.q(sel); if (!el) return; const o = [...el.options].map(x => x.value); g.select(el, o.includes(String(v)) ? String(v) : o[o.length - 1]); };
  opt('#minArrive', def.arrive); opt('#maxLeave', def.leave);
  g.act('lockdef'); assert(S().defApplied, 'definition locked');
  answerTraps(g, pick, log);
  g.act('open', { id: 'phone' }); g.act('callstart'); const askText = g.q('.asks').textContent; g.act('callq', { v: good ? 'open' : 'lead' });
  if (g.has('callg', { v: 'yes' })) g.act('callg', { v: good ? 'yes' : 'no' });
  answerTraps(g, pick, log);
  g.act('open', { id: 'lab' });
  (good ? ['spa', 'hotwater', 'showers', 'tower', 'fountain'] : ['tap1', 'ice']).forEach(k => { const b = g.q(`[data-site="${k}"]`); if (b) g.check(b); });
  g.act('sendenv'); assert(S().env.sent, 'sampling plan sent');
  answerTraps(g, pick, log);
  g.act('open', { id: 'graph' });
  g.act('binw', { w: good ? 2 : 14 });
  g.check(`input[name="shape"][value="${good ? 'continuous' : 'point'}"]`); g.check(`input[name="meaning"][value="${good ? 'ongoing' : 'over'}"]`);
  g.act('readcurve'); assert(S().curve.readDone, 'curve read');
  answerTraps(g, pick, log);
  g.act('open', { id: 'lab' }); if (g.has('labseen')) g.act('labseen');
  answerTraps(g, pick, log);
  g.act('open', { id: 'tables' });
  const m = g.text().match(/(\d+) of (\d+) cases used the pool \(a = (\d+), c = (\d+)\); (\d+) of (\d+) controls did \(b = (\d+), d = (\d+)\)/);
  assert(m, 'pool row counts shown: ' + g.text().slice(0, 300));
  const a = +m[3], c = +m[4], b = +m[7], d = +m[8];
  const o = or(a, b, c, d), w = woolf(a, b, c, d);
  const doHand = right => { if (right) { fill('tab.pc', (a / (a + c) * 100).toFixed(1)); fill('tab.pk', (b / (b + d) * 100).toFixed(1)); fill('tab.or', f2(o)); fill('tab.lo', f2(w.lo)); fill('tab.hi', f2(w.hi)); } else { fill('tab.pc', '0.5'); fill('tab.pk', '0.3'); fill('tab.or', f2(1 / o)); fill('tab.lo', '1'); fill('tab.hi', '2'); } g.act('checkhand'); };
  doHand(good); let k = 0; while (!S().tab.done && k++ < 3) doHand(true);
  assert(S().tab.done, 'pool row accepted');
  g.select('[data-bind="tab.vehicle"]', good ? 'spa' : 'pool');
  if (level !== 'ug') g.qa('.artable tbody tr').forEach(tr => {
    const key = EXKEY[tr.querySelector('th').textContent.trim()]; const cells = [...tr.querySelectorAll('td')].map(t => t.textContent.trim());
    const mm = cells[cells.length - 1].match(/([\d.]+) to ([\d.∞]+)/); if (!mm || !key) return;
    const lo = +mm[1], hi = mm[2] === '∞' ? Infinity : +mm[2];
    if (good ? (lo > 1 || hi < 1) : key === 'gym') g.check(`[data-excl="${key}"]`);
  });
  g.check(`input[name="mean"][value="${good ? 'odds' : 'chance'}"]`);
  g.act('readtab'); assert(S().tab.read, 'table read');
  answerTraps(g, pick, log);
  g.act('open', { id: 'tables' });
  if (level === 'epi') { g.select('[data-bind="strat.by"]', good ? 'spa' : 'gym'); g.act('stratby'); if (!S().strat.byOk) { g.select('[data-bind="strat.by"]', 'spa'); g.act('stratby'); } }
  const tabs = g.qa('section.food table.lab').filter(t => /Used the pool/.test(t.textContent));
  assert(tabs.length === 2, 'two pool strata');
  const cells = t => [...t.querySelectorAll('td.mono')].map(x => +x.textContent);
  const s1 = cells(tabs[0]), s0 = cells(tabs[1]);
  const o1 = or(...s1), o0 = or(...s0), mh = mhOR([s1, s0]);
  fill('strat.or1', f2(o1)); fill('strat.or0', f2(o0)); fill('strat.mh', f2(mh)); g.act('checkstrat');
  if (!S().strat.tablesOk && opts.debug) console.log('STRATA', S().seed, S().strat.msg, s1, s0, o1, o0, mh);
  assert(S().strat.tablesOk, 'pool strata accepted');
  g.check(`input[name="interp"][value="${good ? (mh >= 1.25 ? 'partial' : 'notind') : 'both'}"]`); g.act('interp');
  if (level === 'epi') {
    const wt = g.qa('section.food table.lab').filter(t => /Used the spa/.test(t.textContent)).slice(-3);
    assert(wt.length === 3, 'three week tables');
    const st = wt.map(cells); const mhw = mhOR(st);
    fill('match.mh', f2(mhw)); g.act('checkmatch');
    if (!S().match.ok) { log.push('match check failed: ' + JSON.stringify(st) + ' ' + mhw); }
    assert(S().match.ok, 'matched OR accepted');
    const crude = or(s1[0] + s0[0] + 0, 0, 0, 0); // not used; the page states the crude value
    const cm = g.text().match(/The crude spa odds ratio is (\d+(?:\.\d+)?)/);
    const right = cm && mhw > +cm[1] ? 'toward1' : 'away';
    g.check(`input[name="matchi"][value="${good ? right : 'crude'}"]`); g.act('matchinterp');
  }
  answerTraps(g, pick, log);
  if (opts.debug) console.log('clock before env read', S().clock, S().delay, 'sent', S().env.sentAt);
  g.act('open', { id: 'lab' });
  if (good && g.has('envwait')) g.act('envwait');
  if (g.has('envread', { v: 'none' })) g.act('envread', { v: 'none' });
  else if (g.q('input[name="envread"]')) { g.check(`input[name="envread"][value="${good ? 'consistent' : 'proof'}"]`); g.act('envread'); }
  g.act('open', { id: 'brief' });
  (good ? ['spa', 'notify', 'clinicians', 'wmp'] : ['pool', 'hotel', 'abx', 'boil']).forEach(k => { const b = g.q(`[data-rec="${k}"]`); if (b) g.check(b); });
  if (level === 'mha') (good ? ['envlab', 'seq', 'inspect', 'notify'] : ['abx', 'closure', 'uatest']).forEach(k => g.check(`[data-bud="${k}"]`));
  fill('brief.bottom', good ? 'The spa is the source. Close and drain the spa now and keep it closed until it is cleaned, disinfected and retested.' : 'The pool may be involved, so people should be careful.');
  if (level === 'epi') fill('brief.limits', good ? 'Controls were matched on week of stay, so the crude odds ratio is biased toward 1. Proxy interviews for very sick cases and recall weeks after a stay can misclassify exposure, and few cases make the estimates unstable.' : 'People might not remember everything they did at the hotel during their stay there.');
  g.act('sendbrief'); assert(S().brief.sent, 'briefing sent: ' + (g.q('#toast') || {}).textContent);
  g.act('mail', { id: 'm8' }); g.check(`input[name="push"][value="${good ? 'a' : 'c'}"]`); g.act('push');
  answerTraps(g, pick, log);
  g.act('mail', { id: 'm9' }); g.act('open', { id: 'debrief' });
  return { g, score: S().result ? S().result.score : null, log, askText, S: S() };
}
module.exports = { play };
