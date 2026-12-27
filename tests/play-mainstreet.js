// Plays Main Street start to finish through its own buttons and fields. Numbers come from what the page shows.
const { open } = require('./harness');
const { or, woolf, mhOR, answerTraps, assert } = require('./play-util');
const BEST = { theory: 'log', list: 'random', lab: 'wgs', reporter: 'holding', dup: 'match', privacy: 'notice', wait: 'close', colleague: 'check' };
const WORST = { theory: 'lead', list: 'regulars', lab: 'stool', reporter: 'confirm', dup: 'add', privacy: 'share', wait: 'wait', colleague: 'agree' };
const EXKEY = { 'Salad bar': 'bar', 'Lettuce (any dish)': 'lettuce', 'Hamburger': 'burger', 'Tap water or ice': 'water', 'Coffee': 'coffee', 'Dessert': 'dessert' };

function play(level, opts = {}) {
  const good = (opts.profile || 'good') === 'good';
  const g = open('mainstreet', opts.query || '', opts); const log = []; const pick = Object.assign({}, good ? BEST : WORST, opts.pick || {}); const S = () => g.S();
  const f2 = x => isFinite(x) ? x.toFixed(2) : 'NA';
  const fill = (bind, v) => { const el = g.q(`[data-bind="${bind}"]`); if (el) g.type(el, opts.text && opts.text[bind] || v); };
  if (g.q('#ic-who')) g.type('#ic-who', opts.who || 'Test Student');
  g.act('level', { v: level });
  ['m1', 'm2', 'm3'].forEach(id => { if (g.has('mail', { id })) g.act('mail', { id }); });
  answerTraps(g, pick, log);
  g.act('open', { id: 'forms' });
  const def = good ? { required: ['diarrhea'], anyOf: ['fever', 'cramps', 'vomiting', 'bloody', 'cx'], min: 1, hours: 72, excl: true } : { required: ['diarrhea', 'bloody'], anyOf: [], min: 0, hours: 168, excl: false };
  def.required.forEach(s => { const b = g.q(`[data-def="required"][value="${s}"]`); if (b) g.check(b); });
  def.anyOf.forEach(s => { const b = g.q(`[data-def="anyOf"][value="${s}"]`); if (b) g.check(b); });
  g.select('#minAny', String(def.min));
  const hs = g.q('#maxHours'); const ho = [...hs.options].map(x => x.value); g.select(hs, ho.includes(String(def.hours)) ? String(def.hours) : ho[ho.length - 1]);
  if (def.excl) g.check('[data-defflag="exclOther"]');
  g.act('lockdef'); assert(S().defApplied, 'definition locked');
  answerTraps(g, pick, log);
  g.act('open', { id: 'phone' }); g.act('callstart'); const askText = g.q('.asks').textContent; g.act('callq', { v: good ? 'open' : 'lead' });
  if (g.has('callg', { v: 'yes' })) g.act('callg', { v: good ? 'yes' : 'no' });
  if (!good || opts.earlyCall) { g.act('open', { id: 'phone' }); g.act('lestart'); g.check(`input[name="lesay"][value="${good ? 'facts' : 'accuse'}"]`); g.act('lecall'); }
  answerTraps(g, pick, log);
  g.act('open', { id: 'lab' });
  (good ? ['suppliers', 'workers', 'foods'] : ['water', 'temps']).forEach(k => { const b = g.q(`[data-site="${k}"]`); if (b) g.check(b); });
  g.act('sendenv'); assert(S().env.sent, 'field checks sent');
  answerTraps(g, pick, log);
  g.act('open', { id: 'graph' }); g.act('binw', { w: good ? 1 : 7 });
  g.check(`input[name="shape"][value="${good ? 'two' : 'point'}"]`); g.check(`input[name="meaning"][value="${good ? 'again' : 'over'}"]`);
  g.act('readcurve'); assert(S().curve.readDone, 'curve read');
  answerTraps(g, pick, log);
  g.act('open', { id: 'lab' }); if (g.has('labseen')) g.act('labseen');
  answerTraps(g, pick, log);
  g.act('open', { id: 'tables' });
  const m = g.text().match(/a = (\d+), c = (\d+)\)[^(]*\(b = (\d+), d = (\d+)\)/);
  assert(m, 'lettuce row counts shown');
  const [a, c, b, d] = m.slice(1).map(Number); const o = or(a, b, c, d), w = woolf(a, b, c, d);
  const doHand = right => { if (right) { fill('tab.pc', (a / (a + c) * 100).toFixed(1)); fill('tab.pk', (b / (b + d) * 100).toFixed(1)); fill('tab.or', f2(o)); fill('tab.lo', f2(w.lo)); fill('tab.hi', f2(w.hi)); } else { fill('tab.pc', '0.5'); fill('tab.pk', '0.3'); fill('tab.or', f2(1 / o)); fill('tab.lo', '1'); fill('tab.hi', '2'); } g.act('checkhand'); };
  doHand(good); let k = 0; while (!S().tab.done && k++ < 3) doHand(true);
  assert(S().tab.done, 'lettuce row accepted');
  g.select('[data-bind="tab.vehicle"]', good ? 'bar' : 'lettuce');
  if (level !== 'ug') g.qa('.artable tbody tr').forEach(tr => {
    const key = EXKEY[tr.querySelector('th').textContent.trim()]; const cells = [...tr.querySelectorAll('td')].map(t => t.textContent.trim());
    const mm = cells[cells.length - 1].match(/([\d.]+) to ([\d.∞]+)/); if (!mm || !key) return;
    const lo = +mm[1], hi = mm[2] === '∞' ? Infinity : +mm[2];
    if (good ? (lo > 1 || hi < 1) : key === 'coffee') g.check(`[data-excl="${key}"]`);
  });
  g.check(`input[name="mean"][value="${good ? 'odds' : 'chance'}"]`);
  g.act('readtab'); assert(S().tab.read, 'table read: ' + (g.q('#toast') || {}).textContent);
  answerTraps(g, pick, log);
  g.act('open', { id: 'tables' });
  if (level === 'epi') { g.select('[data-bind="strat.by"]', good ? 'bar' : 'coffee'); g.act('stratby'); if (!S().strat.byOk) { g.select('[data-bind="strat.by"]', 'bar'); g.act('stratby'); } }
  const tabs = g.qa('section.food table.lab').filter(t => /Ate lettuce/.test(t.textContent));
  assert(tabs.length === 2, 'two lettuce strata');
  const cells = t => [...t.querySelectorAll('td.mono')].map(x => +x.textContent);
  const s1 = cells(tabs[0]), s0 = cells(tabs[1]); const o1 = or(...s1), o0 = or(...s0), mh = mhOR([s1, s0]);
  fill('strat.or1', f2(o1)); fill('strat.or0', f2(o0)); fill('strat.mh', f2(mh)); g.act('checkstrat');
  if (!S().strat.tablesOk && opts.debug) console.log('STRATA', S().seed, S().strat.msg, s1, s0);
  assert(S().strat.tablesOk, 'lettuce strata accepted');
  g.check(`input[name="interp"][value="${good ? (mh >= 1.25 ? 'partial' : 'notind') : 'both'}"]`); g.act('interp');
  answerTraps(g, pick, log);
  g.act('open', { id: 'lab' });
  if (good && g.has('envwait')) g.act('envwait');
  if (g.has('envread', { v: 'none' })) g.act('envread', { v: 'none' });
  else if (g.q('input[name="envread"]')) { g.check(`input[name="envread"][value="${good ? 'nofit' : 'workers'}"]`); g.act('envread'); }
  g.act('open', { id: 'lab' }); if (g.has('wgsseen')) g.act('wgsseen');
  answerTraps(g, pick, log);
  if (good) { g.act('open', { id: 'phone' }); if (g.has('lestart')) { g.act('lestart'); g.check('input[name="lesay"][value="facts"]'); g.act('lecall'); } }
  answerTraps(g, pick, log);
  g.act('open', { id: 'brief' });
  (good ? ['bars', 'clinicians', 'workers', 'public', 'watch'] : ['closeall', 'boil', 'abx', 'blame']).forEach(k => { const b = g.q(`[data-rec="${k}"]`); if (b) g.check(b); });
  if (level === 'mha') (good ? ['wgs', 'trace', 'inspect', 'notice', 'liaison'] : ['security', 'closure', 'stool']).forEach(k => g.check(`[data-bud="${k}"]`));
  if (g.q('input[name="verdict"]')) g.check(`input[name="verdict"][value="${good ? 'possible' : 'handlers'}"]`);
  fill('brief.defense', good ? 'One strain turned up at ten unrelated restaurants with no shared supplier, the workers got sick on the same day as their customers or later, and there were two separate waves days apart. We can’t rule out deliberate contamination; matching food samples to a supplier would change my mind.' : 'Probably the food workers again, like the first time. They handled the salad bars at the restaurants.');
  fill('brief.bottom', good ? 'Keep the salad bars closed and throw out what was on them; anyone with diarrhea and fever should see a doctor.' : 'Restaurants should be careful this week.');
  if (level === 'epi') fill('brief.limits', good ? 'Controls came from people who ate out in town, and recall of what people ate a week earlier is weak, which could bias the odds ratio toward 1. Few cases at some restaurants make the estimates unstable, and the second wave may be undercounted.' : 'People forget what they ate at a restaurant a week later, so some answers are guesses.');
  g.act('sendbrief'); assert(S().brief.sent, 'briefing sent: ' + (g.q('#toast') || {}).textContent);
  g.act('mail', { id: 'm8' }); g.check(`input[name="push"][value="${good ? 'a' : 'c'}"]`); g.act('push');
  answerTraps(g, pick, log);
  g.act('mail', { id: 'm9' }); g.act('open', { id: 'debrief' });
  return { g, score: S().result ? S().result.score : null, log, askText, S: S() };
}
module.exports = { play };
