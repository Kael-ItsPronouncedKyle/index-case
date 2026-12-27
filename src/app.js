(function () {
'use strict';
const KEY = 'ic-banquet-onthejob-v1';
document.documentElement.lang = document.documentElement.lang || 'en';
const FOODS = [['potato', 'Potato salad'], ['slaw', 'Coleslaw'], ['chicken', 'Chicken'], ['hotdog', 'Hot dogs'], ['brownie', 'Brownies'], ['lemonade', 'Lemonade']];
const SYMS = ['diarrhea', 'cramps', 'fever', 'nausea', 'vomiting', 'headache', 'bloody'];
const SYM_SHORT = { diarrhea: 'D', cramps: 'Cr', fever: 'F', nausea: 'N', vomiting: 'V', headache: 'H', bloody: 'BS' };
const BIN = 6, NBINS = 12;
// Case-clock day 0 is the Wednesday after the banquet (the meal is on Saturday, day -4). Every onset in the
// dataset (up to 96 hours) is over before the case opens on Thursday, so the line list never shows the future.
const DAYS = ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);

function fresh(seed) {
  return {
    v: 4, seed: seed || IC.Link.seed('banquet', 'banquet-2026'), level: null, mha: false, dec: {}, chased: null, app: 'mail', mailOpen: 'm1', read: {},
    def: { required: [], anyOf: [], minAnyOf: 0, windowHours: 0 },
    defApplied: false, defStats: null, defLockedAt: 0, defRevised: false,
    call: { step: 0, open: null, garcia: null },
    garciaAdded: false, dupInData: false,
    curve: { bin: 0, shape: '', median: '', readDone: false, msg: '' },
    ll: { filters: {}, hours: false },
    tab: { lo: '', hi: '', ar1: '', ar0: '', rr: '', tries: 0, done: false, msg: '', vehicle: '', excl: {}, read: false, rmsg: '' },
    strat: { by: '', byWrong: 0, bymsg: '', rr1: '', rr0: '', mh: '', interp: '', tries: 0, tablesOk: false, done: false, msg: '' },
    labSeen: false,
    brief: { recs: {}, budget: {}, text: '', bottom: '', limits: '', sent: false, sentAt: 0, push: '', done: false },
    clock: 1 * 1440 + 8 * 60 + 12, delay: 0,
    calcOpen: false, calcExpr: '', scored: false,
    pts: { def: 0, curve: 0, shape: 0, median: 0, hand: 0, vehicle: 0, excl: 0, strat: 0, interp: 0, open: 0, garcia: 0, recs: 0, bottom: 0, push: 0, late: 0, budget: 0, lim: 0 }
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(IC.Who.runKey(KEY)) || 'null'); } catch (e) { S = null; }
if (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.S) S = window.claude.hot.data.S;
if (!S || S.v !== 4) S = fresh();
// A link that sets the level starts a new run if the saved one is at another level (finished runs stay in the record).
if (IC.Link.level && S.level && S.level !== IC.Link.level) S = fresh();
if (window.claude && window.claude.hot && window.claude.hot.snapshot) { try { window.claude.hot.snapshot(() => ({ S })); } catch (e) {} }

let D;
function build() {
  D = IC.buildBanquet(S.seed);
  D.people.forEach(p => { p.isCase = 0; p.chicken0 = p.chicken; });
  D.callee = D.people.filter(p => p.clinic).sort((a, b) => a.onset - b.onset)[0];
  const r = IC.prng(IC.hashSeed(S.seed + '-nr'));
  const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  const pool = D.people.filter(p => !p.garcia && !p.clinic && p !== D.callee);
  D.nonresp = new Set(pick(pool.filter(p => p.infected), 22).concat(pick(pool.filter(p => !p.infected), 13)).map(p => p.id));
  // recall bias: the leading question pushes the parent's chicken theory, and sick people who never ate chicken
  // later "remember" it: two from the volunteers' calls, plus the person on the phone if they hadn't had any
  D.biasIds = new Set(pick(pool.filter(p => p.infected && !p.chicken && p.sym.diarrhea), 2).concat(D.callee.chicken ? [] : [D.callee]).map(p => p.id));
  // a younger brother who got sick at home: never at the banquet, no food history
  const bro = D.people.find(p => p.infected && p.role === 'player' && !p.garcia && p !== D.callee) || D.people[0];
  D.bro = bro;
  D.sib = { id: 121, first: 'Eli', last: bro.last, role: 'not at banquet', age: 9, sex: 'M', infected: 1, sib: 1, onset: 44, potato: 0, slaw: 0, chicken: 0, chicken0: 0, hotdog: 0, brownie: 0, lemonade: 0,
    sym: { diarrhea: 1, cramps: 1, fever: 0, nausea: 0, vomiting: 0, headache: 0, bloody: 0 }, anySymptom: 1, isCase: 0 };
  syncData();
}
function syncData() {
  D.people.forEach(p => { p.chicken = (S.call.open === false && D.biasIds.has(p.id)) ? 1 : p.chicken0; });
  if (S.defApplied) { IC.applyDefinition(D.people, S.def); D.sib.isCase = IC.isCase(D.sib, S.def) ? 1 : 0; }
  else { D.people.forEach(p => { p.isCase = 0; }); D.sib.isCase = 0; }
}
function pop() {
  let P = D.people.filter(p => S.garciaAdded || !p.garcia);
  if (S.level === 'epi' && S.chased !== true) P = P.filter(p => !D.nonresp.has(p.id));
  if (S.dupInData) P = P.concat([D.sib]);
  return P;
}
const LV = () => S.level || 'mph';
const isU = () => LV() === 'ug', isE = () => LV() === 'epi';
function hint(t) { return isE() ? '' : t; }
build();
function save() { try { localStorage.setItem(IC.Who.runKey(KEY, S.student), JSON.stringify(S)); } catch (e) {} }
function visible() { return pop(); }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3200); }
function fmtClock(m) { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60; const hh = ((h + 11) % 12) + 1; return DAYS[d % 7] + ' ' + hh + ':' + String(mi).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
function caseDay(m) { return Math.floor(m / 1440) + 1; }
function onsetClock(h) { return fmtClock(3 * 1440 + 18 * 60 + h * 60).replace(':00 ', ' '); }
function advance(to) { if (to > S.clock) S.clock = to; }
const at = (d, h, m) => d * 1440 + h * 60 + m;
const now = () => S.clock + (S.delay || 0);
const DUE = at(2, 12, 0);
function shuffled(arr, salt) { const r = IC.prng(IC.hashSeed(S.seed + '-' + salt)); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- truth from the engine ---------- */
function truthFood(key) { const t = IC.twoByTwo(pop(), key); const r = IC.riskRatio(t); return { t, ar1: r.arE * 100, ar0: r.arU * 100, rr: r.rr, lo: r.lo, hi: r.hi }; }
function testBasedCI(t, rr) { const x = IC.chiSquare(t).x2; const z = Math.sqrt(x); return { lo: Math.pow(rr, 1 - 1.96 / z), hi: Math.pow(rr, 1 + 1.96 / z) }; }
function truthStrat(by) { return IC.stratified(pop(), 'slaw', by || 'potato'); }
function adjCI() { return IC.mhRRci(truthStrat().strata); }
function stratCat() { return IC.confounding(adjCI()); }
// When the adjusted ratio is raised but its interval includes 1, both careful readings are right.
function confRight(ans) { const c = stratCat(); return c === 'unclear' ? ans === 'notind' || ans === 'partial' : ans === c; }
function truthCurve() { const c = IC.epiCurve(pop(), BIN); const bins = Array(NBINS).fill(0); c.bins.forEach((b, i) => { if (i < NBINS) bins[i] = b.n; }); return { bins, median: c.median, min: c.min, max: c.max, n: c.n }; }
function num(v) { if (v === null || v === undefined) return NaN; const s = String(v).replace('%', '').trim(); return s === '' ? NaN : Number(s); }
function closeAR(v, truth) { return Math.abs(num(v) - truth) <= 0.151; }
function closeRR(v, truth) { if (!isFinite(truth)) return IC.Link.isNA(v); return Math.abs(num(v) - truth) <= Math.max(0.011, 0.01 * truth); }

/* ---------- tasks ---------- */
function tasks() {
  const t1 = S.read.m1 && S.read.m2;
  return [
    ['Read the clinic voicemail and the supervisor email', !!t1, 'mail'],
    ['Write a case definition before any calls', S.defApplied, 'forms'],
    ...(isE() ? [['Decide what to do about survey non-responders', !!S.dec.nonresp, 'mail']] : []),
    ['Interview someone who got sick', S.call.step >= 3, 'phone'],
    ['Plot and read the epi curve', S.curve.readDone, 'graph'],
    ['Check the lab results', S.labSeen, 'lab'],
    ['Read the food-specific attack rate table', S.tab.read, 'tables'],
    [isU() ? 'Is coleslaw confounded?' : 'Check for confounding', S.strat.done, 'tables'],
    ['Brief the health officer by Fri noon', S.brief.done, 'brief']
  ];
}
function allDone() { return tasks().every(t => t[1]); }
/* ---------- traps: plausible calls and emails with delayed costs ---------- */
const LEVEL_NAMES = { ug: 'Undergraduate', mph: 'MPH', mha: 'MHA', epi: 'Epidemiology major' };
function traps() {
  const sl = S.tab.read ? truthFood('slaw') : null;
  const slawLine = sl ? `Coleslaw has a risk ratio of ${f2(sl.rr)}${!isU() && sl.lo > 1 ? ' and the confidence interval doesn’t cross 1' : ', which is a lot for a side dish'}.` : 'Coleslaw looks high too.';
  return [
    { id: 'theory', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 7, 58), from: 'Parent of a player', av: '#8A5A2B', ini: 'PP', subj: 'It was the chicken',
      body: [isU() ? 'Everyone knows it was the chicken. Mine was pink in the middle and my whole family got sick. Shouldn’t everyone get tested for E. coli?' : 'My chicken was pink in the middle, and three of us who ate it are sick. Shouldn’t everyone get tested for E. coli?'],
      opts: [['call', 'Call the caterer this morning and ask how the chicken was cooked', 0, 120, 'You spent two hours on one parent’s theory and the caterer got defensive. Locking onto the first story you hear is the most common way an investigation goes off track.'],
        ['log', 'Thank them and note the chicken as a lead', 2, 0, 'One person’s theory is a lead, not a finding. Logging it and keeping interviews neutral protects the rest of your data.'],
        ['doc', 'Tell them to ask their doctor for an E. coli test so the family knows for sure', 1, 0, 'Kind, but it sends the family off on a guess. Stool cultures from ill people are already going through the clinic.']] },
    { id: 'list', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 8, 5), from: 'League president', av: '#1F5FA8', ini: 'LP', subj: 'Want just the sick ones?',
      body: ['I can also make you a shorter list of just the 30 or so families who say they got sick. Would that be easier than all 120?'],
      opts: [['sick', 'Yes, a list of just the sick families would save us a lot of time', 0, 180, 'A list of only sick people has no comparison group. You can’t compute attack rates without the people who stayed well, so you lost three hours asking again.'],
        ['all', 'No thanks, I need all 120', 2, 0, 'Right. The well attendees are your denominator and your comparison group.']] },
    { id: 'lab', lv: ['mph', 'epi'], when: () => true, t: at(1, 9, 10), from: 'State lab', av: '#7A2E22', ini: 'SL', subj: 'Anything else to test?',
      body: ['We have capacity this week. Do you want us to run anything beyond the clinic stool cultures?'],
      opts: [['panel', 'Run a full GI and viral panel on everyone who comes in, so nothing gets missed', 0, 120, 'A broad panel on everyone burns lab time and two hours of your clock. Diarrhea, fever and cramps the day after a meal point to bacterial culture from ill people.'],
        ['target', 'Keep culturing the sick, and hold any leftover food for us', 2, 0, 'Right specimens from the right people, plus the food if any is left.'],
        ['wait', 'Hold off until we know which food it was, so the testing is targeted', 0, 0, 'Waiting means specimens get collected late, after people recover, and the yield drops.']] },
    { id: 'nonresp', lv: ['epi'], when: () => S.defApplied, t: at(1, 11, 2), from: 'League president', av: '#1F5FA8', ini: 'LP', subj: 'Survey: 85 of 120 answered', gate: true,
      body: ['Our volunteers reached 85 families for the food survey. The other 35 didn’t pick up. Want their numbers, or is 85 enough?'],
      opts: [['chase', 'Send the numbers. We’ll call the other 35', 2, 60, 'You traded an hour for a complete cohort. The non-responders were more likely to be sick, so the 85 alone would have shifted your attack rates and risk ratios.'],
        ['enough', '85 is a good response rate. We’ll analyze what we have', 0, 0, 'The 35 who didn’t answer were more likely to be ill. Your attack rates and risk ratios came from a biased sample, and your limitations section had to say which way that pushed them.']] },
    { id: 'reporter', lv: ['ug', 'mph', 'epi'], when: () => S.call.step >= 3, t: at(1, 19, 5), from: 'Local news reporter', av: '#4B5563', ini: 'NR', subj: 'Quote by 5 tomorrow?', w: 2,
      body: [isU() ? 'Parents are telling me the caterer poisoned the kids. Can you confirm it was the caterer? We go live at 5.' : 'We’re running a story on the banquet illnesses tomorrow at 5. Can you confirm the caterer is responsible?'],
      opts: [['confirm', 'Yes, the caterer is the focus of our investigation', 0, 0, 'Some of the food was potluck. Naming a source before the analysis holds up costs trust, and you may have to take it back on air.'],
        ['nocomment', 'We can’t comment on an open investigation, and we’d ask you not to name any business until we’re done', 1, 0, 'Safe for you, but parents get their information from rumors instead. Silence costs trust too.'],
        ['holding', 'We’re looking into illness after Saturday’s banquet. Sick? Stay home and don’t handle food. Update Friday.', 2, 0, 'A short holding statement (what you know, what people should do, when you’ll say more) keeps trust without saying more than the evidence shows.']] },
    { id: 'dup', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(1, 19, 40), from: 'County clinic', av: '#3F7A6E', ini: 'CN', subj: 'One more case',
      body: [`New patient this afternoon: a 9-year-old, Eli ${D.bro.last}, with diarrhea and cramps since Monday afternoon. He wasn’t at the banquet. His older brother, #${D.bro.id}, was one of the sick kids, and Eli helped clean up after him.`],
      opts: [['add', 'Add him to the line list. He’s sick and tied to the banquet', 0, 0, 'Eli wasn’t at the banquet, so he isn’t part of the cohort. He’s a secondary case. Counting him put a sick person with no banquet food in your “didn’t eat” rows and pulled the risk ratios toward 1.'],
        ['secondary', 'Log him separately. He wasn’t at the banquet', 2, 0, 'Right. Secondary cases get flagged separately so they don’t distort the curve or the food tables, and they tell you about spread at home.']] },
    { id: 'privacy', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(2, 7, 30), from: 'League president', av: '#1F5FA8', ini: 'LP', subj: 'Send the list to parents?', w: 2, critical: 'share',
      body: ['Parents keep asking who else got sick. Can I email your line list to all the families so they know?'],
      opts: [['share', 'Sure, as long as it only goes to families who were there', 0, 0, 'The line list holds names, ages and symptoms. Sharing it breaks confidentiality, and families stop being honest with you. In a real health department this is a serious breach.'],
        ['advice', 'No, but I’ll write a short note for families', 2, 0, 'Share the protective information, never the people.']] },
    { id: 'wait', lv: ['mph', 'epi'], when: () => S.labSeen, t: at(2, 9, 15), from: 'Supervisor', av: '#6B5BA8', ini: 'SV', subj: 'Wait for sequencing?',
      body: ['The lab says sequencing will take another week. Should we hold any advice to the league until then?'],
      opts: [['wait', 'Yes. Let’s not tell the league anything we might have to take back later', 0, 0, 'Saturday’s concession stand comes before the sequencing. The epidemiology and the culture are already enough to act on.'],
        ['act', 'No, advise them now', 2, 0, 'Right. You act on good epidemiologic evidence; lab detail can confirm later.']] },
    { id: 'colleague', lv: ['mph', 'epi'], when: () => S.tab.read, t: at(2, 9, 58), from: isE() ? 'Supervisor' : 'Coworker', av: isE() ? '#6B5BA8' : '#0E6E80', ini: isE() ? 'SV' : 'CW', subj: sl && sl.lo > 1 ? 'Coleslaw is significant too' : 'Coleslaw looks bad too',
      body: [`Saw your attack rate table. ${slawLine} Should we tell the league to pull coleslaw on Saturday too?`],
      opts: [['pull', 'Yes. Let’s tell the league to pull coleslaw too, just to be safe', 0, 0, 'A crude ratio can come from what else people ate. Naming coleslaw before stratifying muddles the message and points the league at the wrong dish.'],
        ['hold', 'Not yet. I want to stratify first', 2, 0, 'Right. Check what else the exposed people had in common before acting on a crude number.']] }
  ].filter(t => t.lv.includes(S.level === 'mha' ? 'mph' : S.level));
}
function seenTraps() { return traps().filter(t => t.when() && t.t <= now()); }
function trapWeight(t) { return S.level === 'mha' && t.w ? t.w : 1; }
function judgeScore() {
  const ts = seenTraps(); let got = 0, max = 0;
  ts.forEach(t => { const w = trapWeight(t); max += 2 * w; const o = t.opts.find(x => x[0] === S.dec[t.id]); if (o) got += o[2] * w; });
  return max ? Math.round(got / max * 20) : 20;
}
function trapHTML(t) {
  const chosen = t.opts.find(o => o[0] === S.dec[t.id]);
  if (chosen) {
    const fb = isU() ? `<div class="note ${chosen[2] === 2 ? 'good' : 'warn'}">${esc(chosen[4])}</div>` : '';
    return `<div class="note"><span class="eyebrow">You replied</span><br>${esc(chosen[1])}</div>${fb}`;
  }
  const sel = (S.trapSel || {})[t.id];
  return `<fieldset><legend>Reply</legend><div style="display:grid;gap:8px">${shuffled(t.opts, t.id).map(o => `<label class="opt"><input type="radio" name="trap-${t.id}" value="${o[0]}" data-trap="${t.id}" ${sel === o[0] ? 'checked' : ''}><span>${esc(o[1])}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="trap" data-id="${t.id}">Send reply</button></div></fieldset>`;
}
function sendTrap(id) {
  const t = traps().find(x => x.id === id); const sel = (S.trapSel || {})[id];
  if (!t || !sel) { toast('Pick a reply first.'); return; }
  const o = t.opts.find(x => x[0] === sel); S.dec[id] = sel;
  if (o[3]) S.delay = (S.delay || 0) + o[3];
  if (id === 'nonresp') { S.chased = sel === 'chase'; }
  if (id === 'dup' && sel === 'add' && !S.curve.readDone) S.dupInData = true;
  toast(o[3] ? 'Sent. That took ' + (o[3] >= 120 ? Math.round(o[3] / 60) + ' hours' : o[3] + ' minutes') + ' of your clock.' : 'Sent');
  render();
}

function rubricGroups(lv) {
  const g = [
    ['Case definition', 'how well your definition picks out the people who were really infected'],
    ['Descriptive epidemiology', 'the bin width, pattern and incubation reading on your epi curve'],
    ['Measures of association', 'your hand-checked attack rates and risk ratio, and the source you pick' + (lv === 'ug' ? '' : ', plus which confidence intervals exclude 1')],
    ['Confounding', 'your stratified tables and what you conclude from them' + (lv === 'ug' ? '' : ', including the Mantel-Haenszel ratio')],
    ['Interviewing and communication', 'how you ask questions on the phone, the recommendations in your briefing, your reply to pushback, and getting it in by the deadline'],
    ['Field judgment', 'how you handle the mail and calls that come in along the way']
  ];
  if (lv === 'mha') g.push(['Resources', 'your budget request']);
  return g;
}
const RUBRIC_BREACH = 'Agreeing to send out the names and symptoms of sick people is a confidentiality breach.';
const WRITTEN_NOTE = IC.Written.NOTE + (IC.Link.level ? '' : ' The list shows the MPH level. Undergraduate skips the confidence intervals and the adjusted ratio, MHA adds a budget part, and the Epidemiology major level adds a limitations section for your instructor to read.');
function viewStart() {
  const lv = [['ug', 'Undergraduate', 'Clean data, fewer traps, feedback after each step, formula cards.'],
    ['mph', 'MPH', 'All the traps, a household case, confidence intervals and Mantel-Haenszel. Some feedback as you go, the full review at the end.'],
    ['mha', 'MHA', 'The MPH analysis plus a budget request, with more weight on media, privacy and proportionate control steps.'],
    ['epi', 'Epidemiology major', 'Non-response that isn’t random, no hints, you choose what to stratify by, and you write the limitations.']];
  const tries = attempts(); const runsAt = k => (tries[k] || []).length;
  const shown = lv.filter(([k]) => !IC.Link.level || k === IC.Link.level);
  return win('Case assignments · Epidemiology Program', '', `<div class="wbody">
    <div class="folder" style="max-width:760px"><span class="eyebrow">Case 01 · BNQ-01</span><h1 style="font-size:30px;margin:8px 0 6px">The Banquet</h1><p style="margin:0;max-width:60ch">A county clinic has nine calls about diarrhea and fever, all from people at Saturday’s youth league banquet. Your supervisor is assigning it to you.</p></div>
    ${IC.Link.startNoteHTML(IC.Link.level ? runsAt(IC.Link.level) : 0)}
    ${IC.Who.fieldHTML()}
    ${IC.Tour.startHTML('banquet')}
    <h2 style="font-size:18px">${IC.Link.level ? 'Your level' : 'Pick your level'}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${shown.map(([k, n, d]) => `<button class="opt" data-act="level" data-v="${k}"${IC.Link.triesLeft(runsAt(k)) <= 0 ? ' disabled aria-disabled="true"' : ''} style="flex-direction:column;align-items:flex-start;text-align:left;background:var(--win);color:var(--fg)"><b style="font-size:17px">${n}</b><span class="small muted">${d}</span>${tries[k] && tries[k].length ? `<span class="small muted">First score: ${scoreOf(tries[k][0])} · ${tries[k].length} ${tries[k].length === 1 ? 'attempt' : 'attempts'}</span>` : ''}</button>`).join('')}</div>
    <p class="small muted" style="margin:0">Your level stays fixed for this run. Your first score at each level is kept, even if you replay. ${IC.Link.CLOCK_NOTE}</p>
    ${IC.Link.rubricHTML(rubricGroups(IC.Link.level || 'mph'), RUBRIC_BREACH, WRITTEN_NOTE)}
    ${IC.Export.panelHTML({ compact: true })}</div>`);
}
function attempts() { try { return JSON.parse(localStorage.getItem(IC.Who.attemptsKey(KEY, S && S.student)) || '{}'); } catch (e) { return {}; } }
function recordAttempt(rec) { if (S.scored) return; const a = attempts(); (a[S.level] = a[S.level] || []).push(rec); try { localStorage.setItem(IC.Who.attemptsKey(KEY, S && S.student), JSON.stringify(a)); } catch (e) {} S.scored = true; S.result = rec; }
const scoreOf = r => (r && typeof r === 'object') ? r.score : r;

/* ---------- mail ---------- */
function mails() {
  const list = [
    { id: 'm1', from: 'County clinic', av: '#3F7A6E', ini: 'CN', t: at(0, 15, 58), subj: 'Voicemail transcript: GI calls, all from one banquet',
      body: ['Transcribed voicemail from the clinic charge nurse:', '“We’ve had nine people in or on the phone this week with diarrhea, cramps, a couple with fevers. Every one of them says they were at the youth league banquet on Saturday at the rec center. Dinner was around six. I sent stool samples on the ones who came in. The league says about 120 people were there. Can someone call me back?”'] },
    { id: 'm2', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(1, 7, 31), subj: 'Banquet GI cluster: this one is yours',
      body: ['Morning. The banquet cluster is yours. The health officer wants a briefing by Friday at noon: what made people sick, how sure we are, and what the league should do.', 'As always: write your case definition before you start calling people, so every interview gets judged the same way. The league is sending the RSVP list.'] },
    { id: 'm3', from: 'League president', av: '#1F5FA8', ini: 'LP', t: at(1, 7, 46), subj: 'RE: Banquet: attendee list', attach: 'banquet_rsvps.xlsx',
      body: ['Hi, attached is everyone who RSVP’d for Saturday, with the food survey our volunteers finished last night. A few people came without signing up, so it may not be complete.', 'Let me know what else you need.'], act: ['ll', 'Open it as a line list'] },
    { id: 'm4', from: 'State lab', av: '#7A2E22', ini: 'SL', t: at(0, 18, 2), subj: 'Specimens received: ref BNQ-01',
      body: ['Stool specimens from the county clinic are logged under outbreak reference BNQ-01. Culture results usually post in 1 to 2 days. Serotyping and sequencing take longer. Results will post to the lab portal.'] }
  ];
  if (S.call.step >= 3 && S.call.garcia === false) list.push({ id: 'm5', from: 'Field team', av: '#2E7D4F', ini: 'FT', t: at(1, 19, 50), subj: 'A family missing from the RSVP list?',
    body: ['FYI, the clinic mentioned a family of four who came to the banquet without signing up. We don’t have a name yet and can’t chase it before your briefing, so they’re not in your line list.', 'Worth asking every caller who else was there. Lists from organizers are almost never complete.'] });
  list.push({ id: 'm6', from: 'State lab', av: '#7A2E22', ini: 'SL', t: at(2, 8, 55), subj: 'Results posted: BNQ-01', body: ['Culture results for outbreak BNQ-01 are posted to the lab portal. Serotype is presumptive; sequencing will follow.'], act: ['lab', 'Open the lab portal'] });
  if (S.tab.read) list.push({ id: 'm7', from: 'League president', av: '#1F5FA8', ini: 'LP', t: at(2, 9, 52), subj: 'Saturday concession stand?',
    body: ['We have a concession stand at the fields this Saturday. Same volunteers, some of the same food, and parents usually bring dishes. Do we need to cancel? I need to tell families by Friday afternoon.'] });
  if (S.brief.sent) list.push({ id: 'm8', from: 'Health officer', av: '#B45309', ini: 'HO', t: S.brief.sentAt + 10, subj: 'RE: Banquet briefing', push: true, body: hoBody() });
  if (S.brief.done) list.push({ id: 'm9', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(5, 16, 30), subj: 'After-action review: Banquet', body: ['Your review is ready.'], act: ['debrief', 'Open the after-action review'] });
  traps().filter(t => t.when()).forEach(t => list.push(Object.assign({}, t, { trap: true })));
  const nw = Math.max(now(), S.brief.done ? at(5, 16, 30) : 0, S.brief.sent ? S.brief.sentAt + 10 : 0);
  return list.filter(m => m.t <= nw).map(m => Object.assign(m, { time: fmtClock(m.t) })).sort((a, b) => b.t - a.t);
}
function hoBody() {
  const out = [];
  if (S.brief.sentAt > DUE) out.push('This came in after noon. I had to call the league before I saw it, with what I had.');
  else out.push('Thanks, I have your briefing.');
  if (S.level === 'mha') {
    const tot = budgetTotal(); const b = S.brief.budget || {};
    if (tot > BUDGET_CAP) out.push(`On the money: you asked for ${money(tot)} and I have ${money(BUDGET_CAP)}. I cut it down myself.`);
    else out.push(`On the money: ${money(tot)} fits the emergency line.`);
    if (S.brief.recs.trace && !b.handlers) out.push('You want the potato salad traced, but you didn’t fund the food-handler interviews. Who’s doing that?');
  }
  out.push(S.brief.sentAt > DUE ? 'The league is still asking, and families brought some of these dishes: how sure are you it was the potato salad and not the coleslaw?' : 'Before I call the league: families brought some of these dishes. How sure are you it was the potato salad and not the coleslaw?');
  return out;
}

/* ---------- views ---------- */
const APPS = [
  ['mail', 'Mail', '@', '#1F5FA8'], ['forms', 'Case definition', '☰', '#6B5BA8'], ['phone', 'Phone', '☏', '#3F7A6E'],
  ['ll', 'Line list', '▦', '#2E7D4F'], ['graph', 'Epi curve', '▥', '#5A6876'], ['lab', 'Lab portal', '⚗', '#7A2E22'],
  ['tables', 'Attack rates', '⊞', '#0E6E80'], ['brief', 'Briefing', '✎', '#B45309']
];
function unread() { return mails().filter(m => !S.read[m.id]).length; }

function renderBar() {
  const u = unread();
  $('bar').innerHTML = APPS.map(([id, label, glyph, col]) =>
    `<button class="app" data-act="open" data-id="${id}" ${S.app === id ? 'aria-current="page"' : ''}><span class="ic" style="background:${col}" aria-hidden="true">${glyph}</span>${label}${id === 'mail' && u ? `<span class="badge">${u}</span>` : ''}</button>`).join('') +
    `<div class="tray">${IC.Tour.trayHTML()}<button class="trayb" data-act="calc">Calculator</button><button class="trayb" data-act="theme" aria-label="Switch light or dark">Light/dark</button><span class="clk mono">${fmtClock(now())}</span></div>`;
}
function notepadHTML() {
  const ts = tasks(); const firstOpen = ts.findIndex(t => !t[1]);
  return `<div class="notepad"><h2>Banquet</h2><ul>${ts.map((t, i) => `<li class="${t[1] ? 'done' : i === firstOpen ? 'now' : ''}"${t[1] || !t[2] ? '' : ` data-app="${t[2]}"`}>${t[1] || !t[2] ? esc(t[0]) : `<button class="npgo" data-act="open" data-id="${t[2]}">${esc(t[0])}</button>`}</li>`).join('')}</ul></div>`;
}
function renderSide() {
  $('side').innerHTML = `<div class="clockcard"><span class="eyebrow">Case clock</span><span class="eyebrow">Day ${caseDay(S.clock)}</span><span class="big">${fmtClock(now())}</span><span class="muted small" style="grid-column:1 / -1">Briefing due Fri 12:00 PM</span>${!S.brief.sent && now() > DUE ? '<span class="late small">Your briefing is late</span>' : ''}</div>` + notepadHTML() +
    `${IC.Who.lineHTML(S.student)}<button class="btn sm" data-act="restart" style="align-self:flex-start;background:transparent;color:var(--bar-fg);border-color:rgba(255,255,255,.25)">Start the case over</button>`;
  IC.Who.mobile($('side'));
}
function win(title, right, body) { return `<div class="titlebar"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="wtitle" tabindex="-1">${title}</span>${right ? `<span class="right">${right}</span>` : ''}</div>${S.level ? IC.Tour.tip(KEY, S.app) : ''}${body}`; }

function viewMail() {
  const extra = m => {
    let x = '';
    if (m.attach) x += `<div class="row"><span class="note mono">📎 ${m.attach}</span></div>`;
    if (m.act) x += `<div class="row"><button class="btn primary" data-act="open" data-id="${m.act[0]}">${m.act[1]}</button></div>`;
    if (m.id === 'm7') x += `<div class="row"><button class="btn primary" data-act="open" data-id="brief">Answer it in your briefing</button></div>`;
    if (m.push) x += pushbackHTML();
    if (m.trap) x += trapHTML(m);
    return x;
  };
  const mb = IC.Mailbox.html({ ms: mails(), S, extra, esc });
  return win('Mail · Epidemiology Program', mb.right, mb.body);
}
function pushbackHTML() {
  const f = truthFood('potato'), st = truthStrat(); const cat = stratCat();
  const ci = isU() ? '' : ` (95% CI ${ci2(f.lo, f.hi)})`;
  const opts = [
    ['a', cat === 'notind' ? `Inside each potato salad group, coleslaw’s ratio sits near 1 (adjusted ${f2(st.mh)}). Potato salad’s is ${f2(f.rr)}${ci}.` : `Potato salad is the main source (${f2(f.rr)}). Coleslaw’s adjusted link is much smaller (${f2(st.mh)}): watch it, don’t blame it.`],
    ['b', `Potato salad had the highest attack rate of any food, ${f.ar1.toFixed(1)}%, and the lab confirmed Salmonella in eight of the people who got sick.`],
    ['c', `Coleslaw’s crude risk ratio is ${f2(st.crude)} too, so it may well have been both dishes.`]
  ];
  if (S.brief.done) {
    const ok = S.brief.push === 'a';
    return `<div class="note ${ok ? 'good' : 'warn'}">${ok ? 'You answered with the stratified analysis and the strength of the association. That’s the answer to the question the health officer asked.' : 'The health officer wanted the stratified result. Potato salad and coleslaw were often eaten together, so you have to compare within potato salad eaters and non-eaters before you can rule coleslaw in or out.'}</div>`;
  }
  return `<fieldset><legend>Your reply</legend><div style="display:grid;gap:8px">${shuffled(opts, 'push').map(([k, t]) => `<label class="opt"><input type="radio" name="push" value="${k}" data-bind="brief.push" ${S.brief.push === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="push">Send reply</button></div></fieldset>`;
}

function viewForms() {
  const d = S.def;
  const lbl = { diarrhea: 'Diarrhea', cramps: 'Abdominal cramps', fever: 'Fever', nausea: 'Nausea', vomiting: 'Vomiting', headache: 'Headache', bloody: 'Bloody stool' };
  const chk = (group, s) => `<label><input type="checkbox" data-def="${group}" value="${s}" ${d[group].includes(s) ? 'checked' : ''} ${group === 'anyOf' && d.required.includes(s) ? 'disabled title="Already required above"' : ''} ${S.defApplied ? 'disabled' : ''}>${lbl[s]}</label>`;
  const res = S.defApplied ? `<div class="note good">Locked ${fmtClock(S.defLockedAt)}, after checking it with your supervisor and the clinic. <b class="mono">${pop().filter(p => p.isCase).length}</b> of the ${pop().length} people in your line list meet it right now. Every later count uses this definition.</div>` : (S.defRevised ? '<div class="note warn">You reopened your definition after the lab results. Lock it again, then redo the curve and the tables.</div>' : '');
  return win('Forms · Case definition', S.defApplied ? 'locked' : 'draft', `<div class="wbody">
    <div><span class="eyebrow">Banquet cluster · case definition</span><h1 style="font-size:24px;margin-top:4px">Who counts as a case?</h1><p class="muted" style="margin:6px 0 0;max-width:64ch">Person: attended the banquet on Saturday. Place: the rec center. Time and clinical picture are yours to set. Once you lock it, you judge every person the same way.</p></div>
    ${IC.DefRows.html(SYMS, s => lbl[s], d, S.defApplied ? 'disabled' : '', `<select id="minAny" data-defnum="minAnyOf" aria-label="How many of these symptoms a case needs, at least" ${S.defApplied ? 'disabled' : ''}>${[0, 1, 2, 3].map(n => `<option value="${n}" ${d.minAnyOf === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
    <fieldset><legend id="onsetLbl">Onset within</legend><div class="row"><select id="onsetWin" data-defnum="windowHours" aria-labelledby="onsetLbl onsetAfter" ${S.defApplied ? 'disabled' : ''}><option value="0" ${!d.windowHours ? 'selected' : ''}>Choose…</option>${[24, 48, 72, 96, 120, 168].map(n => `<option value="${n}" ${d.windowHours === n ? 'selected' : ''}>${n} hours</option>`).join('')}</select><span class="muted small" id="onsetAfter">after the meal, Saturday 6:00 PM</span></div></fieldset>
    ${res}<div class="row">${S.defApplied ? `<button class="btn primary" data-act="open" data-id="phone">Start calling people</button>` : `<button class="btn primary" data-act="lockdef">Lock the case definition</button>`}</div></div>`);
}

function viewPhone() {
  if (!S.defApplied) return win('Phone', '', `<div class="wbody"><div class="locked">Your supervisor wants the case definition locked before any calls. Open <button class="btn sm" data-act="open" data-id="forms">Case definition</button></div></div>`);
  const p = D.callee; const kid = p.age < 14; const ate = FOODS.filter(([k]) => p[k]).map(f => f[1].toLowerCase());
  const syms = SYMS.filter(s => p.sym[s]).map(s => ({ diarrhea: 'diarrhea', cramps: 'cramps', fever: 'a fever', nausea: 'nausea', vomiting: 'vomiting', headache: 'a headache', bloody: 'some blood' }[s]));
  const b = [['me', 'Hi, this is the county health department returning your call about the banquet. Is now an okay time?'],
    kid ? ['them', `Yes, I’m ${p.first}’s parent. ${p.first} got sick ${onsetClock(p.onset)}. ${syms.length ? 'Mostly ' + syms.join(', ') + '.' : ''} A little better today.`] : ['them', `Yes. I got sick ${onsetClock(p.onset)}. ${syms.length ? 'I had ' + syms.join(', ') + '.' : ''} I’m a little better today.`]];
  let asks = '';
  if (S.call.step >= 2) {
    if (S.call.open) { b.push(['me', 'I’d like to go through the whole food table. Walk me through what you ate and drank.']); b.push(['them', `${kid ? `I asked ${p.first}. ` : 'Let me think. '}${ate.length ? cap(ate.slice(0, -1).join(', ') + (ate.length > 1 ? ' and ' : '') + ate[ate.length - 1]) + '.' : 'Not much, honestly.'} I skipped the rest.`]); }
    else { b.push(['me', 'Did you have the chicken? A lot of people are saying it was the chicken.']); b.push(['them', kid ? `Oh. I... think so? ${p.first} says probably, yes.` : 'Oh. I... I think so? Probably, yes.']); }
  }
  if (S.call.step >= 3) {
    if (S.call.garcia) { b.push(['me', 'Was anyone there who might not be on the RSVP list?']); b.push(['them', 'The Garcias came at the last minute, all four of them. I heard a couple of them are sick too.']); }
    else { b.push(['me', 'Thank you, that’s everything I need.']); b.push(['them', 'Okay. Bye now.']); }
  }
  if (S.call.step === 0) asks = `<button class="ask" data-act="callstart">Call back attendee #${p.id}, ${esc(p.first)} ${esc(p.last)}</button>`;
  else if (S.call.step === 1) asks = `<span class="eyebrow">Ask next</span>${shuffled([['open', '“Walk me through everything you ate and drank.”'], ['lead', '“Did you have the chicken? A lot of people say it was the chicken.”']], 'ask1').map(([v, t]) => `<button class="ask" data-act="callq" data-v="${v}">${t}</button>`).join('')}`;
  else if (S.call.step === 2) asks = `<span class="eyebrow">Ask next</span>${shuffled([['yes', '“Was anyone there who might not be on the RSVP list?”'], ['no', '“Thank you, that’s everything I need for the investigation.”']], 'ask2').map(([v, t]) => `<button class="ask" data-act="callg" data-v="${v}">${t}</button>`).join('')}`;
  else asks = `<p class="small muted" style="margin:0">These calls and the team’s follow-up calls took until ${fmtClock(now())}.</p><div class="note ${S.call.open ? 'good' : 'warn'}">${S.call.open ? 'Open questions let people remember on their own.' : 'A leading question tells people what answer you want. Recall days after a meal is shaky, and the volunteers copied your wording for their follow-up calls. The chicken is one parent’s theory; now it’s in your data.'}</div><div class="note ${S.call.garcia ? 'good' : 'warn'}">${S.call.garcia ? 'The Garcia family, four people, is on your line list now.' : 'You didn’t ask who else came.'}</div><button class="btn primary" data-act="open" data-id="ll">Open the line list</button>`;
  return win('Phone', S.call.step >= 1 && S.call.step < 3 ? 'On call' : '', `<div class="callhead"><span class="av" style="background:rgba(0,0,0,.28)">#${p.id}</span><div><div style="font-weight:700">${esc(p.first)} ${esc(p.last)} · ${p.role}, ${p.age}</div><div class="small">Clinic patient · called this week${kid ? ' · a parent answers' : ''}</div></div></div><div class="call"><div class="bubbles">${S.call.step ? b.map(([w, t]) => `<div class="b ${w}">${esc(t)}</div>`).join('') : '<p class="muted">Not connected.</p>'}</div><div class="asks">${asks}</div></div>`);
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function viewLL() {
  const SH = { potato: 'Potato', slaw: 'Slaw', chicken: 'Chicken', hotdog: 'Hot dog', brownie: 'Brownie', lemonade: 'Lemonade' };
  const cols = [
    { key: 'id', label: 'ID', cell: p => p.id, freeze: 44 },
    { key: 'name', label: 'Name', cell: p => `${p.last}, ${p.first}`, freeze: 132 },
    { key: 'role', label: 'Role', cell: p => p.role },
    { key: 'age', label: 'Age', cell: p => p.age },
    { key: 'onset', label: 'Onset', title: 'Onset of first symptom', cell: p => p.anySymptom ? onsetClock(p.onset) : '', sort: p => p.anySymptom ? p.onset : '' },
    ...(S.ll.hours ? [{ key: 'hours', label: 'Hours', title: 'Hours from the meal to first symptom', cell: p => p.anySymptom ? p.onset : '' }] : []),
    ...SYMS.map(s => ({ key: s, label: SYM_SHORT[s], title: cap(s), cell: p => p.sym[s] ? 'Y' : '', cls: p => p.sym[s] ? 'y' : '' })),
    { key: 'case', label: 'Case', cell: p => S.defApplied ? (p.isCase ? 'Y' : 'N') : '—', cls: p => p.isCase && S.defApplied ? 'case' : '' },
    ...FOODS.map(([k, n]) => ({ key: k, label: SH[k], title: n, yn: true, cell: p => p[k] ? 'Y' : 'N' }))
  ];
  const sheet = IC.Sheet.html({ cols, rows: visible(), st: S.ll, rowId: p => p.id, rowName: p => `${p.first} ${p.last}`, rowCls: p => p.garcia || p.sib ? 'new' : '',
    countLine: rows => `Case = Y: <b>${S.defApplied ? rows.filter(p => p.isCase).length : '—'}</b>`,
    tools: `<label class="shcheck"><input type="checkbox" data-hours="1" ${S.ll.hours ? 'checked' : ''}>Hours since meal column</label>`,
    legend: '<div class="small muted" style="padding:8px 14px">Meal: Saturday 6:00 PM. D diarrhea · Cr cramps · F fever · N nausea · V vomiting · H headache · BS bloody stool. Highlighted rows were added after the first list.</div>' });
  return win('Line list · banquet_linelist', `${visible().length} people`, `<h1 class="sr-only">Line list</h1>${S.defApplied ? '' : '<div class="note warn" style="margin:12px">The Case column fills in once you lock a case definition.</div>'}${sheet}`);
}
function viewGraph() {
  if (!S.defApplied || S.call.step < 3) return win('Epi curve', '', `<div class="wbody"><div class="locked">You need a locked case definition and your first interview done before the curve means anything.</div></div>`);
  if (isE() && !S.dec.nonresp) return win('Epi curve', '', `<div class="wbody"><div class="locked">Check your mail. The league has a question about the survey that decides who is in your data.</div></div>`);
  const c = S.curve; const bin = c.bin || 0;
  const widths = [1, 2, 4, 6, 12, 24];
  const picker = `<div class="row" role="group" aria-label="Bin width">${widths.map(w => `<button class="btn sm ${bin === w ? 'primary' : ''}" data-act="binw" data-w="${w}" aria-pressed="${bin === w}" ${c.readDone ? 'disabled' : ''}>${w} h</button>`).join('')}</div>`;
  let chart = '<div class="locked">Pick a bin width to plot your cases.</div>';
  if (bin) {
    const cv = curveFor(bin); const max = Math.max(...cv.bins, 1); const H = 300;
    const ticks = []; for (let v = 0; v <= max; v += Math.max(1, Math.ceil(max / 5))) ticks.push(v);
    const desc = cv.bins.map((n, i) => `${i * bin} to ${(i + 1) * bin} h: ${n}`).join('; ');
    chart = `<div style="padding-top:12px"><div style="display:flex;gap:8px;width:100%">
      <div style="position:relative;flex:none;width:28px;height:${H}px" aria-hidden="true">${ticks.map(v => `<span class="mono small" style="position:absolute;right:0;bottom:${v / max * H - 8}px">${v}</span>`).join('')}</div>
      <div style="flex:1;min-width:0;padding-right:24px"><div role="img" aria-label="Epidemic curve of ${cv.n} cases in ${bin}-hour bins. Cases per bin, hours after the meal: ${desc}." style="height:${H}px;display:flex;align-items:flex-end;gap:${cv.bins.length > 30 ? 1 : 2}px;border-left:2px solid var(--fg);border-bottom:2px solid var(--fg)">${cv.bins.map(n => `<div title="${n}" style="flex:1 1 0;min-width:1px;height:${n / max * 100}%;background:var(--accent)"></div>`).join('')}</div>
      <div style="display:flex;gap:${cv.bins.length > 30 ? 1 : 2}px" aria-hidden="true">${cv.bins.map((n, i) => `<span class="mono small" style="flex:1 1 0;min-width:1px;white-space:nowrap;overflow:visible">${(i * bin) % 12 === 0 ? i * bin : ''}</span>`).join('')}</div>
      <div class="small muted">Hours from the meal (Sat 6:00 PM) to first symptom · ${cv.n} cases</div></div></div></div>`;
  }
  let read = '';
  if (bin) {
    read = c.readDone ? `<div class="note good">Clipped to the case file: ${c.shape === 'point' ? 'point source' : esc(c.shape)}, median incubation ${esc(c.median)} h, plotted in ${bin}-hour bins.</div>${c.msg ? `<div class="note ${S.pts.curve + S.pts.shape + S.pts.median >= 18 ? 'good' : 'warn'}">${c.msg}</div>` : ''}` :
      `<fieldset><legend>Read your curve</legend><div style="display:grid;gap:8px">${[['point', 'Point source: everyone exposed at about the same time'], ['continuous', 'Continuous common source: the exposure went on for days'], ['propagated', 'Propagated: passed from person to person, in waves']].map(([v, t]) => `<label class="opt"><input type="radio" name="shape" value="${v}" data-bind="curve.shape" ${c.shape === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
      <div class="row" style="margin-top:12px"><label class="small" style="display:flex;flex-direction:column;gap:4px;font-weight:600">Median incubation (hours)<input type="number" id="median" data-bind="curve.median" value="${esc(c.median)}" style="width:140px"></label></div>
      ${hint('<p class="small muted" style="margin:8px 0 0">In the line list, turn on the Hours column, filter Case to Y, tap Hours to sort it, and find the middle case.</p>')}
      <div class="row" style="margin-top:10px"><button class="btn primary" data-act="readcurve">Clip it to the case file</button></div></fieldset>`;
  }
  return win('Epi curve · from your line list', bin ? `${bin}-hour bins` : '', `<div class="wbody">
    <div><span class="eyebrow">Describe</span><h1 style="font-size:24px;margin-top:4px">When did people get sick?</h1><p class="muted" style="margin:6px 0 0;max-width:66ch">The chart plots every case on your line list by hours from the meal to first symptom. Your job is to pick a bin width that shows the shape honestly, then read it.${hint(' Too narrow and it looks ragged; too wide and the peak disappears.')}</p></div>
    ${picker}${chart}${read}</div>`);
}

function viewLab() {
  const specs = D.people.filter(p => p.stool);
  const posted = now() >= at(2, 8, 55);
  const rows = specs.map((p, i) => `<tr><td class="mono">BNQ-01-${String(i + 1).padStart(3, '0')}</td><td class="mono">#${p.id}</td><td>Stool</td><td>${posted ? '<i>Salmonella</i> isolated' : 'In progress'}</td><td>${posted ? 'Enteritidis (presumptive)' : '—'}</td><td><span class="pill ${posted ? 'good' : ''}" style="margin:0">${posted ? 'Final culture' : 'Pending'}</span></td></tr>`).join('');
  const missed = posted && S.defApplied ? specs.filter(p => !p.isCase) : [];
  const missNote = missed.length ? `<div class="note warn">${missed.map(p => '#' + p.id).join(', ')} grew <i>Salmonella</i> but ${missed.length === 1 ? 'doesn’t' : 'don’t'} meet your case definition.${S.curve.readDone && !S.tab.read && !S.defRevised ? ' You can reopen the definition once. It costs an hour, and you’ll redo the curve and the tables.' : ''}</div>${S.curve.readDone && !S.tab.read && !S.defRevised ? '<div class="row"><button class="btn" data-act="revisedef">Reopen my case definition</button></div>' : ''}` : '';
  return win('Lab portal', 'State Public Health Laboratory', `<div class="labband"><span>STATE PUBLIC HEALTH LABORATORY</span><span style="margin-left:auto;font-weight:500">Outbreak ref BNQ-01</span></div><div class="wbody">
    <h1 style="font-size:22px">Specimen results</h1><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Specimen results table"><table class="lab stack"><thead><tr><th>Specimen</th><th>Line list ID</th><th>Type</th><th>Culture</th><th>Serotype</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${missNote}
    ${posted ? (S.labSeen ? '<div class="note good">Added to your case file: every specimen grew Salmonella, presumptive serotype Enteritidis.</div>' : '<div class="row"><button class="btn primary" data-act="labseen">Add results to the case file</button></div>') : '<div class="note">Culture results usually post in 1 to 2 days. Keep working the case; results post to this portal.</div>'}</div>`);
}
const HAND = 'slaw';
const f2 = x => x == null ? 'not defined' : isFinite(x) ? x.toFixed(2) : x === Infinity ? '∞' : 'not defined';
const fnum = x => isFinite(x) ? +x.toFixed(2) : null;
const ci2 = (lo, hi) => isFinite(lo) && isFinite(hi) ? `${f2(lo)} to ${f2(hi)}` : 'not defined';
function viewTables() {
  if (!S.curve.readDone) return win('Attack rate table', '', `<div class="wbody"><div class="locked">Plot and read your epi curve first. It tells you the exposure was the meal.</div></div>`);
  const T = S.tab; const ci = !isU();
  const rows = FOODS.map(([k, n]) => {
    const tr = truthFood(k); const hide = k === HAND && !T.done;
    return `<tr><th scope="row" style="text-align:left">${n}</th><td class="mono">${tr.t.a + tr.t.b}</td><td class="mono">${tr.t.a}</td><td class="mono">${hide ? '?' : tr.ar1.toFixed(1)}</td><td class="mono">${tr.t.c + tr.t.d}</td><td class="mono">${tr.t.c}</td><td class="mono">${hide ? '?' : tr.ar0.toFixed(1)}</td><td class="mono"><b>${hide ? '?' : f2(tr.rr)}</b></td>${ci ? `<td class="mono">${hide ? '?' : f2(tr.lo) + ' to ' + f2(tr.hi)}</td>` : ''}</tr>`;
  }).join('');
  const cards = FOODS.map(([k, n]) => {
    const tr = truthFood(k); const hide = k === HAND && !T.done;
    return `<details class="arcard"><summary><b>${n}</b><span class="mono">RR ${hide ? '?' : f2(tr.rr)}</span></summary><div class="arl"><span class="muted">Ate it</span><span class="mono">${tr.t.a} of ${tr.t.a + tr.t.b} sick · ${hide ? '?' : tr.ar1.toFixed(1) + '%'}</span></div><div class="arl"><span class="muted">Didn’t eat it</span><span class="mono">${tr.t.c} of ${tr.t.c + tr.t.d} sick · ${hide ? '?' : tr.ar0.toFixed(1) + '%'}</span></div><div class="arl"><span class="muted">Risk ratio</span><span class="mono"><b>${hide ? '?' : f2(tr.rr)}</b>${ci ? ` <span class="muted">(${hide ? '?' : f2(tr.lo) + ' to ' + f2(tr.hi)})</span>` : ''}</span></div></details>`;
  }).join('');
  const table = `<div class="arcards">${cards}</div><div class="artable" style="overflow-x:auto" tabindex="0" role="region" aria-label="Attack rate table"><table class="lab"><thead><tr><td></td><th colspan="3" scope="colgroup">Ate it</th><th colspan="3" scope="colgroup">Didn’t eat it</th><td></td>${ci ? '<td></td>' : ''}</tr><tr><th>Food</th><th>People</th><th>Cases</th><th>AR %</th><th>People</th><th>Cases</th><th>AR %</th><th>RR</th>${ci ? '<th>95% CI</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const t0 = truthFood(HAND).t;
  const inp = (f, label, w) => `<label>${label}<input type="text" inputmode="decimal" data-bind="tab.${f}" value="${esc(T[f] || '')}" ${T.done ? 'readonly' : ''} style="${w ? 'width:' + w : ''}"></label>`;
  const hand = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Check one by hand</span><h2 style="font-size:20px;margin-top:4px">Coleslaw</h2><p class="muted small" style="margin:4px 0 0;max-width:66ch">The software fills in everything else. Work this row yourself so you know what the numbers mean: ${t0.a + t0.b} people ate coleslaw and ${t0.a} were cases; ${t0.c + t0.d} didn’t and ${t0.c} were cases.</p>
    ${isU() ? '<div class="note"><b>Formula card.</b> Attack rate = cases ÷ everyone in that row × 100. Risk ratio = attack rate in people who ate it ÷ attack rate in people who didn’t.</div>' : ''}
    ${ci && !isE() ? '<div class="note"><b>Confidence interval.</b> Use the Katz log method: exp(ln RR ± 1.96 × SE), SE = √(1/a − 1/(a+b) + 1/c − 1/(c+d)). The calculator has ln, exp and √.</div>' : ''}</div>
    ${!T.done && (!isFinite(truthFood(HAND).rr) || (!isU() && !isFinite(truthFood(HAND).lo + truthFood(HAND).hi))) ? `<p class="note" style="margin:0">With an empty cell in this row, a ratio or its interval can’t be calculated. Type NA where that happens.</p>` : ''}
    <div class="mrow">${inp('ar1', 'Attack rate, ate it (%)')}${inp('ar0', 'Attack rate, didn’t (%)')}${inp('rr', 'Risk ratio')}${ci ? inp('lo', '95% CI, lower') + inp('hi', '95% CI, upper') : ''}</div>
    ${T.msg ? `<div class="note ${T.done ? 'good' : 'warn'}">${T.msg}</div>` : ''}
    ${T.done ? '' : '<div class="row"><button class="btn primary" data-act="checkhand">Check my coleslaw row</button></div>'}</section>`;
  let reading = '';
  if (T.done) {
    const veh = `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Which food is the most likely vehicle?<select data-bind="tab.vehicle" ${T.read ? 'disabled' : ''} style="max-width:260px"><option value="">Choose…</option>${FOODS.map(([k, n]) => `<option value="${k}" ${T.vehicle === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    const ex = ci ? `<fieldset><legend>Which foods have a 95% CI that excludes 1?</legend><div class="checks">${FOODS.map(([k, n]) => `<label><input type="checkbox" data-excl="${k}" ${T.excl[k] ? 'checked' : ''} ${T.read ? 'disabled' : ''}>${n}</label>`).join('')}</div></fieldset>` : '';
    reading = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Read the table</span><h2 style="font-size:20px;margin-top:4px">What does it say?</h2></div>${veh}${ex}
      ${T.rmsg ? `<div class="note ${T.read && S.pts.vehicle + S.pts.excl >= (isU() ? 10 : 10) ? 'good' : 'warn'}">${T.rmsg}</div>` : ''}
      ${T.read ? '' : '<div class="row"><button class="btn primary" data-act="readtab">Save my reading</button></div>'}</section>`;
  }
  return win('Attack rate table · built from your line list', T.read ? 'read' : '', `<div class="wbody">
    <div><span class="eyebrow">Cohort analysis</span><h1 style="font-size:24px;margin-top:4px">Which food made people sick?</h1><p class="muted" style="margin:6px 0 0;max-width:68ch">The stats software counted every food from your line list. If you change who’s in the line list, these numbers change with it.</p></div>
    ${table}${hand}${reading}${T.read ? viewStrat() : ''}</div>`);
}
function viewStrat() {
  const s = S.strat; const by = isE() ? s.by : 'potato'; const byOk = by === 'potato' && (!isE() || s.byOk);
  let head = `<div><span class="eyebrow">Confounding</span><h2 style="font-size:20px;margin-top:4px">Is coleslaw a risk on its own?</h2>${hint('<p class="muted small" style="margin:4px 0 0;max-width:66ch">Lots of people put both salads on the same plate. Split coleslaw by potato salad and look inside each group.</p>')}</div>`;
  if (isE() && !s.byOk) {
    head += `<div class="row" style="align-items:flex-end"><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Stratify coleslaw by<select data-bind="strat.by"><option value="">Choose…</option>${FOODS.filter(([k]) => k !== 'slaw').map(([k, n]) => `<option value="${k}" ${s.by === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn primary" data-act="stratby">Run it</button></div>${s.bymsg ? `<div class="note warn">${s.bymsg}</div>` : ''}`;
    return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}</section>`;
  }
  const tx = truthStrat('potato');
  const tbl = (g, title) => `<div><div class="eyebrow" style="margin-bottom:6px">${title}</div><table class="lab" style="width:auto"><thead><tr><td></td><th scope="col">Case</th><th scope="col">Not a case</th></tr></thead><tbody><tr><th>Ate slaw</th><td class="mono">${g.a}</td><td class="mono">${g.b}</td></tr><tr><th>No slaw</th><td class="mono">${g.c}</td><td class="mono">${g.d}</td></tr></tbody></table></div>`;
  const ro = s.tablesOk ? 'readonly' : '';
  const opts = shuffled([['notind', 'Coleslaw is not an independent risk. Its crude link came from people who also ate potato salad.'], ['partial', 'Some of coleslaw’s link is confounding, but an association remains after adjusting. Keep it on the list and check it.'], ['both', 'Coleslaw is a second source of the outbreak, as important as potato salad.'], ['potconf', 'Potato salad’s effect is confounded by coleslaw.']], 'interp');
  return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}
    <div class="row" style="align-items:flex-start;gap:24px">${tbl(tx.strata[1], 'Ate potato salad')}${tbl(tx.strata[0], 'No potato salad')}</div>
    ${[tx.strata[1], tx.strata[0]].some(g => !isFinite(IC.riskRatio(g).rr)) && !s.tablesOk ? `<p class="note" style="margin:0">${IC.Link.NA_NOTE}</p>` : ''}
    <div class="mrow" style="max-width:520px;grid-template-columns:repeat(${isU() ? 2 : 3},minmax(110px,1fr))"><label>Coleslaw RR, potato salad eaters<input type="text" inputmode="decimal" data-bind="strat.rr1" value="${esc(s.rr1)}" ${ro}></label><label>Coleslaw RR, non-eaters<input type="text" inputmode="decimal" data-bind="strat.rr0" value="${esc(s.rr0)}" ${ro}></label>${isU() ? '' : `<label>Mantel-Haenszel adjusted RR<input type="text" inputmode="decimal" data-bind="strat.mh" value="${esc(s.mh || '')}" ${ro}></label>`}</div>
    ${s.tablesOk ? `<fieldset><legend>What does that tell you?</legend><div style="display:grid;gap:8px">${opts.map(([v, t]) => `<label class="opt"><input type="radio" name="interp" value="${v}" data-bind="strat.interp" ${s.interp === v ? 'checked' : ''} ${s.done ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>` : ''}
    ${s.msg ? `<div class="note ${s.done ? (S.pts.interp >= 10 ? 'good' : 'warn') : s.tablesOk ? 'good' : 'warn'}">${s.msg}</div>` : ''}
    ${s.done ? '' : `<div class="row"><button class="btn primary" data-act="${s.tablesOk ? 'interp' : 'checkstrat'}">${s.tablesOk ? 'Save my conclusion' : 'Check my ratios'}</button></div>`}</section>`;
}

const BUDGET_CAP = 5000;
const BUDGET = [
  ['inspect', 'Environmental health inspection of the caterer and the rec center kitchen (2 inspectors, 1 day)', 1200, 'need'],
  ['lab', 'State lab confirmation and sequencing of 8 isolates, uploaded to PulseNet', 1600, 'need'],
  ['handlers', 'Interviews and stool tests for the 5 people who made or served the suspect dish', 900, 'need'],
  ['notice', 'Follow-up letter and calls to all 120 attendees, in English and Spanish', 600, 'good'],
  ['overtime', 'Weekend overtime for 2 epidemiologists to track secondary cases', 1400, 'ok'],
  ['abx', 'Stool cultures for all 120 attendees, sick or well', 3000, 'bad'],
  ['closure', 'Pay the rec center for a two-week kitchen closure', 4000, 'bad'],
  ['ads', 'Countywide radio and social media food safety campaign', 2500, 'bad']
];
const money = n => '$' + n.toLocaleString('en-US');
function budgetTotal() { return BUDGET.reduce((a, [k, , c]) => a + (S.brief.budget[k] ? c : 0), 0); }
function budgetScore() {
  const b = S.brief.budget; let p = 0;
  BUDGET.forEach(([k, , , kind]) => { if (!b[k]) return; p += kind === 'need' ? 4 : kind === 'good' ? 4 : kind === 'ok' ? 1 : -5; });
  if (budgetTotal() <= BUDGET_CAP) p += 4; else p -= 4;
  return Math.max(0, Math.min(20, p));
}
function viewBudget(b) {
  const tot = budgetTotal(); const over = tot > BUDGET_CAP;
  return `<fieldset><legend>Budget request: the health officer has ${money(BUDGET_CAP)} in the emergency line this month</legend>
    <p class="small muted" style="margin:0 0 8px;max-width:66ch">Pick what you’d fund. Costs are the county’s rough planning figures.${hint(' Fund what stops more cases and confirms the source. Spending on steps that don’t fit this agent costs you twice.')}</p>
    <div style="display:grid;gap:6px">${shuffled(BUDGET, 'bud').map(([k, t, c]) => `<label class="opt" style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center"><input type="checkbox" data-bud="${k}" ${b.budget[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}><span>${t}</span><span class="mono">${money(c)}</span></label>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><span class="mono" id="budtotal" style="font-weight:600;${over ? 'color:var(--bad,#B42318)' : ''}">Requested ${money(tot)} of ${money(BUDGET_CAP)}${over ? ' · over the line' : ''}</span></div></fieldset>`;
}
const RECS = [['leftovers', 'Don’t eat or throw out leftovers; hold them cold for the lab'], ['handlers', 'Keep anyone with symptoms out of food handling until the health department clears them'], ['concession', 'No home-made dishes at Saturday’s concession stand'], ['trace', 'Find out who made the suspect dish and how it was stored'], ['slaw', 'Tell the league the coleslaw caused it'], ['close', 'Close the rec center kitchen until further notice'], ['abx', 'Recommend antibiotics for everyone who attended']];
const INTERP_LINE = { notind: 'Coleslaw is not an independent risk; its crude link came from people who also ate potato salad.', partial: 'Some of coleslaw’s link is confounding, but an association remains after adjusting, so we are keeping it on the list.', both: 'Coleslaw looks like a second source of the outbreak.', potconf: 'Potato salad’s effect is confounded by coleslaw.' };
function viewBrief() {
  if (!S.strat.done || !S.labSeen) return win('Briefing', '', `<div class="wbody"><div class="locked">Finish the attack rate table, the coleslaw check and the lab results before you brief the health officer.</div></div>`);
  const P = pop(); const nc = P.filter(p => p.isCase).length; const ar = (nc / P.length * 100).toFixed(0);
  const veh = S.tab.vehicle; const vn = FOODS.find(f => f[0] === veh)[1]; const f = truthFood(veh);
  const b = S.brief;
  const finding = `${vn} eaters were ${f2(f.rr)} times as likely to be ill${isU() ? '' : ` (95% CI ${ci2(f.lo, f.hi)})`}. ${INTERP_LINE[S.strat.interp]} Stool specimens grew <i>Salmonella</i>, presumptive serotype Enteritidis.`;
  const ta = (bind, label, rows) => `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">${label}<textarea data-bind="${bind}" rows="${rows || 3}" ${b.sent ? 'readonly' : ''}>${esc(S.brief[bind.split('.')[1]] || '')}</textarea></label>`;
  return win('New message · Briefing', b.sent ? 'sent' : 'draft', `<div class="wbody">
    <div class="small" style="display:grid;grid-template-columns:70px 1fr;gap:4px"><span class="muted">To</span><span>County health officer</span><span class="muted">Cc</span><span>Supervisor</span><span class="muted">Subject</span><b>Banquet GI outbreak: findings and recommendations</b></div>
    <div class="note"><span class="eyebrow">Built from your own work</span><br><b>Situation.</b> ${nc} of ${P.length} people in our line list meet our case definition (attack rate ${ar}%). Onsets cluster in one peak after the 6 PM meal.<br><b>Findings.</b> ${finding}</div>
    <fieldset><legend>Recommendations: pick what you’d tell the league</legend><div class="checks" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${shuffled(RECS, 'recs').map(([k, t]) => `<label><input type="checkbox" data-rec="${k}" ${b.recs[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}>${t}</label>`).join('')}</div></fieldset>
    ${S.level === 'mha' ? viewBudget(b) : ''}
    ${ta('brief.bottom', 'Your bottom line for the league, in a sentence or two (required): what should they do this Saturday?', 2)}
    ${isE() ? ta('brief.limits', 'Limitations (required): what could bias these results, and in which direction?', 4) : ''}
    ${ta('brief.text', 'Anything else for the health officer (optional)', 2)}
    ${b.sent ? `<div class="note ${b.sentAt > DUE ? 'warn' : 'good'}">Sent ${fmtClock(b.sentAt)}${b.sentAt > DUE ? ', after the noon deadline' : ''}. The health officer replied.</div><div class="row"><button class="btn primary" data-act="mail" data-id="m8">Read the reply</button></div>` : `<div class="row"><button class="btn primary" data-act="sendbrief">Send briefing</button><span class="small muted">It’s ${fmtClock(now())}. Due Fri 12:00 PM.</span></div>`}</div>`);
}
/* ---------- what the student writes: shown next to a strong answer, never scored (shared/written.js) ---------- */
const RISKS = [
  [/\b(serve|serving|eat|eating|bring|offer|sell|use)\b.*\bpotato salad\b|\bpotato salad\b.*\b(safe|fine|ok|okay)\b/i, 'It reads as if potato salad is safe to serve. It was the source, and Saturday’s stand has the same volunteers.'],
  [/\b(chicken|cole ?slaw|slaw|hot ?dogs?|brownies|lemonade)\b.*\b(caused?|to blame|responsible|source|culprit|made (people|them|everyone|families) sick)\b|\bit (was|is)\b.*\b(chicken|cole ?slaw|slaw|hot ?dogs?|brownies|lemonade)\b/i, 'It reads as if a dish other than the potato salad caused this. Your data point to potato salad.']
];
function writtenFlags() { return IC.Written.risk(S.brief.bottom, RISKS); }
function written() {
  const f = truthFood('potato');
  return [
    { label: 'Your bottom line for the league', text: S.brief.bottom, flags: writtenFlags(),
      model: 'Potato salad at the banquet is the likely source. This Saturday, sell packaged food only, with no home-made dishes, and keep anyone who has had diarrhea in the past week away from the food. If you’re still sick, call your doctor.',
      checks: ['say what to do on Saturday, not only what happened?', 'name the likely source without blaming a family?', 'tell sick people what to do?', 'use words a parent would use?'] },
    { label: 'Your limitations section', text: isE() ? S.brief.limits : '',
      model: `${S.dec.nonresp === 'chase' ? 'We reached all 120 people on the list, but 35 answered late, when memory was weaker.' : 'Thirty-five of 120 people never answered the survey. They were more likely to be ill, so our attack rates are probably too low, and the risk ratios are off as well.'} People recalled a buffet days later. If sick people thought harder about what they ate than well people did, the ratios are too high; if everyone forgot equally, they sit too close to 1.${S.call.garcia ? '' : ' At least one family of four who came without signing up is missing.'} The table for people who didn’t eat potato salad rests on few cases, so coleslaw’s adjusted ratio is uncertain. None of this is likely to explain a potato salad ratio of ${f2(f.rr)}.`,
      checks: ['name a bias from who is missing?', 'name a bias from how people remember?', 'say which way each one pushes the ratio?', 'say whether it’s enough to change your conclusion?'] }
  ];
}
function viewDebrief() {
  const p = S.pts; const st = S.defStats || { sensitivity: 0, specificity: 0 };
  const clamp = v => Math.max(0, Math.min(20, Math.round(v)));
  const groups = [
    ['Case definition', 'line list', clamp(p.def)],
    ['Descriptive epidemiology', 'epi curve', clamp(p.curve + p.shape + p.median)],
    ['Measures of association', 'attack rate table', clamp(p.hand + p.vehicle + p.excl)],
    ['Confounding', 'stratified tables', clamp(p.strat + p.interp)],
    ['Interviewing and communication', 'calls and briefing', clamp(p.open + p.garcia + p.recs + p.push + p.late)],
    ['Field judgment', 'calls and emails', judgeScore()]
  ];
  if (S.level === 'mha') groups.push(['Resources', 'budget request', clamp(p.budget || 0)]);
  let total = Math.round(groups.reduce((a, g) => a + g[2], 0) / (groups.length * 20) * 100);
  const breach = seenTraps().some(t => t.critical && S.dec[t.id] === t.critical);
  if (breach) total = Math.min(total, 69);
  const notes = [];
  if (breach) notes.push('You agreed to email the line list, with names and symptoms, to every family. A confidentiality breach caps this case at 69, whatever else went right.');
  if (st.sensitivity < 1 || st.specificity < 1) notes.push(`Your case definition caught ${(st.sensitivity * 100).toFixed(0)}% of truly infected people and correctly left out ${(st.specificity * 100).toFixed(0)}% of those who weren’t. A real report would say why you drew the line where you did.`);
  const missedLab = D.people.filter(q => q.stool && !q.isCase);
  if (missedLab.length && !S.defRevised) notes.push(`${missedLab.length} lab-confirmed ${missedLab.length === 1 ? 'person' : 'people'} didn’t meet your definition, and you kept it as it was. Lab results are a reason to revisit a definition that’s too tight.`);
  if (S.call.open === false) { const fixed = IC.riskRatio(IC.twoByTwo(pop().map(q => Object.assign({}, q, { chicken: q.chicken0 })), 'chicken')).rr, got = truthFood('chicken').rr; notes.push('Your leading question went into the volunteers’ script too. Sick people who never touched the chicken “remembered” eating it' + (f2(got) !== f2(fixed) ? `, which moved its risk ratio to ${f2(got)}. Without that recall bias it was ${f2(fixed)}.` : '. Your data happened to leave them out, so the numbers didn’t move this time. The script was still biased.')); }
  if (!S.call.garcia) notes.push('You didn’t ask who else came. The Garcias, four sick potato salad eaters, never made it into your data.');
  if (S.dupInData) notes.push(`You counted Eli ${D.bro.last}, who never went to the banquet, as a banquet case. He sat in your “didn’t eat” rows for every food.`);
  const BADP = { slaw: 'blame the coleslaw', close: 'close the rec center kitchen', abx: 'give everyone antibiotics' };
  const badRecs = ['slaw', 'close', 'abx'].filter(k => S.brief.recs[k]).map(k => BADP[k]);
  if (badRecs.length) notes.push(`Your briefing told the league to ${badRecs.join(' and to ')}. ${S.brief.recs.abx ? 'Antibiotics aren’t recommended for uncomplicated Salmonella and can lengthen carriage. ' : ''}${S.brief.recs.close ? 'Closing the kitchen does little once sick handlers are out and the leftovers are with the lab. ' : ''}${S.brief.recs.slaw ? 'Coleslaw wasn’t the cause.' : ''}`.trim());
  if (!S.brief.recs.leftovers) notes.push('Your briefing didn’t mention leftovers. They’re evidence: nobody should eat them, and the lab can culture them, so they get held cold, not thrown out.');
  if (!S.brief.recs.handlers) notes.push('The briefing didn’t keep sick people out of food handling, which is the step that stops the next outbreak.');
  if (!S.brief.recs.concession) notes.push('The league asked about Saturday’s concession stand. The briefing needed a clear answer.');
  if (S.brief.sentAt > DUE) notes.push(`Your briefing went out at ${fmtClock(S.brief.sentAt)}, after the noon deadline. Time spent on the wrong leads came out of the league’s decision time.`);
  if (S.brief.push !== 'a') notes.push('When the health officer pushed back, the stratified analysis was the answer. Practice explaining confounding in two sentences.');
  if (S.dec.nonresp === 'enough') { const full = IC.riskRatio(IC.twoByTwo(D.people, 'potato')).rr, part = truthFood('potato').rr; const fullS = IC.stratified(D.people.filter(q => S.garciaAdded || !q.garcia), 'slaw', 'potato'); notes.push(`You analyzed the 85 survey responders. With all 120, the potato salad risk ratio would have been ${f2(full)} instead of ${f2(part)}, and coleslaw’s adjusted ratio ${f2(fullS.mh)} instead of ${f2(truthStrat().mh)}. Non-response that depends on illness biases your measures.`); }
  if (S.level === 'mha') {
    const bb = S.brief.budget || {}; const tot = budgetTotal();
    const bad = BUDGET.filter(x => x[3] === 'bad' && bb[x[0]]).map(x => x[0]);
    const missed = BUDGET.filter(x => x[3] === 'need' && !bb[x[0]]).map(x => x[1].split(' (')[0].toLowerCase());
    if (tot > BUDGET_CAP) notes.push(`Your budget request came to ${money(tot)} against a ${money(BUDGET_CAP)} line. The health officer had to cut it for you, and you lost the say over what got cut.`);
    if (bad.includes('abx')) notes.push('Culturing all 120 attendees spends half the line on people who stayed well. Stool from the sick and from the food handlers answers the questions that matter.');
    if (bad.includes('closure')) notes.push('Paying for a two-week kitchen closure buys little once the leftovers are with the lab and the food handlers are sorted out.');
    if (bad.includes('ads')) notes.push('A countywide campaign is a big spend for a single-event outbreak. A letter to the 120 attendees reaches the people at risk.');
    if (missed.length) notes.push(`The budget left out ${missed.join(' and ')}. That’s where the evidence for the source and the next case comes from.`);
  }
  if (!notes.length) notes.push('Clean work all the way through. On to the next one.');
  IC.Link.rankNotes(notes, groups, breach);
  const rec = buildRecord(total, groups.map(([n, w, v]) => ({ name: n, basedOn: w, points: v, max: 20 })), notes, breach); recordAttempt(rec);
  const tries = attempts()[S.level] || [rec];
  const trapRows = seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return `<li><b>${esc(t.from)}, “${esc(t.subj)}”</b> ${o ? esc(o[4]) : IC.Written.unansweredHTML(t)}</li>`; }).join('');
  const f = truthFood('potato'); const sx = truthStrat();
  return win('After-action review', 'Case closed', `<div class="wbody" style="display:flex;flex-direction:row;flex-wrap:wrap;gap:24px;align-items:flex-start">
    <div class="folder" style="flex:1 1 320px;min-width:0"><span class="stamp">CLOSED</span><h1 style="font-size:28px;margin:14px 0 10px">The Banquet</h1>
    <dl style="margin:0;display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 12px"><dt class="muted">Agent</dt><dd style="margin:0"><i>Salmonella</i> Enteritidis</dd><dt class="muted">Vehicle</dt><dd style="margin:0">Potato salad</dd><dt class="muted">Cases</dt><dd style="margin:0" class="mono">${pop().filter(q => q.isCase).length} of ${pop().length}</dd><dt class="muted">Key measure</dt><dd style="margin:0" class="mono">RR ${f2(f.rr)}${isU() ? '' : ` (${ci2(f.lo, f.hi)})`}</dd><dt class="muted">Coleslaw</dt><dd style="margin:0" class="mono">crude ${f2(sx.crude)}, adjusted ${f2(sx.mh)}</dd></dl></div>
    <div style="flex:2 1 420px;min-width:0;display:flex;flex-direction:column;gap:14px">
    <div class="row" style="justify-content:space-between"><div class="who"><span class="av" style="background:#6B5BA8">SV</span><div><b>Supervisor</b><div class="small muted">Mon 4:30 PM · ${LEVEL_NAMES[S.level] || ''} · attempt ${tries.length}${tries.length > 1 ? `, first score ${scoreOf(tries[0])}` : ''}</div></div></div><div style="text-align:right"><div class="mono" style="font-size:36px;font-weight:600;line-height:1">${total}</div><div class="small muted">of 100, writing not counted</div></div></div>
    <div>${groups.map(([n, w, v]) => `<div class="skill"><span>${n} <span class="muted small">· ${w}</span></span><span class="bar" aria-hidden="true"><i style="width:${v * 5}%"></i></span><span class="mono" style="text-align:right">${v}/20</span></div>`).join('')}</div>
    <ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${notes.slice(0, notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${notes.length > (notes.top || 3) ? `<details class="rubric" style="max-width:66ch;border:1px solid var(--line);border-radius:8px"><summary>${notes.length - (notes.top || 3)} more ${notes.length - (notes.top || 3) === 1 ? 'note' : 'notes'} on this run</summary><ul style="margin:0;padding:10px 14px 12px 34px;display:grid;gap:6px">${notes.slice(notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>` : ''}
    <h2 style="font-size:17px;margin-top:6px">Your calls and emails</h2><ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${trapRows}</ul>
    ${IC.Written.reviewHTML(written())}
    ${IC.Link.triesLeft(tries.length) > 0 ? `<div class="row"><button class="btn primary" data-act="replay">${IC.Link.data ? 'Replay this case' : 'Replay with a new dataset'}</button><button class="btn" data-act="restart">Start this case over</button></div>` : `<p class="small muted" style="margin:0">You’ve used the ${IC.Link.tries === 1 ? 'one run' : IC.Link.tries + ' runs'} your instructor allowed at this level.</p>`}
    ${IC.Pilot.surveyHTML(S, APPS.map(([k, l]) => [k, l]))}
    ${IC.Export.panelHTML()}</div></div>`);
}

/* ---------- result record: one per finished attempt, kept for the score export (shared/export.js) ---------- */
const CASE = { id: 'banquet', code: 'BNQ-01', title: 'The Banquet', design: 'Cohort (risk ratios)' };
const PUSH_LABEL = { a: 'Used the stratified result (best)', b: 'Leaned on the attack rate and the lab (partial)', c: 'Said it may be both dishes (wrong)' };
const INTERP_OPT = { notind: 'Coleslaw is not an independent risk', partial: 'Some confounding, an association remains', both: 'Coleslaw is a second source', potconf: 'Potato salad’s effect is confounded by coleslaw' };
function buildRecord(total, groups, notes, breach) {
  const X = IC.Export; const ci = !isU(); const T = S.tab, s = S.strat, c = S.curve, b = S.brief;
  const food = k => (FOODS.find(f => f[0] === k) || [k, k])[1];
  const sym = k => IC.SYMPTOM_LABELS[k] || k;
  const tc = truthCurve(); const th = truthFood(HAND); const sx = truthStrat('potato');
  const good = ['leftovers', 'handlers', 'concession', 'trace'], bad = ['slaw', 'close', 'abx'];
  const recText = k => (RECS.find(r => r[0] === k) || [k, k])[1];
  const finishedAt = new Date().toISOString();
  const decisions = seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return { id: t.id, choice: o ? o[1] : null, points: o ? o[2] : 0 }; });
  const row = Object.assign({
    caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title, design: CASE.design,
    level: S.level, levelName: LEVEL_NAMES[S.level], seed: S.seed, startedAt: S.startedAt || null, finishedAt, minutes: X.minutesBetween(S.startedAt, finishedAt),
    score: total, capped: !!breach,
    def_required: S.def.required.map(sym), def_anyof: S.def.minAnyOf > 0 && S.def.anyOf.length ? `${S.def.minAnyOf} of: ${S.def.anyOf.map(sym).join(', ')}` : 'none',
    def_time: S.def.windowHours ? `Onset within ${S.def.windowHours} hours after the meal` : 'none',
    def_sens: S.defStats ? Math.round(S.defStats.sensitivity * 100) : null, def_spec: S.defStats ? Math.round(S.defStats.specificity * 100) : null, def_revised: !!S.defRevised,
    int_style: S.call.open === true ? 'Open' : S.call.open === false ? 'Leading' : 'Not asked', int_whoelse: X.yn(S.call.garcia),
    curve_bin: c.bin ? c.bin + ' hours' : null, curve_shape: ({ point: 'Point source', continuous: 'Continuous common source', propagated: 'Propagated' })[c.shape] || c.shape || null,
    curve_shape_ok: c.shape ? c.shape === 'point' : null,
    curve_reading: c.median !== '' ? `Median incubation ${c.median} h (true ${tc.median} h)` : null, curve_reading_ok: c.median !== '' ? Math.abs(Number(c.median) - tc.median) <= 1 : null,
    measure: 'Risk ratio', hand_exposure: food(HAND),
    hand_pcts: T.ar1 !== '' || T.ar0 !== '' ? `Ate it ${T.ar1}%, didn’t ${T.ar0}% (true ${th.ar1.toFixed(1)}%, ${th.ar0.toFixed(1)}%)` : null,
    hand_ratio: T.rr, hand_ratio_true: fnum(th.rr), hand_ci: ci ? `${T.lo} to ${T.hi}` : null, hand_ci_true: ci ? `${ci2(th.lo, th.hi)} (Katz)` : null, hand_tries: T.tries,
    source_picked: T.vehicle ? food(T.vehicle) : null, source_true: food('potato'), source_ok: T.vehicle ? T.vehicle === 'potato' : null,
    ci_excl: ci ? FOODS.filter(([k]) => T.excl[k]).map(([, n]) => n) : null, ci_excl_true: ci ? FOODS.filter(([k]) => truthFood(k).lo > 1).map(([, n]) => n) : null,
    strat_by: (isE() ? (s.by ? food(s.by) : '') : food('potato')) + (s.byWrong ? ` (after ${s.byWrong} wrong ${s.byWrong === 1 ? 'pick' : 'picks'})` : ''),
    strat_entered: s.rr1 !== '' || s.rr0 !== '' ? `Ate potato salad ${s.rr1}, didn’t ${s.rr0}` : null,
    mh_entered: isU() ? null : s.mh, mh_true: fnum(sx.mh),
    conf_answer: INTERP_OPT[s.interp] || null, conf_ok: s.interp ? confRight(s.interp) : null,
    recs: RECS.filter(([k]) => b.recs[k]).map(([, t]) => t), recs_missed: good.filter(k => !b.recs[k]).map(recText), recs_harmful: bad.filter(k => b.recs[k]).map(recText),
    budget_items: S.level === 'mha' ? BUDGET.filter(([k]) => b.budget[k]).map(([, t, cost]) => `${t.split(' (')[0]} ${money(cost)}`) : null, budget_total: S.level === 'mha' ? budgetTotal() : null,
    bottom_line: b.bottom || null, limitations: isE() ? (b.limits || null) : null, other_notes: b.text || null,
    brief_sent: b.sent ? fmtClock(b.sentAt) : null, brief_late: b.sent ? b.sentAt > DUE : null, pushback: PUSH_LABEL[b.push] || null,
    review_notes: notes.join(' | '), written_flag: writtenFlags()
  }, X.groupCols(groups), X.trapCols(decisions), IC.Pilot.cols(S, Object.fromEntries(APPS.map(([k, l]) => [k, l]).concat([['debrief', 'Review']]))));
  return { format: 'index-case-result', formatVersion: 2, caseId: CASE.id, level: S.level, seed: S.seed, score: total, startedAt: S.startedAt || null, finishedAt, row };
}
window.ICExport = {
  caseId: CASE.id, caseTitle: CASE.title,
  // exit survey answers go onto this run's saved record (shared/pilot.js)
  annotate: fields => {
    S.survey = fields;
    const extra = { survey_difficulty: fields.difficulty || null, survey_stuck: fields.stuck || null, survey_comment: fields.comment || null };
    const put = r => { if (!r) return; if (r.row) Object.assign(r.row, extra); else r.pilot = Object.assign(r.pilot || {}, extra); };
    const a = attempts(); const list = a[S.level] || []; const fin = S.result && S.result.finishedAt;
    put(list.find(r => r && r.finishedAt === fin) || list[list.length - 1]); put(S.result);
    try { localStorage.setItem(IC.Who.attemptsKey(KEY, S && S.student), JSON.stringify(a)); } catch (e) {}
    render(); const h = $('pilot-h'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  },
  rows: () => {
    const a = attempts(); const out = [];
    ['ug', 'mph', 'mha', 'epi'].concat(Object.keys(a).filter(k => !['ug', 'mph', 'mha', 'epi'].includes(k))).forEach(lv => (a[lv] || []).forEach(r => {
      if (r && typeof r === 'object' && r.row) out.push(Object.assign({}, r.row));
      else if (typeof r === 'number') out.push({ caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title, design: CASE.design, level: lv, levelName: LEVEL_NAMES[lv] || lv, score: r, review_notes: 'Older run saved before answers were recorded: score only.' });
    }));
    return IC.Export.numberRuns(out);
  }
};

const VIEWS = { mail: viewMail, forms: viewForms, phone: viewPhone, ll: viewLL, graph: viewGraph, lab: viewLab, tables: viewTables, brief: viewBrief, debrief: viewDebrief };
function focusKey(el) {
  if (!el || el === document.body || !el.closest) return null;
  const d = el.dataset || {}; const zone = el.closest('#bar') ? '#bar' : el.closest('#win') ? '#win' : null; if (!zone) return null;
  const attrs = ['act', 'id', 'v', 'w', 'sh', 'k', 'tour', 'app', 'bind', 'def', 'defnum', 'filter', 'sort', 'hours', 'rec', 'bud', 'excl', 'trap', 'key'];
  let sel = attrs.filter(a => d[a] !== undefined).map(a => `[data-${a}="${CSS.escape(d[a])}"]`).join('');
  if (el.name) sel += `[name="${CSS.escape(el.name)}"]`;
  if (el.type === 'radio' || el.type === 'checkbox') sel += `[value="${CSS.escape(el.value)}"]`;
  if (!sel && el.id) sel = '#' + CSS.escape(el.id);
  return sel ? { zone, sel } : null;
}
let lastView = null;
function render() {
  const fk = focusKey(document.activeElement);
  const oldNotes = new Set([...$('win').querySelectorAll('.note, .b.them')].map(n => n.textContent));
  const view = (S.level || '') + ':' + S.app;
  IC.Pilot.track(S);
  $('win').innerHTML = !S.level ? viewStart() : (VIEWS[S.app] || viewMail)();
  renderBar(); renderSide();
  renderCalc();
  IC.Stack($('win'));
  save();
  const fresh = [...$('win').querySelectorAll('.note, .b.them')].filter(n => !oldNotes.has(n.textContent));
  const changed = lastView !== null && view !== lastView; lastView = view;
  if (fresh.length && !changed) say(fresh.map(n => n.textContent).join(' '));
  if (!fk) return;
  const title = $('win').querySelector('.wtitle');
  if (changed) { if (title) title.focus({ preventScroll: true }); return; }
  const same = document.querySelector(fk.zone + ' ' + fk.sel);
  if (same && !same.disabled) { same.focus({ preventScroll: true }); return; }
  const target = fresh.length ? fresh[fresh.length - 1] : title;
  if (target) { if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
}
function say(msg) { const r = $('sr'); if (!r) return; r.textContent = ''; setTimeout(() => { r.textContent = msg; }, 60); }

/* ---------- calculator: + - * / ( ) with a tiny parser ---------- */
function calcEval(src) {
  const clean = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/√/g, 'sqrt').replace(/\s+/g, '');
  const toks = clean.match(/ln|exp|sqrt|\d*\.?\d+|[-+*/()^]/g);
  if (!toks || toks.join('') !== clean) return NaN;
  let i = 0;
  const peek = () => toks[i], next = () => toks[i++];
  const FN = { ln: Math.log, exp: Math.exp, sqrt: Math.sqrt };
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const o = next(); const r = term(); v = o === '+' ? v + r : v - r; } return v; }
  function term() { let v = unary(); while (peek() === '*' || peek() === '/') { const o = next(); const r = unary(); v = o === '*' ? v * r : v / r; } return v; }
  function unary() { if (peek() === '-') { next(); return -unary(); } return power(); }
  function power() { const b = atom(); if (peek() === '^') { next(); return Math.pow(b, unary()); } return b; }
  function atom() { const t = next(); if (FN[t]) { if (next() !== '(') throw 0; const v = expr(); if (next() !== ')') throw 0; return FN[t](v); } if (t === '(') { const v = expr(); if (next() !== ')') throw 0; return v; } const n = Number(t); if (t === undefined || isNaN(n)) throw 0; return n; }
  try { const v = expr(); return i === toks.length ? v : NaN; } catch (e) { return NaN; }
}
function renderCalc() {
  const c = $('calc'); c.hidden = !S.calcOpen; if (!S.calcOpen) return;
  if (!c.dataset.built) {
    c.dataset.built = '1';
    c.innerHTML = `<div class="row" style="justify-content:space-between"><b>Calculator</b><button class="trayb" data-act="calc" aria-label="Close calculator">✕</button></div><label class="small" for="calcin" style="color:#A9B6C2">Type or tap. Examples: (40/60)/(6/60) · ln(6.67) · exp(1.9) · √(1/40)</label><input id="calcin" type="text" inputmode="decimal" autocomplete="off"><output id="calcout" aria-live="polite"></output><div class="keys">${['ln(', 'exp(', '√(', '^', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', '+', ')', 'C', '⌫', '='].map(k => `<button data-key="${k}" class="${'/*-+()=^'.includes(k) || k.length > 1 ? 'op' : ''}" aria-label="${k === '√(' ? 'square root' : k === '⌫' ? 'delete' : k}">${k}</button>`).join('')}</div>`;
  }
  const inp = $('calcin'); if (inp.value !== S.calcExpr) inp.value = S.calcExpr;
  const v = calcEval(S.calcExpr);
  $('calcout').textContent = S.calcExpr ? (isFinite(v) ? '= ' + (Math.round(v * 10000) / 10000) : '…') : '';
}

/* ---------- actions ---------- */
function setPath(path, val) { const [a, b] = path.split('.'); S[a][b] = val; }
function lockDef() {
  if (!S.def.required.length && !(S.def.anyOf.length && S.def.minAnyOf > 0)) { toast('Pick at least one symptom a case must have.'); return; }
  if (!S.def.windowHours) { toast('Choose an onset window.'); return; }
  S.defApplied = true; syncData(); S.defStats = IC.applyDefinition(D.people.slice(), S.def); syncData();
  S.pts.def = Math.max(0, Math.min(20, Math.round(20 - 40 * (1 - S.defStats.sensitivity) - 40 * (1 - S.defStats.specificity))));
  advance(at(1, 11, 10)); S.defLockedAt = now(); toast('Case definition locked'); render();
}
function reviseDef() {
  S.defApplied = false; S.defRevised = true; syncData();
  S.curve = { bin: 0, shape: '', median: '', readDone: false, msg: '' };
  S.tab = { lo: '', hi: '', ar1: '', ar0: '', rr: '', tries: 0, done: false, msg: '', vehicle: '', excl: {}, read: false, rmsg: '' };
  S.delay = (S.delay || 0) + 60; S.app = 'forms'; toast('Definition reopened. That cost an hour.'); render();
}
function curveFor(bin) { const c = IC.epiCurve(pop(), bin); const n = Math.ceil(72 / bin); const bins = Array(n).fill(0); c.bins.forEach((b, i) => { if (i < n) bins[i] = b.n; }); return { bins, n: c.n, median: c.median }; }

function readCurve() {
  const t = truthCurve(); const c = S.curve;
  if (!c.bin) { toast('Pick a bin width first.'); return; }
  if (!c.shape || c.median === '') { toast('Pick a pattern and enter the median.'); return; }
  const ratio = c.bin / t.median; S.pts.curve = ratio >= 1 / 8 && ratio <= 1 / 3 ? 10 : ratio > 1 / 3 && ratio <= 0.6 || ratio >= 1 / 16 && ratio < 1 / 8 ? 5 : 0;
  S.pts.shape = c.shape === 'point' ? 5 : 0;
  S.pts.median = Math.abs(num(c.median) - t.median) <= 1 ? 5 : Math.abs(num(c.median) - t.median) <= 3 ? 2 : 0;
  c.readDone = true;
  c.msg = (c.shape === 'point' ? 'Everyone fell ill within one incubation period of a single meal: point source.' : 'Everyone was exposed at one meal and fell ill within one incubation period, so this is a point source.') +
    ` The median onset is ${t.median} h after the meal` + (S.pts.median === 5 ? ', which matches yours.' : `; you entered ${esc(c.median)} h.`) +
    (S.pts.curve === 10 ? ` A ${c.bin}-hour bin is a good fit: about a quarter to a third of the median incubation.` : ` A ${c.bin}-hour bin ${c.bin > t.median / 3 ? 'is wide enough to hide the shape' : 'is so narrow the shape looks ragged'}. A common rule is a bin of about a quarter to a third of the median incubation.`);
  c.msg += ' Checking onset times with families took until the next morning.';
  advance(at(2, 9, 0)); render();
}
function checkHand() {
  const T = S.tab; const tr = truthFood(HAND); T.tries++;
  const ok = { ar1: closeAR(T.ar1, tr.ar1), ar0: closeAR(T.ar0, tr.ar0), rr: closeRR(T.rr, tr.rr) };
  if (!isU()) {
    const tb = testBasedCI(tr.t, tr.rr);
    const near = (v, x) => Math.abs(num(v) - x) <= Math.max(0.06, 0.02 * x);
    ok.ci = !isFinite(tr.lo) || !isFinite(tr.hi) ? IC.Link.isNA(T.lo) && IC.Link.isNA(T.hi) : (near(T.lo, tr.lo) && near(T.hi, tr.hi)) || (near(T.lo, tb.lo) && near(T.hi, tb.hi));
  }
  if (Object.values(ok).every(Boolean)) {
    T.done = true; S.pts.hand = T.tries === 1 ? 10 : 5;
    T.msg = `Right. Coleslaw eaters were ${f2(tr.rr)} times as likely to be cases${isU() ? '' : `, 95% CI ${ci2(tr.lo, tr.hi)}`}. Now read the whole table.`;
  } else if (isE()) T.msg = `Not right yet. Recheck ${[!ok.ar1 && 'the attack rate for people who ate it', !ok.ar0 && 'the attack rate for people who didn’t', !ok.rr && 'the risk ratio', !ok.ci && 'the interval'].filter(Boolean).join(', ')}.`;
  else if (!ok.ar1 || !ok.ar0) { const v = num(!ok.ar1 ? T.ar1 : T.ar0); T.msg = v > 0 && v < 1 ? 'Enter attack rates as percents, like 66.7, not 0.667.' : 'Attack rate = cases ÷ everyone in that row (cases plus non-cases), times 100.'; }
  else if (!ok.rr) { const v = num(T.rr); T.msg = Math.abs(v - 1 / tr.rr) <= Math.max(0.011, 0.01 / tr.rr) ? `${esc(T.rr)} has the unexposed group on top. Risk ratio = attack rate in people who ate it ÷ attack rate in people who didn’t.` : 'Risk ratio = attack rate in people who ate it ÷ attack rate in people who didn’t. Round to two decimals.'; }
  else T.msg = 'Check the confidence interval: exp(ln RR ± 1.96 × SE), SE = √(1/a − 1/(a+b) + 1/c − 1/(c+d)). Round to two decimals.';
  render();
}
function readTab() {
  const T = S.tab; if (!T.vehicle) { toast('Pick the most likely vehicle.'); return; }
  const vOk = T.vehicle === 'potato';
  S.pts.vehicle = vOk ? (isU() ? 10 : 5) : 0;
  let msg = vOk ? 'Potato salad has by far the highest risk ratio.' : `${FOODS.find(f => f[0] === T.vehicle)[1]} isn’t it. Potato salad has by far the highest risk ratio.`;
  if (!isU()) {
    const truth = FOODS.filter(([k]) => { const r = truthFood(k); return r.lo > 1 || r.hi < 1; }).map(([k]) => k);
    const picked = FOODS.filter(([k]) => T.excl[k]).map(([k]) => k);
    const wrong = FOODS.filter(([k]) => truth.includes(k) !== picked.includes(k)).length;
    S.pts.excl = wrong === 0 ? 5 : wrong === 1 ? 2 : 0;
    const names = truth.map(k => FOODS.find(f => f[0] === k)[1].toLowerCase());
    msg += ` The CIs that exclude 1: ${names.join(' and ') || 'none'}.` + (truth.includes('slaw') ? ' Coleslaw clears 1 too, which is worth a closer look before you act on it.' : '');
  } else msg += ' Coleslaw’s ratio is above 1 too. Before you blame it, check what else coleslaw eaters ate.';
  T.read = true; T.rmsg = msg; advance(at(2, 10, 0)); toast('New mail from the league'); render();
}
function stratBy() {
  const s = S.strat; if (!s.by) { toast('Choose a food to stratify by.'); return; }
  if (s.by === 'potato') { s.byOk = true; s.bymsg = ''; render(); return; }
  const tx = truthStrat(s.by); s.byWrong++;
  s.bymsg = `Split by ${FOODS.find(f => f[0] === s.by)[1].toLowerCase()}, coleslaw’s ratio ${Math.abs(tx.mh - tx.crude) / tx.crude < 0.1 ? 'barely moves' : 'moves some, but another food explains more of it'} (crude ${f2(tx.crude)}, adjusted ${f2(tx.mh)}). A confounder has to be linked to coleslaw and to illness. Try again.`;
  render();
}
function checkStrat() {
  const s = S.strat; const tx = truthStrat(); s.tries++;
  const g1 = tx.strata[1], g0 = tx.strata[0];
  const rr1 = IC.riskRatio(g1).rr, rr0 = IC.riskRatio(g0).rr;
  const rok1 = closeRR(s.rr1, rr1), rok0 = closeRR(s.rr0, rr0), mok = isU() || closeRR(s.mh, tx.mh);
  if (rok1 && rok0 && mok) {
    s.tablesOk = true; S.pts.strat = Math.max(0, (s.tries === 1 ? 10 : 5) - 3 * (s.byWrong || 0));
    const small = [g1, g0].filter(g => g.a + g.c < 8).length;
    s.msg = `Coleslaw’s risk ratio is ${f2(rr1)} among potato salad eaters and ${f2(rr0)} among non-eaters, against ${f2(tx.crude)} before you split them.${isU() ? '' : ` Mantel-Haenszel adjusted: ${f2(tx.mh)}${isFinite(adjCI().lo + adjCI().hi) ? ` (95% CI ${ci2(adjCI().lo, adjCI().hi)})` : ''}.`}${small ? ` The non-eater table rests on only ${g0.a + g0.c} cases, so its ratio can swing a lot.` : ''}`;
  } else s.msg = isE() ? `Recheck ${[!rok1 && 'the ratio for potato salad eaters', !rok0 && 'the ratio for non-eaters', !mok && 'the adjusted ratio'].filter(Boolean).join(', ')}.` : (!rok1 || !rok0 ? 'Check the risk ratios: coleslaw attack rate ÷ no-coleslaw attack rate, inside each table.' : 'Stratum ratios are right. Mantel-Haenszel RR = Σ(a(c+d)/N) ÷ Σ(c(a+b)/N), summed over both tables.');
  render();
}
function interp() {
  const s = S.strat; if (!s.interp) { toast('Pick a conclusion.'); return; }
  const tx = truthStrat(); const cat = stratCat();
  s.done = true; S.pts.interp = confRight(s.interp) ? 10 : (cat === 'partial' && s.interp === 'notind') ? 4 : 0;
  const nums = `Inside the two potato salad groups, coleslaw’s ratios are ${f2(IC.riskRatio(tx.strata[1]).rr)} and ${f2(IC.riskRatio(tx.strata[0]).rr)}; adjusted, ${f2(tx.mh)}, against ${f2(tx.crude)} crude.`;
  if (cat === 'notind') s.msg = (s.interp === 'notind' ? 'Right. ' : 'Not quite. ') + nums + ' Once you hold potato salad steady, coleslaw adds little, so its crude link was mostly confounding. Potato salad was the source.';
  else if (cat === 'unclear') s.msg = (confRight(s.interp) ? 'Right. ' : 'Not quite. ') + nums + ` ${isU() ? 'What’s left rests on few cases' : `The adjusted interval, ${ci2(adjCI().lo, adjCI().hi)}, includes 1`}, so this data can’t show that coleslaw adds risk of its own, and it can’t rule out a small one. “No clear risk of its own” and “something may remain, so keep checking” are both fair readings. Potato salad was the source.`;
  else s.msg = (s.interp === 'partial' ? 'Right. ' : 'Not quite. ') + nums + ' Adjusting shrinks coleslaw’s link but doesn’t erase it. In this data that may be real, or it may come from who ended up in your sample. Say so rather than clearing coleslaw or blaming it.';
  advance(at(2, 10, 30)); render();
}
function sendBrief() {
  const r = S.brief.recs; const good = ['leftovers', 'handlers', 'concession', 'trace'], bad = ['slaw', 'close', 'abx'];
  if (!Object.values(r).some(Boolean)) { toast('Pick at least one recommendation.'); return; }
  if ((S.brief.bottom || '').trim().length < 20 || !IC.Written.enough(S.brief.bottom, 5)) { toast('Write your bottom line for the league first, in a full sentence.'); return; }
  if (isE() && ((S.brief.limits || '').trim().length < 60 || !IC.Written.enough(S.brief.limits, 12))) { toast('Write your limitations section first, a few sentences.'); return; }
  if (S.level === 'mha' && !Object.values(S.brief.budget || {}).some(Boolean)) { toast('Fill in the budget request first.'); return; }
  if (S.level === 'mha') S.pts.budget = budgetScore();
  S.pts.recs = Math.max(0, Math.min(6, good.filter(k => r[k]).length * 1.5 - bad.filter(k => r[k]).length * 2));
  advance(at(2, 10, 45)); S.brief.sentAt = now(); S.pts.late = S.brief.sentAt > DUE ? -4 : 0;
  S.clock += 10; S.brief.sent = true; S.app = 'mail'; S.mailOpen = 'm8'; S.mailView = 'read'; toast('Briefing sent. The health officer replied.'); render();
}
function sendPush() {
  if (!S.brief.push) { toast('Pick a reply.'); return; }
  S.pts.push = S.brief.push === 'a' ? 6 : S.brief.push === 'b' ? 2 : 0;
  S.brief.done = true; toast('Case closed. Your review is in the mail.'); render();
}

document.addEventListener('click', e => {
  const k = e.target.closest('[data-key]');
  if (k) { const v = k.dataset.key; if (v === 'C') S.calcExpr = ''; else if (v === '⌫') S.calcExpr = S.calcExpr.slice(0, -1); else if (v === '=') { const r = calcEval(S.calcExpr); if (isFinite(r)) S.calcExpr = String(Math.round(r * 10000) / 10000); } else S.calcExpr += v; renderCalc(); save(); return; }
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  if (a === 'open') { S.app = id; if (id === 'debrief') S.read.m9 = true; render(); $('win').scrollIntoView({ block: 'start' }); return; }
  if (a === 'mail') { S.app = 'mail'; S.mailOpen = id; S.mailView = 'read'; render(); if (IC.Mailbox.phone()) $('win').scrollIntoView({ block: 'start' }); return; }
  if (a === 'inbox') { S.mailView = 'list'; render(); $('win').scrollIntoView({ block: 'start' }); return; }
  if (a === 'mailtab') { S.mailTab = el.dataset.v; render(); return; }
  if (a === 'calc') { S.calcOpen = !S.calcOpen; render(); if (S.calcOpen) { const i = $('calcin'); if (i) i.focus(); } return; }
  if (a === 'theme') { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; return; }
  if (a === 'lockdef') return lockDef();
  if (a === 'level') { const who = IC.Who.take(); if (!who) { toast('Type your name or student ID first.'); const i = $('ic-who'); if (i) i.focus(); return; } { const prev = IC.Who.saved(KEY, who); if (prev && prev.v === S.v && prev.level === el.dataset.v && !prev.scored && prev.seed) { S = prev; build(); render(); toast('Welcome back. Picking up your saved run.'); return; } } S.student = who; if (el.disabled || (IC.Link.level && el.dataset.v !== IC.Link.level) || IC.Link.triesLeft((attempts()[el.dataset.v] || []).length) <= 0) return; S.level = el.dataset.v; S.mha = S.level === 'mha'; S.startedAt = new Date().toISOString(); S.app = 'mail'; render(); return; }
  if (a === 'trap') return sendTrap(id);
  if (a === 'callstart') { S.call.step = 1; render(); return; }
  if (a === 'callq') { S.call.open = el.dataset.v === 'open'; S.pts.open = S.call.open ? 4 : 0; S.call.step = 2; syncData(); render(); return; }
  if (a === 'callg') { S.call.garcia = el.dataset.v === 'yes'; S.pts.garcia = S.call.garcia ? 4 : 0; S.call.step = 3; S.garciaAdded = S.call.garcia; advance(at(1, 20, 0)); toast('Calls done for the day. New mail is in.'); render(); return; }
  if (a === 'binw') { S.curve.bin = +el.dataset.w; render(); return; }
  if (a === 'readcurve') return readCurve();
  if (a === 'labseen') { S.labSeen = true; advance(at(2, 9, 20)); render(); return; }
  if (a === 'revisedef') return reviseDef();
  if (a === 'checkhand') return checkHand();
  if (a === 'readtab') return readTab();
  if (a === 'stratby') return stratBy();
  if (a === 'checkstrat') return checkStrat();
  if (a === 'interp') return interp();
  if (a === 'sendbrief') return sendBrief();
  if (a === 'push') return sendPush();
  if (a === 'replay') { if (IC.Link.triesLeft((attempts()[S.level] || []).length) <= 0) return; S = fresh(IC.Link.data ? IC.Link.seed('banquet', 'banquet-2026') : 'banquet-' + Math.random().toString(36).slice(2, 8)); build(); render(); toast(IC.Link.data ? 'Same dataset as everyone on your link. Fresh start.' : 'New dataset. Same banquet, different people.'); return; }
  if (a === 'notme') { save(); IC.Who.clear(); S = fresh(); build(); render(); toast('Saved. The next person can start their own run.'); return; }
  if (a === 'restart') { if (S.scored && IC.Link.triesLeft((attempts()[S.level] || []).length) <= 0) return; if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Tap again to erase your progress'; return; } S = fresh(S.seed); build(); render(); toast('Case restarted'); return; }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'calcin') { S.calcExpr = t.value; renderCalc(); save(); return; }
  if (t.dataset.bind) { setPath(t.dataset.bind, t.value); save(); return; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (IC.DefRows.change(t, S.def)) { render(); save(); return; }
  if (t.dataset.def) { const arr = S.def[t.dataset.def]; const i = arr.indexOf(t.value); if (t.checked && i < 0) arr.push(t.value); if (!t.checked && i >= 0) arr.splice(i, 1); if (t.dataset.def === 'required') { const j = S.def.anyOf.indexOf(t.value); if (t.checked && j >= 0) S.def.anyOf.splice(j, 1); render(); } save(); return; }
  if (t.dataset.defnum) { S.def[t.dataset.defnum] = Number(t.value); save(); return; }
  if (t.dataset.filter) { S.ll.filters[t.dataset.filter] = t.value; render(); return; }
  if (t.dataset.sort) { S.ll.sort = t.value; render(); return; }
  if (t.dataset.hours) { S.ll.hours = t.checked; render(); return; }
  if (t.dataset.trap) { (S.trapSel = S.trapSel || {})[t.dataset.trap] = t.value; save(); return; }
  if (t.dataset.rec) { S.brief.recs[t.dataset.rec] = t.checked; save(); return; }
  if (t.dataset.bud) { S.brief.budget[t.dataset.bud] = t.checked; render(); return; }
  if (t.dataset.excl) { S.tab.excl[t.dataset.excl] = t.checked; save(); return; }
  if (t.dataset.bind && (t.type === 'radio' || t.tagName === 'SELECT')) { setPath(t.dataset.bind, t.value); save(); return; }
});
document.addEventListener('keydown', e => { if (e.target.id === 'calcin' && e.key === 'Enter') { const r = calcEval(S.calcExpr); if (isFinite(r)) { S.calcExpr = String(Math.round(r * 10000) / 10000); renderCalc(); save(); } } });

IC.Sheet.bind(() => S && S.ll, render, save);
IC.Tour.bind(KEY, () => S && S.app, render, toast);
render();
})();
