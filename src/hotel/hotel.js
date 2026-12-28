(function () {
'use strict';
/* Index Case, Case 02: The Hotel. On the job build.
   Same desktop, levels, traps, clock and accessibility handling as The Banquet; the analysis is a case-control study. */
const KEY = 'ic-hotel-onthejob-v1';
const CASE = { id: 'hotel', code: 'KPH-02', title: 'The Hotel' };
document.documentElement.lang = document.documentElement.lang || 'en';
const EXPOS = [['spa', 'Spa (hot tub)'], ['pool', 'Pool'], ['fountain', 'Lobby fountain'], ['gym', 'Fitness room'], ['restaurant', 'Hotel restaurant'], ['conference', 'Realtors’ conference']];
const EXSHORT = { spa: 'Spa', pool: 'Pool', fountain: 'Fount.', gym: 'Gym', restaurant: 'Rest.', conference: 'Conf.' };
const CRIT = ['pneumonia', 'fever', 'cough', 'sob', 'myalgia', 'headache', 'diarrhea', 'confusion', 'ua', 'cx'];
const CRIT_LABEL = { pneumonia: 'Pneumonia on chest X-ray', fever: 'Fever', cough: 'Cough', sob: 'Shortness of breath', myalgia: 'Muscle aches', headache: 'Headache', diarrhea: 'Diarrhea', confusion: 'Confusion', ua: 'Urine antigen positive', cx: 'Legionella grown in culture' };
const CRIT_SHORT = { pneumonia: 'Pn', fever: 'F', cough: 'C', sob: 'SOB', myalgia: 'My', headache: 'H', diarrhea: 'D', confusion: 'Cn', ua: 'UAT', cx: 'Cx' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const dl = (d, wd) => IC.hotelDayLabel(d, wd);

function fresh(seed) {
  return {
    v: 1, case: 'hotel', seed: seed || IC.Link.seed('hotel', 'hotel-2026'), level: null, startedAt: null, dec: {}, app: 'mail', mailOpen: 'm1', read: {},
    def: { required: [], anyOf: [], minAnyOf: 0, minAfterArrive: -1, maxAfterLeave: 0 },
    defApplied: false, defStats: null, defLockedAt: 0, defRevised: false,
    call: { step: 0, open: null, others: null }, outAdded: false, dupInData: false,
    curve: { bin: 0, shape: '', meaning: '', readDone: false, msg: '' },
    ll: { filters: {}, gap: false, sort: 'id' },
    env: { sites: {}, sent: false, sentAt: 0, read: '', done: false, msg: '' },
    labSeen: false,
    tab: { or: '', lo: '', hi: '', pc: '', pk: '', tries: 0, done: false, msg: '', vehicle: '', excl: {}, mean: '', read: false, rmsg: '' },
    strat: { by: '', byOk: false, byWrong: 0, bymsg: '', or1: '', or0: '', mh: '', interp: '', tries: 0, tablesOk: false, done: false, msg: '' },
    match: { mh: '', interp: '', tries: 0, ok: false, done: false, msg: '' },
    brief: { recs: {}, budget: {}, text: '', bottom: '', limits: '', sent: false, sentAt: 0, push: '', done: false },
    clock: 1 * 1440 + 8 * 60 + 12, delay: 0,
    calcOpen: false, calcExpr: '', scored: false,
    pts: { def: 0, curve: 0, shape: 0, meaning: 0, hand: 0, vehicle: 0, excl: 0, mean: 0, strat: 0, interp: 0, match: 0, matchInterp: 0, env: 0, envRead: 0, open: 0, others: 0, recs: 0, bottom: 0, push: 0, late: 0, budget: 0, lim: 0 }
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(IC.Who.runKey(KEY)) || 'null'); } catch (e) { S = null; }
if (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.S) S = window.claude.hot.data.S;
if (!S || S.v !== 1 || S.case !== 'hotel') S = fresh();
// A link that sets the level starts a new run if the saved one is at another level (finished runs stay in the record).
if (IC.Link.level && S.level && S.level !== IC.Link.level) S = fresh();
if (window.claude && window.claude.hot && window.claude.hot.snapshot) { try { window.claude.hot.snapshot(() => ({ S })); } catch (e) {} }

let D;
function build() {
  D = IC.buildHotel(S.seed);
  D.reports.forEach(p => { p.fountain0 = p.fountain; p.isCase = 0; });
  const local = D.reports.filter(p => p.target && !p.outstate);
  D.callee = local.filter(p => p.spa && p.pool && p.week === 2 && p.onset - p.checkin > 2).sort((a, b) => a.onset - b.onset)[0] || local.filter(p => p.spa).sort((a, b) => a.onset - b.onset)[0];
  const r = IC.prng(IC.hashSeed(S.seed + '-h'));
  const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  // recall bias: the leading question pushes a guest's fountain theory, and cases who never sat there later
  // "remember" it: two from the field team's calls, plus the person on the phone if they hadn't been
  D.biasIds = new Set(pick(local.filter(p => !p.fountain && p !== D.callee), 2).concat(D.callee.fountain ? [] : [D.callee]).map(p => p.id));
  // one patient reported again after a transfer between hospitals
  const orig = local.filter(p => p.spa && p !== D.callee && p.source === 'County General' && !p.isolate)[0] || local.filter(p => p.spa && p !== D.callee)[0];
  D.dupOf = orig;
  D.dup = Object.assign({}, orig, { id: D.reports.length + 1, source: 'Lakeshore Medical', dup: 1, sym: Object.assign({}, orig.sym), isCase: 0 });
  const firsts = ['Sam', 'Jordan', 'Robin', 'Casey', 'Morgan', 'Alex', 'Jamie', 'Taylor'];
  D.proxy = firsts[IC.hashSeed(S.seed) % firsts.length];
  syncData();
}
function syncData() {
  D.reports.forEach(p => { p.fountain = (S.call.open === false && D.biasIds.has(p.id)) ? 1 : p.fountain0; });
  D.dup.fountain = D.dupOf.fountain;
  const reps = D.reports.concat([D.dup]);
  if (S.defApplied) reps.forEach(p => { p.isCase = IC.isHotelCase(p, S.def) ? 1 : 0; });
  else reps.forEach(p => { p.isCase = 0; });
}
const LV = () => S.level || 'mph';
const isU = () => LV() === 'ug', isE = () => LV() === 'epi';
function hint(t) { return isE() ? '' : t; }
const at = (d, h, m) => d * 1440 + h * 60 + m;
const now = () => S.clock + (S.delay || 0);
const DUE = at(3, 12, 0), CTRL_T = at(2, 7, 30), LAB_T = at(1, 13, 0), ENV_LAG = 26 * 60;
function reportsVisible() { let R = D.reports.filter(p => S.outAdded || !p.outstate); if (S.dupInData) R = R.concat([D.dup]); return R; }
function controlsReady() { return now() >= CTRL_T; }
function controls() { return isE() ? D.matched : D.controls; }
function pop() { return reportsVisible().filter(p => p.isCase).concat(controlsReady() ? controls() : []); }
function cases() { return reportsVisible().filter(p => p.isCase); }
build();
function save() { try { localStorage.setItem(IC.Who.runKey(KEY, S.student), JSON.stringify(S)); } catch (e) {} }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3200); }
function fmtClock(m) { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60; const hh = ((h + 11) % 12) + 1; return DAYS[d % 7] + ' ' + hh + ':' + String(mi).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
function caseDay(m) { return Math.floor(m / 1440) + 1; }
function advance(to) { if (to > S.clock) S.clock = to; }
function shuffled(arr, salt) { const r = IC.prng(IC.hashSeed(S.seed + '-' + salt)); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function stay(p) { const a = dl(p.checkin), b = dl(p.checkout); return a + ' to ' + (a.slice(0, 3) === b.slice(0, 3) ? b.slice(4) : b); }
const f2 = x => x == null ? 'not defined' : isFinite(x) ? x.toFixed(2) : x === Infinity ? '∞' : 'not defined';
const fnum = x => isFinite(x) ? +x.toFixed(2) : null;
const ci2 = (lo, hi) => isFinite(lo) && isFinite(hi) ? `${f2(lo)} to ${f2(hi)}` : 'not defined';
function num(v) { if (v === null || v === undefined) return NaN; const s = String(v).replace('%', '').trim(); return s === '' ? NaN : Number(s); }
function closeP(v, truth) { return Math.abs(num(v) - truth) <= 0.151; }
function closeR(v, truth) { if (!isFinite(truth)) return IC.Link.isNA(v); return Math.abs(num(v) - truth) <= Math.max(0.011, 0.01 * truth); }

/* ---------- truth from the engine ---------- */
function truthExp(key) { const t = IC.twoByTwo(pop(), key); const o = IC.orWithCI(t); return { t, pc: t.a / (t.a + t.c) * 100, pk: t.b / (t.b + t.d) * 100, or: o.or, lo: o.lo, hi: o.hi, tbLo: o.tbLo, tbHi: o.tbHi }; }
function truthStrat(by) { return IC.stratified(pop(), 'pool', by || 'spa'); }
function adjCI() { return IC.mhORci(truthStrat().strata); }
function stratCat() { return IC.confounding(adjCI()); }
// When the adjusted ratio is raised but its interval includes 1, both careful readings are right.
function confOk(cat, ans) { return cat === 'unclear' ? ans === 'notind' || ans === 'partial' : ans === cat; }
function weekStrata() { return [1, 2, 3].map(w => IC.twoByTwo(pop().filter(p => p.week === w), 'spa')); }
function matchTruth() { const st = weekStrata(); return { strata: st, mh: IC.mhOR(st), crude: IC.oddsRatio(IC.twoByTwo(pop(), 'spa')).or }; }
const CURVE_START = 8, CURVE_END = 35;
function curveFor(bin) {
  const cs = cases().filter(p => p.onset != null); const n = Math.ceil((CURVE_END - CURVE_START) / bin); const bins = Array(n).fill(0);
  cs.forEach(p => { const i = Math.max(0, Math.min(n - 1, Math.floor((p.onset - CURVE_START) / bin))); bins[i]++; });
  const on = cs.map(p => p.onset); return { bins, n: cs.length, first: on.length ? Math.min(...on) : NaN, last: on.length ? Math.max(...on) : NaN };
}

/* ---------- tasks ---------- */
function tasks() {
  return [
    ['Read the hospital report and the supervisor email', !!(S.read.m1 && S.read.m3), 'mail'],
    ['Write a case definition before any calls', S.defApplied, 'forms'],
    ['Interview someone who got sick', S.call.step >= 3, 'phone'],
    ['Send an environmental sampling plan', S.env.sent, 'lab'],
    ['Plot and read the epi curve', S.curve.readDone, 'graph'],
    ['Check the patients’ lab results', S.labSeen, 'lab'],
    ['Read the case-control table', S.tab.read, 'tables'],
    [isU() ? 'Is the pool confounded?' : 'Check for confounding', S.strat.done, 'tables'],
    ...(isE() ? [['Account for how controls were matched', S.match.done, 'tables']] : []),
    ['Brief the health officer by Thu noon', S.brief.done, 'brief']
  ];
}
/* ---------- traps: plausible calls and emails with delayed costs ---------- */
const LEVEL_NAMES = { ug: 'Undergraduate', mph: 'MPH', mha: 'MHA', epi: 'Epidemiology major' };
function traps() {
  const pl = S.tab.read ? truthExp('pool') : null;
  const poolLine = pl ? `The pool’s odds ratio is ${f2(pl.or)}${!isU() && pl.lo > 1 ? ' and the confidence interval doesn’t cross 1' : ', which is big'}.` : 'The pool looks bad too.';
  return [
    { id: 'theory', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 8, 40), from: 'Guest who stayed in September', av: '#8A5A2B', ini: 'GS', subj: 'It was the fountain',
      body: [isU() ? 'Everyone online is saying it was the lobby fountain. My wife sat next to it every morning and now she has pneumonia. Why isn’t it shut off already?' : 'My wife sat next to the lobby fountain every morning, and now she has pneumonia. I read that fountains can spread Legionnaires’. Has anyone looked at it?'],
      opts: [['lead', 'Make the fountain your lead: call the hotel engineer about it this morning and add fountain questions to the interviews', 0, 120, 'You spent two hours on one guest’s theory, and your questions leaned toward it. The fountain belongs on the sampling list with every other water source, but locking onto the first story you hear is how investigations go off track.'],
        ['log', 'Thank them and note the fountain as one of the water sources to check', 2, 0, 'Right. Fountains have caused Legionnaires’ outbreaks, so it’s a fair lead. Logging it and keeping the questionnaire neutral protects the rest of your data.'],
        ['no', 'Reassure them that fountains don’t spread Legionnaires’', 0, 0, 'Decorative fountains have caused Legionnaires’ outbreaks. Ruling a source out by reassurance, before any data, costs trust when it turns out to be wrong.']] },
    { id: 'list', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 9, 5), from: 'Hotel general manager', av: '#1F5FA8', ini: 'GM', subj: 'Guests you can talk to',
      body: ['Your team asked for guests to compare with the sick ones. I can send the 40 or so guests who filed complaints this month. They’re motivated and will pick up the phone. Or I can pull people who traveled with the sick guests, since they stayed the same nights.'],
      opts: [['complaints', 'The guests who complained are a good start. Send those', 0, 180, 'Guests who complained aren’t a sample of the people the cases came from, and they may have used the hotel differently. You lost three hours redrawing controls at random from the registry.'],
        ['companions', 'Use the travel companions. They stayed the same nights', 0, 60, 'Companions usually did the same things as the case. Controls who share the exposure pull the odds ratio toward 1. That’s overmatching. Redrawing them cost an hour.'],
        ['random', isE() ? 'Send the full September registry. We’ll pick three per case at random from the same check-in weeks' : 'Send the full September registry. We’ll pick controls at random from guests who didn’t get sick', 2, 0, 'Right. Controls should come from the same population the cases came from, picked without regard to what they did at the hotel.']] },
    { id: 'lab', lv: ['mph', 'epi'], when: () => true, t: at(1, 9, 40), from: 'State lab', av: '#7A2E22', ini: 'SL', subj: 'Specimens from the patients',
      body: ['The hospitals are only running urine antigen tests on these patients. Do you want us to ask them for anything else?'],
      opts: [['uaonly', 'Urine antigen is enough. It’s fast and catches most cases', 1, 0, 'Fast, but the urine test only detects Legionella pneumophila serogroup 1, misses some of those too, and gives no isolate. Without isolates the lab can’t compare the patients with the spa or the fountain.'],
        ['culture', 'Yes. Ask them for sputum for culture too, and send you any isolates', 2, 0, 'Right. Culture gives isolates the lab can match against environmental samples, and it catches cases the urine test misses.'],
        ['serology', 'Run Legionella antibody tests on every guest who stayed in September', 0, 120, 'Antibody tests on well guests take weeks and don’t tell you who had Legionnaires’. It cost two hours to take the request back.']] },
    { id: 'reporter', lv: ['ug', 'mph', 'epi'], when: () => S.defApplied, t: at(1, 14, 10), from: 'Hotel PR firm', av: '#4B5563', ini: 'PR', subj: 'Joint statement today?', w: 2,
      body: [isU() ? 'We’d like to put out a joint statement with the health department today saying the hotel’s water is perfectly safe. Can we use your name?' : 'Local TV has the story. We’d like a joint statement with the health department today saying the hotel’s water meets all standards and is safe. Can we count on you?'],
      opts: [['confirm', 'Agree to a joint statement that the water meets all standards, so guests don’t panic while you work', 0, 0, 'You don’t know that yet. A safety claim you have to take back costs more trust than any delay.'],
        ['nocomment', 'Tell them the health department can’t comment on an open investigation, and ask them not to speak for you either', 1, 0, 'Safe for you, but recent guests who are getting sick hear nothing useful. Silence costs trust too.'],
        ['holding', 'Offer our own: we’re investigating; recent guests with fever or cough should see a doctor; update Thursday', 2, 0, 'A short holding statement (what you know, what people should do, when you’ll say more) keeps trust without saying more than the evidence shows, and it tells sick guests what to do.']] },
    { id: 'dup', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(1, 16, 45), from: 'Lakeshore Medical', av: '#3F7A6E', ini: 'LM', subj: 'Another Legionnaires’ case',
      body: [`New case for you: ${D.dup.first} ${D.dup.last}, ${D.dup.age}, pneumonia and a positive urine antigen. Stayed at the Kestrel Point ${stay(D.dup)}. Admitted to us Sunday.`],
      opts: [['add', 'Add the patient to the line list as a new case', 0, 0, `${D.dup.first} ${D.dup.last} was already on your list as #${D.dupOf.id}, transferred from County General to Lakeshore. Counting the same spa user twice inflated your case count and the spa’s odds ratio.`],
        ['match', 'Check name, age, stay dates and onset against the list first', 2, 0, `Right. It matched #${D.dupOf.id}, the same patient after a transfer between hospitals. Matching before you add a row keeps counts honest.`]] },
    { id: 'privacy', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(2, 7, 50), from: 'Realtors’ association', av: '#1F5FA8', ini: 'RA', subj: 'Who in our group is sick?', w: 2, critical: 'share',
      body: ['Several of our members stayed at the Kestrel Point for the conference. Could you send us the names of the members who are sick? We’d like to send flowers and let the membership know.'],
      opts: [['share', 'Send the names, as long as the association keeps them inside its own membership office', 0, 0, 'Names and diagnoses are confidential health information. Sharing them breaks that, and people stop being honest with you. In a real health department this is a serious breach.'],
        ['notice', 'No, but I’ll send a notice for members about symptoms to watch for', 2, 0, 'Share the protective information, never the people.']] },
    { id: 'wait', lv: ['mph', 'epi'], when: () => S.tab.read, t: at(2, 11, 0), from: 'Hotel general manager', av: '#1F5FA8', ini: 'GM', subj: 'Keep the spa open until results?', w: 2,
      body: ['Our water consultant says the spa tested fine in August. Can we keep it open until your lab results come back? Closing it will alarm guests.'],
      opts: [['wait', 'Yes, keep it open until the lab confirms it’s a problem, since closing it could scare guests for nothing', 0, 0, 'The curve showed cases still coming. Every day the spa stayed open, more guests breathed its mist, and the environmental culture takes days.'],
        ['close', 'No. Close it now. We’ll sample it before it’s drained and cleaned', 2, 0, 'Right. Closing the spa is cheap and reversible, and the epidemiology already points at it. You don’t need lab proof to stop an exposure. Samples come first because draining and disinfecting destroys the evidence that ties the spa to the patients.'],
        ['hotel', 'Close the whole hotel until results come back', 0, 0, 'Out of proportion. Legionnaires’ comes from breathing mist from a water source, not from being in the building, and a closure costs the hotel and its staff a great deal without protecting anyone the spa closure doesn’t.']] },
    { id: 'colleague', lv: ['mph', 'epi'], when: () => S.tab.read, t: at(2, 11, 20), from: isE() ? 'Supervisor' : 'Coworker', av: isE() ? '#6B5BA8' : '#0E6E80', ini: isE() ? 'SV' : 'CW', subj: pl && pl.lo > 1 ? 'The pool is significant too' : 'The pool looks bad too',
      body: [`Saw your case-control table. ${poolLine} Should we tell the hotel to close the pool too?`],
      opts: [['pull', 'Yes. Tell the hotel to close the pool too, just to be on the safe side', 0, 0, 'A crude odds ratio can come from what else people did. The pool and spa share a room and a lot of users. Naming the pool before stratifying muddles the message.'],
        ['hold', 'Not yet. I want to see what else pool users had in common', 2, 0, 'Right. Check what else exposed people had in common before acting on a crude number.']] }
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
  if (id === 'dup' && sel === 'add' && !S.curve.readDone) { S.dupInData = true; syncData(); }
  toast(o[3] ? 'Sent. That took ' + (o[3] >= 120 ? Math.round(o[3] / 60) + ' hours' : o[3] + ' minutes') + ' of your clock.' : 'Sent');
  render();
}

function rubricGroups(lv) {
  const g = [
    ['Case definition', 'how well your definition picks out the hotel-linked cases'],
    ['Descriptive epidemiology', 'the pattern on your epi curve and what it means for the response'],
    ['Measures of association', 'your hand-checked odds ratio, the source you pick and what an odds ratio can tell you' + (lv === 'ug' ? '' : ', plus which confidence intervals exclude 1')],
    ['Confounding', 'your stratified tables and what you conclude from them' + (lv === 'ug' ? '' : ', including the Mantel-Haenszel ratio')],
    ['Lab and environment', 'where you send water samples and how you read the results'],
    ['Interviewing and communication', 'how you ask questions on the phone, the recommendations in your briefing, your reply to pushback, and getting it in by the deadline'],
    ['Field judgment', 'how you handle the mail and calls that come in along the way']
  ];
  if (lv === 'mha') g.push(['Resources', 'your budget request']);
  if (lv === 'epi') { g.push(['Matched design', 'your analysis of controls matched on week of stay']); }
  return g;
}
const RUBRIC_BREACH = 'Agreeing to share the names of sick guests with people who have no need for them is a confidentiality breach.';
const WRITTEN_NOTE = IC.Written.NOTE + (IC.Link.level ? '' : ' The list shows the MPH level. Undergraduate skips the confidence intervals and the adjusted ratio, MHA adds a budget part, and the Epidemiology major level adds a matched analysis, and a limitations section for your instructor to read.');
function viewStart() {
  const lv = [['ug', 'Undergraduate', 'Clean data, fewer traps, feedback after each step, formula cards.'],
    ['mph', 'MPH', 'All the traps, a duplicate report, odds ratios with confidence intervals and Mantel-Haenszel. The full review comes at the end.'],
    ['mha', 'MHA', 'The MPH analysis plus a budget request, with more weight on media, privacy and proportionate control steps.'],
    ['epi', 'Epidemiology major', 'Controls matched on week of stay, no hints, you choose what to stratify by, and you write the limitations.']];
  const tries = attempts(); const runsAt = k => (tries[k] || []).length;
  const shown = lv.filter(([k]) => !IC.Link.level || k === IC.Link.level);
  return win('Case assignments · Epidemiology Program', '', `<div class="wbody">
    <div class="folder" style="max-width:760px"><span class="eyebrow">Case 02 · ${CASE.code}</span><h1 style="font-size:30px;margin:8px 0 6px">The Hotel</h1><p style="margin:0;max-width:60ch">A hospital has three patients with Legionnaires’ disease, and all three stayed at the same hotel in September. More reports are coming in. Too many guests stayed there to interview everyone, so this one is a case-control study.</p></div>
    ${IC.Link.startNoteHTML(IC.Link.level ? runsAt(IC.Link.level) : 0)}
    ${IC.Who.fieldHTML()}
    ${IC.Tour.startHTML('hotel')}
    <h2 style="font-size:18px">${IC.Link.level ? 'Your level' : 'Pick your level'}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${shown.map(([k, n, d]) => `<button class="opt" data-act="level" data-v="${k}"${IC.Link.triesLeft(runsAt(k)) <= 0 ? ' disabled aria-disabled="true"' : ''} style="flex-direction:column;align-items:flex-start;text-align:left;background:var(--win);color:var(--fg)"><b style="font-size:17px">${n}</b><span class="small muted">${d}</span>${tries[k] && tries[k].length ? `<span class="small muted">First score: ${tries[k][0].score} · ${tries[k].length} ${tries[k].length === 1 ? 'attempt' : 'attempts'}</span>` : ''}</button>`).join('')}</div>
    <p class="small muted" style="margin:0">Your level stays fixed for this run. Your first score at each level is kept, even if you replay. ${IC.Link.CLOCK_NOTE} The hotel, the people and every number in this case are made up for teaching.</p>
    ${IC.Link.rubricHTML(rubricGroups(IC.Link.level || 'mph'), RUBRIC_BREACH, WRITTEN_NOTE)}
    ${IC.Export.panelHTML({ compact: true })}</div>`);
}
function attempts() { try { return JSON.parse(localStorage.getItem(IC.Who.attemptsKey(KEY, S && S.student)) || '{}'); } catch (e) { return {}; } }
function recordAttempt(rec) { if (S.scored) return; const a = attempts(); (a[S.level] = a[S.level] || []).push(rec); try { localStorage.setItem(IC.Who.attemptsKey(KEY, S && S.student), JSON.stringify(a)); } catch (e) {} S.scored = true; S.result = rec; }

/* ---------- mail ---------- */
function mails() {
  const list = [
    { id: 'm1', from: 'County General infection prevention', av: '#3F7A6E', ini: 'IP', t: at(0, 16, 10), subj: 'Three Legionnaires’ cases, one hotel',
      body: ['We’ve admitted three patients since Thursday with pneumonia and a positive Legionella urine antigen. All three stayed at the Kestrel Point Hotel in September, two of them during the realtors’ conference, Sep 14 to 17. One is in the ICU.', 'Sputum went to the state lab on the two who could produce it. Can someone call us back?'] },
    { id: 'm2', from: 'State epidemiologist', av: '#7A2E22', ini: 'SE', t: at(0, 17, 40), subj: 'More Kestrel Point reports',
      body: ['Our surveillance reports this month include more Legionnaires’ patients who list the Kestrel Point as a place they stayed. Two or more cases tied to one hotel is reason enough to investigate.', 'We’ve put every report that mentions the hotel into your line list, including some that may not turn out to be Legionnaires’.'] },
    { id: 'm3', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(1, 7, 31), subj: 'Kestrel Point: this one is yours',
      body: ['Morning. The Kestrel Point cluster is yours. The health officer wants a briefing by Thursday at noon: what’s making people sick, how sure we are, and what the hotel and recent guests should do.', `About 1,900 guest stays in September is too many to interview, so we’ll run a case-control study: interview the cases, then about three controls per case from guests who stayed in September and didn’t get sick.${isE() ? ' Controls will be matched to cases on week of check-in.' : ''}`, 'As always: write your case definition before you start calling people.'] },
    { id: 'm4', from: 'Hotel general manager', av: '#1F5FA8', ini: 'GM', t: at(1, 7, 52), subj: 'RE: September registry', attach: 'kestrel_registry_sep.xlsx',
      body: ['Attached is the September guest registry: names, phone numbers, room numbers and stay dates.', 'For your team: the pool and the spa share one room off the lobby. The fountain is in the lobby itself. The fitness room is on the second floor.'], act: ['ll', 'Open the line list'] },
    { id: 'm6', from: 'State lab', av: '#7A2E22', ini: 'SL', t: LAB_T, subj: 'Clinical results posted: KPH-02', body: ['Culture results on sputum from the Kestrel Point patients are posted to the lab portal.'], act: ['lab', 'Open the lab portal'] }
  ];
  if (S.call.step >= 3 && S.call.others === false) list.push({ id: 'm5', from: 'State epidemiologist', av: '#7A2E22', ini: 'SE', t: at(1, 17, 10), subj: 'Cases in other states?',
    body: ['Heads up: the conference drew people from several states. If any of them got sick at home, their own health departments would have the reports, and we haven’t heard back from anyone yet.', 'Worth asking every case who they traveled with. Hotel outbreaks are almost always undercounted.'] });
  list.push({ id: 'mc', from: 'Field team', av: '#2E7D4F', ini: 'FT', t: CTRL_T, subj: 'Control interviews done',
    body: [`We reached 72 guests who stayed in September and didn’t get sick, ${isE() ? 'matched to the cases on week of check-in, ' : ''}and asked them the same questions as the cases. They’re in your line list now.`] });
  if (S.env.sent) list.push({ id: 'me', from: 'State lab', av: '#7A2E22', ini: 'SL', t: S.env.sentAt + ENV_LAG, subj: 'Environmental PCR results posted', body: ['Preliminary PCR results for the Kestrel Point environmental samples are posted. Culture confirmation and sequencing follow in about 1 to 2 weeks.'], act: ['lab', 'Open the lab portal'] });
  if (S.tab.read) list.push({ id: 'm7', from: 'Hotel general manager', av: '#1F5FA8', ini: 'GM', t: at(2, 11, 40), subj: 'When can the spa reopen?',
    body: ['Guests keep asking for the spa. What do we have to do before we can reopen it, and is there anything else we should change? I need to tell the owners by Friday.'] });
  if (S.brief.sent) list.push({ id: 'm8', from: 'Health officer', av: '#B45309', ini: 'HO', t: S.brief.sentAt + 10, subj: 'RE: Kestrel Point briefing', push: true, body: hoBody() });
  if (S.brief.done) list.push({ id: 'm9', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(4, 16, 30), subj: 'After-action review: Kestrel Point', body: ['Your review is ready.'], act: ['debrief', 'Open the after-action review'] });
  traps().filter(t => t.when()).forEach(t => list.push(Object.assign({}, t, { trap: true })));
  const nw = Math.max(now(), S.brief.done ? at(4, 16, 30) : 0, S.brief.sent ? S.brief.sentAt + 10 : 0);
  return list.filter(m => m.t <= nw).map(m => Object.assign(m, { time: fmtClock(m.t) })).sort((a, b) => b.t - a.t);
}
function hoBody() {
  const out = [];
  if (S.brief.sentAt > DUE) out.push('This came in after noon. I had to call the hotel before I saw it, with what I had.');
  else out.push('Thanks, I have your briefing.');
  if (S.level === 'mha') {
    const tot = budgetTotal(); const b = S.brief.budget || {};
    if (tot > BUDGET_CAP) out.push(`On the money: you asked for ${money(tot)} and I have ${money(BUDGET_CAP)}. I cut it down myself.`);
    else out.push(`On the money: ${money(tot)} fits the emergency line.`);
    if (S.brief.recs.spa && !b.inspect) out.push('You want the spa retested before it reopens, but you didn’t fund the inspection. Who signs off?');
  }
  out.push(S.brief.sentAt > DUE ? 'The hotel is still asking, and the lab hasn’t confirmed anything: how sure are you it was the spa and not the pool?' : 'Before I call the hotel: the lab hasn’t confirmed anything yet, and the pool looked bad in your table too. How sure are you it was the spa?');
  return out;
}

/* ---------- views ---------- */
const APPS = [
  ['mail', 'Mail', '@', '#1F5FA8'], ['forms', 'Case definition', '☰', '#6B5BA8'], ['phone', 'Phone', '☏', '#3F7A6E'],
  ['ll', 'Line list', '▦', '#2E7D4F'], ['graph', 'Epi curve', '▥', '#5A6876'], ['lab', 'Lab portal', '⚗', '#7A2E22'],
  ['tables', 'Case-control', '⊞', '#0E6E80'], ['brief', 'Briefing', '✎', '#B45309']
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
  return `<div class="notepad"><h2>Kestrel Point</h2><ul>${ts.map((t, i) => `<li class="${t[1] ? 'done' : i === firstOpen ? 'now' : ''}"${t[1] || !t[2] ? '' : ` data-app="${t[2]}"`}>${t[1] || !t[2] ? esc(t[0]) : `<button class="npgo" data-act="open" data-id="${t[2]}">${esc(t[0])}</button>`}</li>`).join('')}</ul></div>`;
}
function renderSide() {
  $('side').innerHTML = `<div class="clockcard"><span class="eyebrow">Case clock</span><span class="eyebrow">Day ${caseDay(S.clock)}</span><span class="big">${fmtClock(now())}</span><span class="muted small" style="grid-column:1 / -1">Briefing due Thu 12:00 PM</span>${!S.brief.sent && now() > DUE ? '<span class="late small">Your briefing is late</span>' : ''}</div>` + notepadHTML() +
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
  const f = truthExp('spa'), st = truthStrat(); const cat = stratCat();
  const ci = isU() ? '' : ` (95% CI ${ci2(f.lo, f.hi)})`;
  const opts = [
    ['a', cat === 'notind' ? `The spa’s odds ratio is ${f2(f.or)}${ci}. With spa use held steady, the pool’s drops to ${f2(st.mhOr)}. Close the spa now; it’s easy to undo.` : `The spa’s odds ratio is ${f2(f.or)}${ci}. With spa use held steady, the pool’s falls to ${f2(st.mhOr)}. Close the spa, keep checking the pool.`],
    ['b', `${f.pc.toFixed(0)}% of cases used the spa, more than any other exposure in the table, and the patients’ cultures all grew the same kind of Legionella, so I’m confident it was the spa.`],
    ['c', `The pool’s crude odds ratio is ${f2(st.crudeOr)} too, so it may well have been both. I’d tell the hotel to treat the pool and the spa as equal suspects.`]
  ];
  if (S.brief.done) {
    const ok = S.brief.push === 'a';
    return `<div class="note ${ok ? 'good' : 'warn'}">${ok ? 'You answered with the stratified analysis, the strength of the association, and why acting before the lab confirms makes sense. That’s what the health officer needed.' : 'The health officer wanted the stratified result. The pool and the spa share a room and many users, so you have to compare within spa users and non-users before you can rule the pool in or out. A share of exposed cases isn’t a measure of association, and patient cultures alone don’t say where the bacteria came from.'}</div>`;
  }
  return `<fieldset><legend>Your reply</legend><div style="display:grid;gap:8px">${shuffled(opts, 'push').map(([k, t]) => `<label class="opt"><input type="radio" name="push" value="${k}" data-bind="brief.push" ${S.brief.push === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="push">Send reply</button></div></fieldset>`;
}

function viewForms() {
  const d = S.def; const dis = S.defApplied ? 'disabled' : '';
  const chk = (group, s) => `<label><input type="checkbox" data-def="${group}" value="${s}" ${d[group].includes(s) ? 'checked' : ''} ${group === 'anyOf' && d.required.includes(s) ? 'disabled title="Already required above"' : ''} ${dis}>${CRIT_LABEL[s]}</label>`;
  const res = S.defApplied ? `<div class="note good">Locked ${fmtClock(S.defLockedAt)}, after checking it with your supervisor and the clinic. <b class="mono">${cases().length}</b> of the ${reportsVisible().length} reports in your line list meet it right now. Every later count uses this definition. Reports that don’t meet it sit out the analysis; they aren’t controls.</div>` : (S.defRevised ? '<div class="note warn">You reopened your definition after the lab results. Lock it again, then redo the curve and the tables.</div>' : '');
  return win('Forms · Case definition', S.defApplied ? 'locked' : 'draft', `<div class="wbody">
    <div><span class="eyebrow">Kestrel Point cluster · case definition</span><h1 style="font-size:24px;margin-top:4px">Who counts as a case?</h1><p class="muted" style="margin:6px 0 0;max-width:64ch">Person: stayed at least one night at the Kestrel Point Hotel. Place: the hotel. The clinical picture, the lab evidence and the time window are yours to set. Once you lock it, you judge every report the same way.</p></div>
    ${IC.DefRows.html(CRIT, s => CRIT_LABEL[s], d, S.defApplied ? 'disabled' : '', `<select id="minAny" data-defnum="minAnyOf" aria-label="How many of these a case needs, at least" ${dis}>${[0, 1, 2, 3].map(n => `<option value="${n}" ${d.minAnyOf === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
    <fieldset><legend>Timing of first symptoms</legend><div style="display:grid;gap:10px">
      <div class="row"><span id="arrLbl">Began at least</span><select id="minArrive" data-defnum="minAfterArrive" aria-labelledby="arrLbl arrAfter" ${dis}><option value="-1" ${d.minAfterArrive < 0 ? 'selected' : ''}>Choose…</option>${[0, 1, 2, 3].map(n => `<option value="${n}" ${d.minAfterArrive === n ? 'selected' : ''}>${n} ${n === 1 ? 'day' : 'days'}</option>`).join('')}</select><span class="muted small" id="arrAfter">after arriving at the hotel</span></div>
      <div class="row"><span id="leaveLbl">and no more than</span><select id="maxLeave" data-defnum="maxAfterLeave" aria-labelledby="leaveLbl leaveAfter" ${dis}><option value="0" ${!d.maxAfterLeave ? 'selected' : ''}>Choose…</option>${[7, 10, 14, 21, 28].map(n => `<option value="${n}" ${d.maxAfterLeave === n ? 'selected' : ''}>${n} days</option>`).join('')}</select><span class="muted small" id="leaveAfter">after leaving it</span></div></div></fieldset>
    ${res}<div class="row">${S.defApplied ? `<button class="btn primary" data-act="open" data-id="phone">Start calling people</button>` : `<button class="btn primary" data-act="lockdef">Lock the case definition</button>`}</div></div>`);
}

function viewPhone() {
  if (!S.defApplied) return win('Phone', '', `<div class="wbody"><div class="locked">Your supervisor wants the case definition locked before any calls. Open <button class="btn sm" data-act="open" data-id="forms">Case definition</button></div></div>`);
  const p = D.callee, nm = p.first;
  const symw = { fever: 'a fever', cough: 'a bad cough', sob: 'trouble breathing', myalgia: 'aching all over', headache: 'a headache', diarrhea: 'diarrhea', confusion: 'some confusion' };
  const syms = Object.keys(symw).filter(s => p.sym[s]).map(s => symw[s]);
  const did = [];
  if (p.conference) did.push('the conference sessions every day');
  if (p.restaurant) did.push('breakfast at the hotel restaurant');
  if (p.pool && p.spa) did.push(`${nm} swam a few laps and then sat in the hot tub most evenings. The pool and the hot tub are in the same room`);
  else if (p.spa) did.push(`${nm} sat in the hot tub most evenings`);
  else if (p.pool) did.push(`${nm} swam in the pool`);
  if (p.gym) did.push('the fitness room once');
  if (p.fountain) did.push('we sat by the lobby fountain to wait for rides');
  const b = [['me', `Hi, this is the county health department. I’m calling about ${nm}’s stay at the Kestrel Point. Is now an okay time?`],
    ['them', `Yes. ${nm} is still at County General, on oxygen, so I’m answering for us. We stayed ${stay(p)}. ${nm} got sick on ${dl(p.onset)}${syms.length ? ' with ' + syms.join(', ').replace(/, ([^,]*)$/, ' and $1') : ''}.`]];
  let asks = '';
  if (S.call.step >= 2) {
    if (S.call.open) { b.push(['me', `Walk me through the stay, day by day: where ${nm} went in the hotel, what ${nm} ate and drank, anything with water.`]); b.push(['them', `Let me think. ${did.length ? cap(did.join('; ')) + '.' : 'We mostly stayed in the room.'} That’s about it.`]); }
    else { b.push(['me', `Did ${nm} sit by the lobby fountain? People are saying it was the fountain.`]); b.push(['them', 'Oh. Yes, I think so. Most nights, probably.']); }
  }
  if (S.call.step >= 3) {
    if (S.call.others) { b.push(['me', 'Do you know anyone else who stayed there in September and got sick?']); b.push(['them', `Actually, yes. Three people from ${nm}’s conference group were in the hospital with pneumonia back home, in other states. Their office told us.`]); }
    else { b.push(['me', 'Thank you, that’s everything I need.']); b.push(['them', 'Okay. Thank you for calling.']); }
  }
  if (S.call.step === 0) asks = `<button class="ask" data-act="callstart">Call ${esc(D.proxy)}, the partner of case #${p.id}, ${esc(p.first)} ${esc(p.last)}</button>`;
  else if (S.call.step === 1) asks = `<span class="eyebrow">Ask next</span>${shuffled([['open', '“Walk me through the stay, day by day: where you went, anything with water.”'], ['lead', `“Did ${esc(nm)} sit by the lobby fountain? People are saying it was the fountain.”`]], 'ask1').map(([v, t]) => `<button class="ask" data-act="callq" data-v="${v}">${t}</button>`).join('')}`;
  else if (S.call.step === 2) asks = `<span class="eyebrow">Ask next</span>${shuffled([['yes', '“Do you know anyone else who stayed there and got sick?”'], ['no', '“Thank you, that’s everything I need for the investigation.”']], 'ask2').map(([v, t]) => `<button class="ask" data-act="callg" data-v="${v}">${t}</button>`).join('')}`;
  else asks = `<p class="small muted" style="margin:0">These calls and the team’s follow-up calls took until ${fmtClock(now())}.</p><div class="note ${S.call.open ? 'good' : 'warn'}">${S.call.open ? 'Open questions let people remember on their own, and a proxy needs that even more.' : 'A leading question tells people what answer you want. A proxy remembering someone else’s week is shaky already, and the field team copied your wording for the other calls. The fountain is one guest’s theory; now it’s in your data.'}</div><div class="note ${S.call.others ? 'good' : 'warn'}">${S.call.others ? 'Three out-of-state cases, reported through their own health departments, are on your line list now.' : 'You didn’t ask who else got sick.'}</div><button class="btn primary" data-act="open" data-id="ll">Open the line list</button>`;
  return win('Phone', S.call.step >= 1 && S.call.step < 3 ? 'On call' : '', `<h1 class="sr-only">Phone call</h1><div class="callhead"><span class="av" style="background:rgba(0,0,0,.28)">#${p.id}</span><div><div style="font-weight:700">${esc(D.proxy)}, for ${esc(p.first)} ${esc(p.last)} · ${p.age}</div><div class="small">Proxy interview · patient in the hospital</div></div></div><div class="call"><div class="bubbles">${S.call.step ? b.map(([w, t]) => `<div class="b ${w}">${esc(t)}</div>`).join('') : '<p class="muted">Not connected.</p>'}</div><div class="asks">${asks}</div></div>`);
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function viewLL() {
  const yn = v => v === 1 ? 'Pos' : v === 0 ? 'Neg' : '';
  const cols = [
    { key: 'id', label: 'ID', cell: p => p.id, freeze: 44 },
    { key: 'name', label: 'Name', cell: p => `${p.last}, ${p.first}`, freeze: 132 },
    { key: 'type', label: 'Type', cell: p => p.kind === 'control' ? 'Control' : 'Report' },
    { key: 'source', label: 'Source', cell: p => p.source },
    { key: 'age', label: 'Age', cell: p => p.age },
    { key: 'stay', label: 'Stay', cell: p => stay(p), sort: p => p.checkin },
    ...(isE() ? [{ key: 'week', label: 'Week', cell: p => p.week }] : []),
    { key: 'onset', label: 'Onset', title: 'Onset of first symptom', cell: p => p.onset != null ? dl(p.onset) : '', sort: p => p.onset != null ? p.onset : '' },
    ...(S.ll.gap ? [{ key: 'gap', label: 'Days after leaving', cell: p => p.onset != null ? p.onset - p.checkout : '' }] : []),
    ...CRIT.filter(c => c !== 'ua' && c !== 'cx').map(s => ({ key: s, label: CRIT_SHORT[s], title: CRIT_LABEL[s], cell: p => p.sym[s] ? 'Y' : '', cls: p => p.sym[s] ? 'y' : '' })),
    { key: 'ua', label: 'UAT', title: 'Urine antigen', cell: p => yn(p.ua), cls: p => p.ua === 1 ? 'y' : '' },
    { key: 'cx', label: 'Cx', title: 'Culture', cell: p => yn(p.cx), cls: p => p.cx === 1 ? 'y' : '' },
    { key: 'case', label: 'Case', cell: p => p.kind === 'control' ? 'Ctl' : S.defApplied ? (p.isCase ? 'Y' : 'N') : '—', cls: p => p.isCase ? 'case' : '' },
    ...EXPOS.map(([k, n]) => ({ key: k, label: EXSHORT[k], title: n, yn: true, cell: p => p[k] ? 'Y' : 'N' }))
  ];
  const all = reportsVisible().concat(controlsReady() ? controls() : []);
  const sheet = IC.Sheet.html({ cols, rows: all, st: S.ll, rowId: p => p.id, rowName: p => `${p.first} ${p.last}`, rowCls: p => p.outstate || p.dup ? 'new' : '',
    countLine: rows => `Case = Y: <b>${S.defApplied ? rows.filter(p => p.isCase).length : '—'}</b>`,
    tools: `<label class="shcheck"><input type="checkbox" data-gap="1" ${S.ll.gap ? 'checked' : ''}>Days after leaving column</label>`,
    legend: '<div class="small muted" style="padding:8px 14px">Pn pneumonia on X-ray · F fever · C cough · SOB shortness of breath · My muscle aches · H headache · D diarrhea · Cn confusion · UAT Legionella urine antigen · Cx Legionella culture (blank = not done). Exposures are from the questionnaire. Highlighted rows were added after the first list.</div>' });
  return win('Line list · kestrel_linelist', `${all.length} people`, `<h1 class="sr-only">Line list</h1>${S.defApplied ? '' : '<div class="note warn" style="margin:12px">The Case column fills in once you lock a case definition.</div>'}
  ${controlsReady() ? '' : '<div class="note" style="margin:12px">Controls appear here once the field team finishes calling them.</div>'}${sheet}`);
}
function viewGraph() {
  if (!S.defApplied || S.call.step < 3) return win('Epi curve', '', `<div class="wbody"><div class="locked">You need a locked case definition and your first interview done before the curve means anything.</div></div>`);
  const c = S.curve; const bin = c.bin || 0;
  const widths = [1, 2, 3, 7, 14];
  const picker = `<div class="row" role="group" aria-label="Bin width">${widths.map(w => `<button class="btn sm ${bin === w ? 'primary' : ''}" data-act="binw" data-w="${w}" aria-pressed="${bin === w}" ${c.readDone ? 'disabled' : ''}>${w} ${w === 1 ? 'day' : 'days'}</button>`).join('')}</div>`;
  let chart = '<div class="locked">Pick a bin width to plot your cases.</div>';
  if (bin) {
    const cv = curveFor(bin); const max = Math.max(...cv.bins, 1); const H = 260;
    const ticks = []; for (let v = 0; v <= max; v += Math.max(1, Math.ceil(max / 5))) ticks.push(v);
    const lab = i => dl(CURVE_START + i * bin);
    const desc = cv.bins.map((n, i) => `${lab(i)}${bin > 1 ? ' to ' + dl(CURVE_START + (i + 1) * bin - 1) : ''}: ${n}`).join('; ');
    chart = `<div style="padding-top:12px"><div style="display:flex;gap:8px;width:100%">
      <div style="position:relative;flex:none;width:28px;height:${H}px" aria-hidden="true">${ticks.map(v => `<span class="mono small" style="position:absolute;right:0;bottom:${v / max * H - 8}px">${v}</span>`).join('')}</div>
      <div style="flex:1;min-width:0;padding-right:24px"><div role="img" aria-label="Epidemic curve of ${cv.n} cases by date of first symptoms, in ${bin}-day bins: ${desc}." style="height:${H}px;display:flex;align-items:flex-end;gap:2px;border-left:2px solid var(--fg);border-bottom:2px solid var(--fg)">${cv.bins.map(n => `<div title="${n}" style="flex:1 1 0;min-width:1px;height:${n / max * 100}%;background:var(--accent)"></div>`).join('')}</div>
      <div style="display:flex;gap:2px" aria-hidden="true">${cv.bins.map((n, i) => `<span class="mono small" style="flex:1 1 0;min-width:1px;white-space:nowrap;overflow:visible">${(i * bin) % 7 === 0 ? lab(i) : ''}</span>`).join('')}</div>
      <div class="small muted">Date of first symptoms · ${cv.n} cases · conference Sep 14 to 17 · today is Oct 5</div></div></div></div>`;
  }
  let read = '';
  if (bin) {
    const SH = [['point', 'Point source: everyone exposed at about the same time'], ['continuous', 'Continuing common source: the exposure went on for days or weeks'], ['propagated', 'Propagated: passed from person to person, one incubation period after another']];
    const ME = [['over', 'The exposure was a single event and it’s over, so finish the analysis before advising anyone'], ['ongoing', 'Exposure may still be happening, so act before the analysis is done'], ['spread', 'Guests are passing it to each other, so trace their close contacts']];
    read = c.readDone ? `<div class="note good">Clipped to the case file: ${esc((SH.find(x => x[0] === c.shape) || ['', c.shape])[1])}; ${esc(IC.Written.midSentence((ME.find(x => x[0] === c.meaning) || ['', ''])[1]))}. Plotted in ${bin}-day bins.</div>${c.msg ? `<div class="note ${S.pts.curve + S.pts.shape + S.pts.meaning >= 18 ? 'good' : 'warn'}">${c.msg}</div>` : ''}` :
      `<fieldset><legend>Read your curve: what pattern is this?</legend><div style="display:grid;gap:8px">${SH.map(([v, t]) => `<label class="opt"><input type="radio" name="shape" value="${v}" data-bind="curve.shape" ${c.shape === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>What does that mean for the hotel?</legend><div style="display:grid;gap:8px">${shuffled(ME, 'me').map(([v, t]) => `<label class="opt"><input type="radio" name="meaning" value="${v}" data-bind="curve.meaning" ${c.meaning === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      ${hint('<p class="small muted" style="margin:0">Legionnaires’ symptoms usually begin 2 to 14 days after exposure. Compare that with how long cases kept starting.</p>')}
      <div class="row" style="margin-top:4px"><button class="btn primary" data-act="readcurve">Clip it to the case file</button></div>`;
  }
  return win('Epi curve · from your line list', bin ? `${bin}-day bins` : '', `<div class="wbody">
    <div><span class="eyebrow">Describe</span><h1 style="font-size:24px;margin-top:4px">When did people get sick?</h1><p class="muted" style="margin:6px 0 0;max-width:66ch">Guests checked in on different days, so there’s no single exposure time to count from. The chart plots every case on your line list by the date symptoms began. Pick a bin width that shows the shape honestly, then read it.${hint(' Too narrow and it looks ragged; too wide and the pattern disappears.')}</p></div>
    ${picker}${chart}${read}</div>`);
}

/* ---------- lab portal: clinical results plus the environmental sampling plan ---------- */
const SITES = [['spa', 'Spa: water, filter and biofilm swabs'], ['pool', 'Pool water'], ['fountain', 'Lobby fountain: water and basin swab'], ['hotwater', 'Hot water heaters and the return line'], ['showers', 'Showerheads and taps in four case rooms'], ['tower', 'Cooling tower'], ['ice', 'Ice machines'], ['tap1', 'Cold tap water from one guest room']];
const SITE_RESULT = { spa: ['Legionella pneumophila DNA detected, high level', 'pos'], pool: ['Not detected. Free chlorine in range', ''], fountain: ['Not detected', ''], hotwater: ['Not detected', ''], showers: ['Legionella DNA detected at a low level in 1 of 4 showerheads; not detected in the other 3', 'low'], tower: ['Not detected', ''], ice: ['Not detected', ''], tap1: ['Not detected', ''] };
function envPosted() { return S.env.sent && now() >= S.env.sentAt + ENV_LAG; }
function envPlanScore() { const s = S.env.sites; return (s.spa ? 5 : 0) + (s.hotwater || s.showers ? 2 : 0) + (s.tower ? 2 : 0) + (s.fountain ? 1 : 0); }
function viewLab() {
  const isol = D.reports.filter(p => p.cx === 1 && (S.outAdded || !p.outstate));
  const posted = now() >= LAB_T;
  const rows = isol.map((p, i) => `<tr><td class="mono">KPH-02-${String(i + 1).padStart(3, '0')}</td><td class="mono">#${p.id}</td><td>Sputum</td><td>${posted ? '<i>L. pneumophila</i> isolated' : 'In progress'}</td><td>${posted ? 'Serogroup 1' : '—'}</td><td><span class="pill ${posted ? 'good' : ''}" style="margin:0">${posted ? 'Final culture' : 'Pending'}</span></td></tr>`).join('');
  const missed = posted && S.defApplied ? isol.filter(p => !p.isCase) : [];
  const canRevise = S.curve.readDone && !S.tab.read && !S.defRevised;
  const missNote = missed.length ? `<div class="note warn">${missed.map(p => '#' + p.id).join(', ')} grew <i>Legionella</i> but ${missed.length === 1 ? 'doesn’t' : 'don’t'} meet your case definition.${canRevise ? ' You can reopen the definition once. It costs an hour, and you’ll redo the curve and the tables.' : ''}</div>${canRevise ? '<div class="row"><button class="btn" data-act="revisedef">Reopen my case definition</button></div>' : ''}` : '';
  const clinical = `<h1 style="font-size:22px">Patient specimens</h1><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Patient specimen results"><table class="lab stack"><thead><tr><th>Specimen</th><th>Line list ID</th><th>Type</th><th>Culture</th><th>Serogroup</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${missNote}
    ${posted ? (S.labSeen ? '<div class="note good">Added to your case file: every sputum culture grew <i>Legionella pneumophila</i> serogroup 1. Isolates are stored for comparison with environmental samples.</div>' : '<div class="row"><button class="btn primary" data-act="labseen">Add results to the case file</button></div>') : '<div class="note">Culture results post here. Keep working the case.</div>'}`;
  let env;
  if (!S.env.sent) {
    env = `<fieldset><legend>Environmental sampling plan: what should the field team sample at the hotel?</legend><p class="small muted" style="margin:0 0 8px;max-width:66ch">The state lab runs a PCR screen first (about a day), then culture and sequencing (1 to 2 weeks). Sampling early gets results sooner.${hint(' Think about where water turns into mist people breathe.')}</p><div class="checks" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${SITES.map(([k, t]) => `<label><input type="checkbox" data-site="${k}" ${S.env.sites[k] ? 'checked' : ''}>${t}</label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="sendenv">Send the sampling plan</button><span class="small muted">Collecting samples takes about 30 minutes of your day.</span></div></fieldset>`;
  } else if (!envPosted()) {
    const due = S.env.sentAt + ENV_LAG;
    env = `<div class="note">Samples collected ${fmtClock(S.env.sentAt)} from ${SITES.filter(([k]) => S.env.sites[k]).map(([, t]) => t.split(':')[0].toLowerCase()).join(', ')}. PCR results are expected about ${fmtClock(S.env.sentAt + ENV_LAG)}.</div> ${S.brief.sent ? '' : `<div class="row" style="margin-top:8px"><button class="btn" data-act="envwait">Wait for the results</button><span class="small muted">Moves your clock to ${fmtClock(due)}${due > DUE ? ', after the briefing deadline' : ''}.</span></div>`}`;
  } else {
    const er = SITES.filter(([k]) => S.env.sites[k]).map(([k, t]) => `<tr><td>${t.split(':')[0]}</td><td>${SITE_RESULT[k][0]}</td><td><span class="pill ${SITE_RESULT[k][1] === 'pos' ? 'warn' : ''}" style="margin:0">Preliminary</span></td></tr>`).join('');
    const ER = [['consistent', 'It fits what the table shows. Follow up the showerhead, and wait for culture and sequencing to confirm.'], ['showers', 'The showerhead result means the building water is a second source. Flush every room and add it to the briefing as a cause.'], ['proof', 'The spa PCR proves the spa caused the outbreak. Culture and sequencing aren’t needed.'], ['nothing', 'PCR results are preliminary, so they don’t tell us anything yet and shouldn’t go into the briefing.']];
    const spaIn = !!S.env.sites.spa;
    let rd;
    if (S.env.done) rd = `<div class="note ${S.pts.envRead >= 8 ? 'good' : 'warn'}">${S.env.msg}</div>`;
    else if (!spaIn) rd = `<div class="note warn">You didn’t sample the spa. Nothing here can speak to it, and a new round won’t be back before the briefing.</div><div class="row"><button class="btn primary" data-act="envread" data-v="none">Add results to the case file</button></div>`;
    else rd = `<fieldset><legend>What do these results tell you?</legend><div style="display:grid;gap:8px">${shuffled(ER, 'er').map(([v, t]) => `<label class="opt"><input type="radio" name="envread" value="${v}" data-bind="env.read" ${S.env.read === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="envread">Add results to the case file</button></div></fieldset>`;
    env = `<h2 style="font-size:20px">Environmental samples · PCR screen</h2><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Environmental sample results"><table class="lab stack"><thead><tr><th>Site</th><th>Result</th><th>Status</th></tr></thead><tbody>${er}</tbody></table></div>${rd}`;
  }
  return win('Lab portal', 'State Public Health Laboratory', `<div class="labband"><span>STATE PUBLIC HEALTH LABORATORY</span><span style="margin-left:auto;font-weight:500">Outbreak ref ${CASE.code}</span></div><div class="wbody">${clinical}${env}</div>`);
}

/* ---------- case-control analysis ---------- */
const HAND = 'pool';
function viewTables() {
  if (!S.curve.readDone) return win('Case-control table', '', `<div class="wbody"><div class="locked">Plot and read your epi curve first.</div></div>`);
  const T = S.tab; const ci = !isU();
  const nCa = cases().length, nCo = controls().length;
  const rows = EXPOS.map(([k, n]) => {
    const tr = truthExp(k); const hide = k === HAND && !T.done;
    return `<tr><th scope="row" style="text-align:left">${n}</th><td class="mono">${tr.t.a} of ${tr.t.a + tr.t.c}</td><td class="mono">${tr.pc.toFixed(1)}</td><td class="mono">${tr.t.b} of ${tr.t.b + tr.t.d}</td><td class="mono">${tr.pk.toFixed(1)}</td><td class="mono"><b>${hide ? '?' : f2(tr.or)}</b></td>${ci ? `<td class="mono">${hide ? '?' : f2(tr.lo) + ' to ' + f2(tr.hi)}</td>` : ''}</tr>`;
  }).join('');
  const cards = EXPOS.map(([k, n]) => {
    const tr = truthExp(k); const hide = k === HAND && !T.done;
    return `<details class="arcard"><summary><b>${n}</b><span class="mono">OR ${hide ? '?' : f2(tr.or)}</span></summary><div class="arl"><span class="muted">Cases exposed</span><span class="mono">${tr.t.a} of ${tr.t.a + tr.t.c} · ${tr.pc.toFixed(1)}%</span></div><div class="arl"><span class="muted">Controls exposed</span><span class="mono">${tr.t.b} of ${tr.t.b + tr.t.d} · ${tr.pk.toFixed(1)}%</span></div><div class="arl"><span class="muted">Odds ratio</span><span class="mono"><b>${hide ? '?' : f2(tr.or)}</b>${ci ? ` <span class="muted">(${hide ? '?' : f2(tr.lo) + ' to ' + f2(tr.hi)})</span>` : ''}</span></div></details>`;
  }).join('');
  const table = `<div class="arcards">${cards}</div><div class="artable" style="overflow-x:auto" tabindex="0" role="region" aria-label="Case-control table"><table class="lab"><thead><tr><th scope="col"><span class="sr-only">Exposure</span></th><th colspan="2" scope="colgroup">Cases (${nCa})</th><th colspan="2" scope="colgroup">Controls (${nCo})</th><th scope="col"><span class="sr-only">Odds ratio</span></th>${ci ? '<th scope="col"><span class="sr-only">Confidence interval</span></th>' : ''}</tr><tr><th>Exposure</th><th>Exposed</th><th>%</th><th>Exposed</th><th>%</th><th>OR</th>${ci ? '<th>95% CI</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const t0 = truthExp(HAND).t;
  const inp = (f, label) => `<label>${label}<input type="text" inputmode="decimal" data-bind="tab.${f}" value="${esc(T[f] || '')}" ${T.done ? 'readonly' : ''}></label>`;
  const hand = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Check one by hand</span><h2 style="font-size:20px;margin-top:4px">Pool</h2><p class="muted small" style="margin:4px 0 0;max-width:66ch">The software fills in everything else. Work this row yourself: ${t0.a} of ${t0.a + t0.c} cases used the pool (a = ${t0.a}, c = ${t0.c}); ${t0.b} of ${t0.b + t0.d} controls did (b = ${t0.b}, d = ${t0.d}).</p>
    ${isU() ? '<div class="note"><b>Formula card.</b> Percent exposed = exposed ÷ everyone in that column × 100. Odds ratio = (a × d) ÷ (b × c). In a case-control study you picked how many controls to have, so attack rates don’t mean anything here.</div>' : ''}
    ${ci && !isE() ? '<div class="note"><b>Confidence interval.</b> Woolf method: exp(ln OR ± 1.96 × SE), SE = √(1/a + 1/b + 1/c + 1/d). The calculator has ln, exp and √.</div>' : ''}</div>
    ${!T.done && (!isFinite(truthExp(HAND).or) || (!isU() && !isFinite(truthExp(HAND).lo + truthExp(HAND).hi))) ? `<p class="note" style="margin:0">With an empty cell in this row, a ratio or its interval can’t be calculated. Type NA where that happens.</p>` : ''}
    <div class="mrow">${isU() ? inp('pc', 'Cases exposed (%)') + inp('pk', 'Controls exposed (%)') : ''}${inp('or', 'Odds ratio')}${ci ? inp('lo', '95% CI, lower') + inp('hi', '95% CI, upper') : ''}</div>
    ${T.msg ? `<div class="note ${T.done ? 'good' : 'warn'}">${T.msg}</div>` : ''}
    ${T.done ? '' : '<div class="row"><button class="btn primary" data-act="checkhand">Check my pool row</button></div>'}</section>`;
  let reading = '';
  if (T.done) {
    const spa = truthExp('spa');
    const veh = `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Which exposure is the most likely source?<select data-bind="tab.vehicle" ${T.read ? 'disabled' : ''} style="max-width:260px"><option value="">Choose…</option>${EXPOS.map(([k, n]) => `<option value="${k}" ${T.vehicle === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    const ex = ci ? `<fieldset><legend>Which exposures have a 95% CI that excludes 1?</legend><div class="checks">${EXPOS.map(([k, n]) => `<label><input type="checkbox" data-excl="${k}" ${T.excl[k] ? 'checked' : ''} ${T.read ? 'disabled' : ''}>${n}</label>`).join('')}</div></fieldset>` : '';
    const MO = [['odds', `Cases had about ${f2(spa.or)} times the odds of spa use that controls had.`], ['chance', `Spa users had about ${IC.Written.anum(Math.round(spa.or))}% chance of getting Legionnaires’ during their stay at the hotel.`], ['count', `About ${f2(spa.or)} times as many cases as controls used the spa in September.`], ['norisk', 'Without attack rates, the table can’t say anything about risk.']];
    const mean = `<fieldset><legend>What does the spa’s odds ratio of ${f2(spa.or)} mean?</legend><div style="display:grid;gap:8px">${shuffled(MO, 'mo').map(([v, t]) => `<label class="opt"><input type="radio" name="mean" value="${v}" data-bind="tab.mean" ${T.mean === v ? 'checked' : ''} ${T.read ? 'disabled' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
    reading = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Read the table</span><h2 style="font-size:20px;margin-top:4px">What does it say?</h2></div>${veh}${ex}${mean}
      ${T.rmsg ? `<div class="note ${S.pts.vehicle + S.pts.excl + S.pts.mean >= 9 ? 'good' : 'warn'}">${T.rmsg}</div>` : ''}
      ${T.read ? '' : '<div class="row"><button class="btn primary" data-act="readtab">Save my reading</button></div>'}</section>`;
  }
  return win('Case-control table · built from your line list', T.read ? 'read' : '', `<div class="wbody">
    <div><span class="eyebrow">Case-control analysis</span><h1 style="font-size:24px;margin-top:4px">What did the cases do that the controls didn’t?</h1><p class="muted" style="margin:6px 0 0;max-width:68ch">The stats software counted every exposure for your ${nCa} cases and ${nCo} controls. If you change who’s a case, these numbers change with it.</p></div>
    ${table}${hand}${reading}${T.read ? viewStrat() : ''}${S.strat.done && isE() ? viewMatch() : ''}</div>`);
}
function stratTable(g, title, rowLabel) {
  return `<div><div class="eyebrow" style="margin-bottom:6px">${title}</div><table class="lab" style="width:auto"><thead><tr><th scope="col"><span class="sr-only">${rowLabel}</span></th><th scope="col">Cases</th><th scope="col">Controls</th></tr></thead><tbody><tr><th>${rowLabel}</th><td class="mono">${g.a}</td><td class="mono">${g.b}</td></tr><tr><th>Not exposed</th><td class="mono">${g.c}</td><td class="mono">${g.d}</td></tr></tbody></table></div>`;
}
function viewStrat() {
  const s = S.strat;
  let head = `<div><span class="eyebrow">Confounding</span><h2 style="font-size:20px;margin-top:4px">Is the pool a risk on its own?</h2>${hint('<p class="muted small" style="margin:4px 0 0;max-width:66ch">The pool and the spa share one room, and lots of guests used both. Split the pool by spa use and look inside each group.</p>')}</div>`;
  if (isE() && !s.byOk) {
    head += `<div class="row" style="align-items:flex-end"><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Stratify the pool by<select data-bind="strat.by"><option value="">Choose…</option>${EXPOS.filter(([k]) => k !== 'pool').map(([k, n]) => `<option value="${k}" ${s.by === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn primary" data-act="stratby">Run it</button></div>${s.bymsg ? `<div class="note warn">${s.bymsg}</div>` : ''}`;
    return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}</section>`;
  }
  const tx = truthStrat('spa'); const ro = s.tablesOk ? 'readonly' : '';
  const opts = shuffled([['notind', 'The pool is not an independent risk. Its crude link came from people who also used the spa.'], ['partial', 'Some of the pool’s link is confounding, but an association remains after adjusting. Keep it on the list and check it.'], ['both', 'The pool is a second source of the outbreak, as important as the spa.'], ['spaconf', 'The spa’s effect is confounded by the pool.']], 'interp');
  return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}
    <div class="row" style="align-items:flex-start;gap:24px">${stratTable(tx.strata[1], 'Used the spa', 'Used the pool')}${stratTable(tx.strata[0], 'Didn’t use the spa', 'Used the pool')}</div>
    ${[tx.strata[1], tx.strata[0]].some(g => !isFinite(IC.oddsRatio(g).or)) && !s.tablesOk ? `<p class="note" style="margin:0">${IC.Link.NA_NOTE}</p>` : ''}
    <div class="mrow" style="max-width:520px;grid-template-columns:repeat(${isU() ? 2 : 3},minmax(110px,1fr))"><label>Pool OR, spa users<input type="text" inputmode="decimal" data-bind="strat.or1" value="${esc(s.or1)}" ${ro}></label><label>Pool OR, non-users<input type="text" inputmode="decimal" data-bind="strat.or0" value="${esc(s.or0)}" ${ro}></label>${isU() ? '' : `<label>Mantel-Haenszel adjusted OR<input type="text" inputmode="decimal" data-bind="strat.mh" value="${esc(s.mh || '')}" ${ro}></label>`}</div>
    ${s.tablesOk ? `<fieldset><legend>What does that tell you?</legend><div style="display:grid;gap:8px">${opts.map(([v, t]) => `<label class="opt"><input type="radio" name="interp" value="${v}" data-bind="strat.interp" ${s.interp === v ? 'checked' : ''} ${s.done ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>` : ''}
    ${s.msg ? `<div class="note ${s.done ? (S.pts.interp >= 10 ? 'good' : 'warn') : s.tablesOk ? 'good' : 'warn'}">${s.msg}</div>` : ''}
    ${s.done ? '' : `<div class="row"><button class="btn primary" data-act="${s.tablesOk ? 'interp' : 'checkstrat'}">${s.tablesOk ? 'Save my conclusion' : 'Check my ratios'}</button></div>`}</section>`;
}
function matchCorrect() { const m = matchTruth(); return m.mh > m.crude ? 'toward1' : 'away'; }
function viewMatch() {
  const m = S.match; const mt = matchTruth(); const ro = m.ok ? 'readonly' : '';
  const OP = shuffled([['toward1', 'Ignoring the matching pulls the odds ratio toward 1. Report the week-stratified estimate.'], ['crude', 'Matching at the design stage already took care of week, so the crude odds ratio is fine to report.'], ['away', 'Ignoring the matching pushes the odds ratio too high. Report the week-stratified estimate.'], ['chance', 'The two differ by chance. Report whichever has the narrower interval.']], 'match');
  return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px"><div><span class="eyebrow">Matched design</span><h2 style="font-size:20px;margin-top:4px">Does the spa’s odds ratio respect the matching?</h2><p class="muted small" style="margin:4px 0 0;max-width:66ch">Your controls were frequency-matched to cases on week of check-in. The table above ignores that. Here is spa use by week.</p></div>
    <div class="row" style="align-items:flex-start;gap:24px">${mt.strata.map((g, i) => stratTable(g, ['Week 1 · Sep 5 to 12', 'Week 2 · Sep 13 to 19', 'Week 3 · Sep 20 on'][i], 'Used the spa')).join('')}</div>
    <div class="mrow" style="max-width:340px;grid-template-columns:minmax(110px,1fr)"><label>Spa OR, Mantel-Haenszel across weeks<input type="text" inputmode="decimal" data-bind="match.mh" value="${esc(m.mh)}" ${ro}></label></div>
    ${m.ok ? `<fieldset><legend>The crude spa odds ratio is ${f2(mt.crude)}. Why does it differ, and which do you report?</legend><div style="display:grid;gap:8px">${OP.map(([v, t]) => `<label class="opt"><input type="radio" name="matchi" value="${v}" data-bind="match.interp" ${m.interp === v ? 'checked' : ''} ${m.done ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>` : ''}
    ${m.msg ? `<div class="note ${m.done ? (S.pts.matchInterp >= 10 ? 'good' : 'warn') : m.ok ? 'good' : 'warn'}">${m.msg}</div>` : ''}
    ${m.done ? '' : `<div class="row"><button class="btn primary" data-act="${m.ok ? 'matchinterp' : 'checkmatch'}">${m.ok ? 'Save my conclusion' : 'Check my odds ratio'}</button></div>`}</section>`;
}

const BUDGET_CAP = 6000;
const BUDGET = [
  ['envlab', 'State lab environmental sampling and Legionella culture for the spa, building water and cooling tower', 2200, 'need'],
  ['seq', 'Whole-genome sequencing to compare patient and spa isolates', 1500, 'need'],
  ['inspect', 'Environmental health inspection and sign-off before the spa reopens (2 visits)', 900, 'need'],
  ['notify', 'Letters and a call line for about 1,900 September guests', 1100, 'good'],
  ['overtime', 'Weekend overtime to chase cases reported in other states', 1400, 'ok'],
  ['abx', 'Preventive antibiotics for September guests', 4500, 'bad'],
  ['closure', 'Compensate the hotel for closing for a week', 6000, 'bad'],
  ['uatest', 'Urine antigen tests for every September guest, sick or not', 3800, 'bad']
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
    <p class="small muted" style="margin:0 0 8px;max-width:66ch">Pick what you’d fund. Costs are made-up planning figures for this exercise.${hint(' Fund what confirms the source and protects recent guests. Spending on steps that don’t fit this agent costs you twice.')}</p>
    <div style="display:grid;gap:6px">${shuffled(BUDGET, 'bud').map(([k, t, c]) => `<label class="opt" style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center"><input type="checkbox" data-bud="${k}" ${b.budget[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}><span>${t}</span><span class="mono">${money(c)}</span></label>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><span class="mono" id="budtotal" style="font-weight:600;${over ? 'color:var(--bad,#B42318)' : ''}">Requested ${money(tot)} of ${money(BUDGET_CAP)}${over ? ' · over the line' : ''}</span></div></fieldset>`;
}
const RECS = [['spa', 'Close the spa now, sample it, then drain, clean and disinfect it; reopen only after retesting'], ['notify', 'Write to everyone who stayed since Sep 5: symptoms to watch for, and to tell their doctor about the stay'], ['clinicians', 'Alert area hospitals and clinicians to test pneumonia patients who stayed there with urine antigen and lower respiratory culture'], ['wmp', 'The hotel needs a written water management program for the spa and the building water before the spa reopens'], ['pool', 'Tell the hotel the pool caused it'], ['hotel', 'Close the whole hotel until further notice'], ['abx', 'Recommend antibiotics for everyone who stayed in September'], ['boil', 'Issue a boil-water notice for the hotel']];
const INTERP_LINE = { notind: 'The pool is not an independent risk; its crude link came from guests who also used the spa.', partial: 'Some of the pool’s link is confounding, but an association remains after adjusting, which may reflect spa mist in the shared room. We are keeping it on the list.', both: 'The pool looks like a second source.', spaconf: 'The spa’s effect is confounded by the pool.' };
function viewBrief() {
  const ready = S.strat.done && S.labSeen && S.env.sent && (!isE() || S.match.done);
  if (!ready) return win('Briefing', '', `<div class="wbody"><div class="locked">Finish the case-control table, the pool check${isE() ? ', the matched analysis' : ''}, the patients’ lab results and the sampling plan before you brief the health officer.</div></div>`);
  const cs = cases(); const nOut = cs.filter(p => p.outstate).length;
  const veh = S.tab.vehicle; const vn = EXPOS.find(f => f[0] === veh)[1]; const f = truthExp(veh);
  const b = S.brief; const mt = isE() ? matchTruth() : null;
  const envLine = envPosted() && S.env.done ? (S.env.sites.spa ? ' A preliminary PCR screen found <i>Legionella</i> DNA in the spa; culture and sequencing are pending.' : ' Environmental results so far don’t include the spa.') : ' Environmental results are pending.';
  const finding = `Cases had ${f2(f.or)} times the odds of ${vn.toLowerCase()} exposure that controls had${isU() ? '' : ` (95% CI ${ci2(f.lo, f.hi)})`}${mt && veh === 'spa' ? `; ${f2(mt.mh)} after accounting for matching on week` : ''}. ${INTERP_LINE[S.strat.interp]} Sputum from ${D.reports.filter(p => p.cx === 1 && (S.outAdded || !p.outstate)).length} patients grew <i>Legionella pneumophila</i> serogroup 1.${envLine}`;
  const ta = (bind, label, rows) => `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">${label}<textarea data-bind="${bind}" rows="${rows || 3}" ${b.sent ? 'readonly' : ''}>${esc(S.brief[bind.split('.')[1]] || '')}</textarea></label>`;
  const on = cs.map(p => p.onset);
  return win('New message · Briefing', b.sent ? 'sent' : 'draft', `<div class="wbody">
    <h1 class="sr-only">Briefing to the health officer</h1><div class="small" style="display:grid;grid-template-columns:70px 1fr;gap:4px"><span class="muted">To</span><span>County health officer</span><span class="muted">Cc</span><span>Supervisor</span><span class="muted">Subject</span><b>Kestrel Point Legionnaires’ cluster: findings and recommendations</b></div>
    <div class="note"><span class="eyebrow">Built from your own work</span><br><b>Situation.</b> ${cs.length} reports meet our case definition${nOut ? `, ${nOut} of them reported from other states` : ''}. Onsets run from ${dl(Math.min(...on))} to ${dl(Math.max(...on))}${S.curve.shape === 'continuous' ? ', a continuing common source,' : ''} and new cases are still being reported. We compared them with ${controls().length} guests who stayed in September and didn’t get sick.<br><b>Findings.</b> ${finding}</div>
    <fieldset><legend>Recommendations: pick what you’d tell the hotel</legend><div class="checks" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${shuffled(RECS, 'recs').map(([k, t]) => `<label><input type="checkbox" data-rec="${k}" ${b.recs[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}>${t}</label>`).join('')}</div></fieldset>
    ${S.level === 'mha' ? viewBudget(b) : ''}
    ${ta('brief.bottom', 'Your bottom line for the hotel, in a sentence or two (required): what should they do this week?', 2)}
    ${isE() ? ta('brief.limits', 'Limitations (required): what could bias these results, and in which direction?', 4) : ''}
    ${ta('brief.text', 'Anything else for the health officer (optional)', 2)}
    ${b.sent ? `<div class="note ${b.sentAt > DUE ? 'warn' : 'good'}">Sent ${fmtClock(b.sentAt)}${b.sentAt > DUE ? ', after the noon deadline' : ''}. The health officer replied.</div><div class="row"><button class="btn primary" data-act="mail" data-id="m8">Read the reply</button></div>` : `<div class="row"><button class="btn primary" data-act="sendbrief">Send briefing</button><span class="small muted">It’s ${fmtClock(now())}. Due Thu 12:00 PM.</span></div>`}</div>`);
}
/* ---------- what the student writes: shown next to a strong answer, never scored (shared/written.js) ---------- */
const RISKS = [
  [/\b(reopen|open|keep using|keep running|enjoy|use)\b.*\b(spa|hot ?tub)\b|\b(spa|hot ?tub)\b.*\b(safe|fine|ok|okay|open)\b/i, 'It reads as if the spa can stay in use. It was the source, and people were still getting sick.'],
  [/\b(pool|fountain|gym|fitness room|restaurant|conference|drinking water|tap water)\b.*\b(caused?|to blame|responsible|source|culprit|made (people|them|guests) sick)\b|\bit (was|is)\b.*\b(pool|fountain|gym|restaurant|drinking water|tap water)\b/i, 'It reads as if something other than the spa caused this. Your data point to the spa.']
];
function writtenFlags() { return IC.Written.risk(S.brief.bottom, RISKS); }
function written() {
  const f = truthExp('spa'); const mt = isE() ? matchTruth() : null;
  return [
    { label: 'Your bottom line for the hotel', text: S.brief.bottom, flags: writtenFlags(),
      model: 'Keep the spa closed. Let our team sample it before you drain it, then clean, disinfect and retest it before anyone uses it again. Write to every guest since September 5: if you get a fever, cough or trouble breathing within two weeks of your stay, see a doctor and mention the hotel.',
      checks: ['close the spa now, without waiting for the lab?', 'say samples come before draining and cleaning?', 'tell recent guests what to watch for?', 'say what has to happen before it reopens?'] },
    { label: 'Your limitations section', text: isE() ? S.brief.limits : '',
      model: `Controls were matched to cases on week of stay, so the crude spa odds ratio${mt ? ` (${f2(mt.crude)})` : ''} is biased and the week-stratified one${mt ? ` (${f2(mt.mh)})` : ''} is the one to report. Partners answered for the sickest patients and may not know everywhere they went; if that hid some spa use among cases, the true ratio is higher. Reports depend on who was tested, so mild cases and out-of-state guests are probably missing. With only ${cases().length} cases the interval is wide. None of this is likely to explain an odds ratio of ${f2(f.or)}.`,
      checks: ['say how controls were chosen and what that does to the ratio?', 'name a bias from proxies or recall?', 'say which way each one pushes the odds ratio?', 'say whether it’s enough to change your conclusion?'] }
  ];
}
function groupsNow() {
  const p = S.pts; const clamp = v => Math.max(0, Math.min(20, Math.round(v)));
  const g = [
    ['Case definition', 'line list', clamp(p.def)],
    ['Descriptive epidemiology', 'epi curve', clamp(p.curve + p.shape + p.meaning)],
    ['Measures of association', 'case-control table', clamp(p.hand + p.vehicle + p.excl + p.mean)],
    ['Confounding', 'stratified tables', clamp(p.strat + p.interp)],
    ['Lab and environment', 'sampling plan and results', clamp(p.env + p.envRead)],
    ['Interviewing and communication', 'calls and briefing', clamp(p.open + p.others + p.recs + p.push + p.late)],
    ['Field judgment', 'calls and emails', judgeScore()]
  ];
  if (S.level === 'mha') g.push(['Resources', 'budget request', clamp(p.budget || 0)]);
  if (isE()) { g.push(['Matched design', 'week-stratified odds ratio', clamp(p.match + p.matchInterp)]); }
  return g;
}
function viewDebrief() {
  const st = S.defStats || { sensitivity: 0, specificity: 0 };
  const groups = groupsNow();
  let total = Math.round(groups.reduce((a, g) => a + g[2], 0) / (groups.length * 20) * 100);
  const breach = seenTraps().some(t => t.critical && S.dec[t.id] === t.critical);
  if (breach) total = Math.min(total, 69);
  const notes = [];
  if (breach) notes.push('You agreed to send the association the names of sick members. A confidentiality breach caps this case at 69, whatever else went right.');
  if (st.sensitivity < 1 || st.specificity < 1) notes.push(`Your case definition caught ${(st.sensitivity * 100).toFixed(0)}% of the hotel-linked Legionnaires’ cases and correctly left out ${(st.specificity * 100).toFixed(0)}% of the reports that weren’t. A real report would say why you drew the line where you did.`);
  if (S.def.required.includes('ua') || (S.def.anyOf.includes('ua') && !S.def.anyOf.includes('cx') && S.def.minAnyOf > 0)) notes.push('Leaning on the urine antigen alone misses cases. It only detects serogroup 1, and it misses some of those; two culture-confirmed patients had a negative urine test.');
  if (S.def.maxAfterLeave && S.def.maxAfterLeave > 14) notes.push(`A ${S.def.maxAfterLeave}-day window after leaving reaches past the 2 to 14 day incubation period, so it pulled in Legionnaires’ caught somewhere else.`);
  if (S.def.maxAfterLeave && S.def.maxAfterLeave < 14) notes.push(`A ${S.def.maxAfterLeave}-day window after leaving cuts off part of the incubation period and dropped real cases.`);
  const missedLab = D.reports.filter(q => q.cx === 1 && (S.outAdded || !q.outstate) && !q.isCase);
  if (missedLab.length && !S.defRevised) notes.push(`${missedLab.length} culture-confirmed ${missedLab.length === 1 ? 'patient' : 'patients'} didn’t meet your definition, and you kept it as it was. Lab results are a reason to revisit a definition that’s too tight.`);
  if (S.call.open === false) { const fixed = IC.oddsRatio(IC.twoByTwo(pop().map(q => Object.assign({}, q, { fountain: q.fountain0 !== undefined ? q.fountain0 : q.fountain })), 'fountain')).or, got = truthExp('fountain').or; notes.push('Your leading question went into the field team’s script. Cases who never sat by the fountain “remembered” it' + (f2(got) !== f2(fixed) ? `, which moved its odds ratio to ${f2(got)}. Without that recall bias it was ${f2(fixed)}.` : '. Your case definition happened to leave them out, so the numbers didn’t move this time. The script was still biased.')); }
  if (!S.call.others) notes.push('You didn’t ask who else got sick. Three out-of-state conference attendees with Legionnaires’ never made it into your data.');
  if (S.dupInData) notes.push(`You counted ${D.dup.first} ${D.dup.last} twice, once for each hospital. Same patient, two rows, both in your spa column.`);
  if (S.env.sent && !S.env.done) notes.push('You never added the field results to your case file, so that half of the lab and environment score stayed at zero. When a result matters to your briefing, the lab portal lets you wait for it.');
  if (S.env.sent && !S.env.sites.spa) notes.push('Your sampling plan left out the spa, the one place the epidemiology pointed to.');
  if (S.env.sent && S.env.sites.tap1 && Object.values(S.env.sites).filter(Boolean).length <= 2) notes.push('Tap water from one room says little about a building. Sample where water turns to mist: spas, showers, fountains, cooling towers.');
  const BADP = { pool: 'blame the pool', hotel: 'close the whole hotel', abx: 'give everyone antibiotics', boil: 'boil their water' };
  const badRecs = ['pool', 'hotel', 'abx', 'boil'].filter(k => S.brief.recs[k]).map(k => BADP[k]);
  if (badRecs.length) notes.push(`Your briefing told the hotel to ${badRecs.join(' and to ')}. ${S.brief.recs.boil ? 'Legionnaires’ comes from breathing in mist, not from drinking water, so boiling does nothing. ' : ''}${S.brief.recs.abx ? 'Preventive antibiotics aren’t recommended for exposed people who are well; the advice is to see a doctor if symptoms start. ' : ''}${S.brief.recs.hotel ? 'Closing the hotel adds nothing once the spa is shut. ' : ''}${S.brief.recs.pool ? 'The pool wasn’t the source.' : ''}`.trim());
  if (!S.brief.recs.spa) notes.push('The briefing didn’t close the spa, which is the step that stops new cases.');
  if (S.brief.recs.spa && !S.env.sites.spa) notes.push('Your briefing has the spa sampled before it’s drained, but your own sampling plan left it out. Once it’s drained and disinfected, the evidence is gone.');
  if (!S.brief.recs.notify) notes.push('Guests who stayed recently are still inside the incubation period. The briefing needed to tell them what to watch for.');
  if (!S.brief.recs.wmp) notes.push('The manager asked what it takes to reopen. A water management program is the answer that keeps this from happening again.');
  if (S.brief.sentAt > DUE) notes.push(`Your briefing went out at ${fmtClock(S.brief.sentAt)}, after the noon deadline. Time spent on the wrong leads came out of the hotel’s decision time.`);
  if (S.brief.push !== 'a') notes.push('When the health officer pushed back, the stratified analysis was the answer. Practice explaining confounding in two sentences, and why you don’t wait for the lab to close a spa.');
  if (isE()) { const mt = matchTruth(); if (S.match.interp !== matchCorrect()) notes.push(`Your controls were matched on week. The crude spa odds ratio (${f2(mt.crude)}) ignores that and sits ${mt.mh > mt.crude ? 'closer to 1' : 'further from 1'} than the week-stratified ${f2(mt.mh)}. In a matched design, the analysis has to respect the matching.`); }
  if (S.level === 'mha') {
    const bb = S.brief.budget || {}; const tot = budgetTotal();
    const bad = BUDGET.filter(x => x[3] === 'bad' && bb[x[0]]).map(x => x[0]);
    const missed = BUDGET.filter(x => x[3] === 'need' && !bb[x[0]]).map(x => x[1].split(' (')[0].toLowerCase());
    if (tot > BUDGET_CAP) notes.push(`Your budget request came to ${money(tot)} against a ${money(BUDGET_CAP)} line. The health officer had to cut it for you, and you lost the say over what got cut.`);
    if (bad.includes('abx')) notes.push('Preventive antibiotics for well guests don’t fit here. The advice for exposed people is to watch for symptoms and get tested early.');
    if (bad.includes('closure')) notes.push('Paying the hotel to close buys nothing once the spa is shut and being cleaned.');
    if (bad.includes('uatest')) notes.push('Testing well guests finds nothing useful. The urine antigen is for people with pneumonia.');
    if (missed.length) notes.push(`The budget left out ${missed.join(' and ')}. That’s where the proof of the source and the safe reopening come from.`);
  }
  if (!notes.length) notes.push('Clean work all the way through. On to the next one.');
  IC.Link.rankNotes(notes, groups, breach);
  const rec = buildRecord(total, groups, notes, breach); recordAttempt(rec);
  const tries = attempts()[S.level] || [rec];
  const trapRows = seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return `<li><b>${esc(t.from)}, “${esc(t.subj)}”</b> ${o ? esc(o[4]) : IC.Written.unansweredHTML(t)}</li>`; }).join('');
  const f = truthExp('spa'); const sx = truthStrat();
  return win('After-action review', 'Case closed', `<div class="wbody" style="display:flex;flex-direction:row;flex-wrap:wrap;gap:24px;align-items:flex-start">
    <div class="folder" style="flex:1 1 320px;min-width:0"><span class="stamp">CLOSED</span><h1 style="font-size:28px;margin:14px 0 10px">The Hotel</h1>
    <dl style="margin:0;display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 12px"><dt class="muted">Agent</dt><dd style="margin:0"><i>Legionella pneumophila</i> serogroup 1</dd><dt class="muted">Source</dt><dd style="margin:0">Spa (hot tub)</dd><dt class="muted">Cases</dt><dd style="margin:0" class="mono">${cases().length} cases · ${controls().length} controls</dd><dt class="muted">Key measure</dt><dd style="margin:0" class="mono">OR ${f2(f.or)}${isU() ? '' : ` (${ci2(f.lo, f.hi)})`}</dd><dt class="muted">Pool</dt><dd style="margin:0" class="mono">crude ${f2(sx.crudeOr)}, adjusted ${f2(sx.mhOr)}</dd></dl></div>
    <div style="flex:2 1 420px;min-width:0;display:flex;flex-direction:column;gap:14px">
    <div class="row" style="justify-content:space-between"><div class="who"><span class="av" style="background:#6B5BA8">SV</span><div><b>Supervisor</b><div class="small muted">Fri 4:30 PM · ${LEVEL_NAMES[S.level] || ''} · attempt ${tries.length}${tries.length > 1 ? `, first score ${tries[0].score}` : ''}</div></div></div><div style="text-align:right"><div class="mono" style="font-size:36px;font-weight:600;line-height:1">${total}</div><div class="small muted">of 100, writing not counted</div></div></div>
    <div>${groups.map(([n, w, v]) => `<div class="skill"><span>${n} <span class="muted small">· ${w}</span></span><span class="bar" aria-hidden="true"><i style="width:${v * 5}%"></i></span><span class="mono" style="text-align:right">${v}/20</span></div>`).join('')}</div>
    <ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${notes.slice(0, notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${notes.length > (notes.top || 3) ? `<details class="rubric" style="max-width:66ch;border:1px solid var(--line);border-radius:8px"><summary>${notes.length - (notes.top || 3)} more ${notes.length - (notes.top || 3) === 1 ? 'note' : 'notes'} on this run</summary><ul style="margin:0;padding:10px 14px 12px 34px;display:grid;gap:6px">${notes.slice(notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>` : ''}
    <h2 style="font-size:17px;margin-top:6px">Your calls and emails</h2><ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${trapRows}</ul>
    ${IC.Written.reviewHTML(written())}
    ${IC.Link.triesLeft(tries.length) > 0 ? `<div class="row"><button class="btn primary" data-act="replay">${IC.Link.data ? 'Replay this case' : 'Replay with a new dataset'}</button><button class="btn" data-act="restart">Start this case over</button></div>` : `<p class="small muted" style="margin:0">You’ve used the ${IC.Link.tries === 1 ? 'one run' : IC.Link.tries + ' runs'} your instructor allowed at this level.</p>`}
    ${IC.Pilot.surveyHTML(S, APPS.map(([k, l]) => [k, l]))}
    ${IC.Export.panelHTML()}</div></div>`);
}
/* ---------- result record: one per finished attempt, kept for the score export ---------- */
function buildRecord(total, groups, notes, breach) {
  const name = (list, k) => (list.find(x => x[0] === k) || [k, k])[1];
  const mt = isE() ? matchTruth() : null; const tr = truthExp(HAND);
  return {
    format: 'index-case-result', formatVersion: 2, caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title,
    level: S.level, levelName: LEVEL_NAMES[S.level], seed: S.seed, attempt: (attempts()[S.level] || []).length + 1,
    startedAt: S.startedAt, finishedAt: new Date().toISOString(),
    score: total, cappedForBreach: !!breach,
    groups: groups.map(([n, w, v]) => ({ name: n, basedOn: w, points: v, max: 20 })),
    answers: {
      caseDefinition: { required: S.def.required.slice(), anyOf: S.def.anyOf.slice(), minAnyOf: S.def.minAnyOf, minDaysAfterArriving: S.def.minAfterArrive, maxDaysAfterLeaving: S.def.maxAfterLeave, sensitivity: S.defStats ? +S.defStats.sensitivity.toFixed(3) : null, specificity: S.defStats ? +S.defStats.specificity.toFixed(3) : null, reopened: S.defRevised },
      interview: { openQuestion: S.call.open, askedWhoElse: S.call.others },
      epiCurve: { binDays: S.curve.bin, shape: S.curve.shape, meaning: S.curve.meaning },
      environment: { sitesSampled: SITES.filter(([k]) => S.env.sites[k]).map(([k]) => k), sentAt: S.env.sent ? fmtClock(S.env.sentAt) : null, reading: S.env.read || null },
      caseControl: { handRow: HAND, enteredOR: S.tab.or, enteredLower: S.tab.lo, enteredUpper: S.tab.hi, enteredPctCases: S.tab.pc, enteredPctControls: S.tab.pk, trueOR: fnum(tr.or), handTries: S.tab.tries, mostLikelySource: S.tab.vehicle, ciExcludes1: EXPOS.filter(([k]) => S.tab.excl[k]).map(([k]) => k), orMeaning: S.tab.mean },
      confounding: { stratifiedBy: isE() ? S.strat.by : 'spa', enteredOR1: S.strat.or1, enteredOR0: S.strat.or0, enteredMH: S.strat.mh, conclusion: S.strat.interp, trueMH: fnum(truthStrat().mhOr) },
      matching: mt ? { enteredMH: S.match.mh, trueMH: fnum(mt.mh), crudeOR: fnum(mt.crude), conclusion: S.match.interp } : null,
      briefing: { recommendations: RECS.filter(([k]) => S.brief.recs[k]).map(([k, t]) => t), budget: S.level === 'mha' ? BUDGET.filter(([k]) => S.brief.budget[k]).map(([k, t, c]) => ({ item: t, cost: c })) : null, budgetTotal: S.level === 'mha' ? budgetTotal() : null, bottomLine: S.brief.bottom, limitations: S.brief.limits || null, otherNotes: S.brief.text || null, sentAt: S.brief.sent ? fmtClock(S.brief.sentAt) : null, late: S.brief.sentAt > DUE, pushbackReply: S.brief.push }
    },
    pilot: IC.Pilot.cols(S, Object.fromEntries(APPS.map(([k, l]) => [k, l]).concat([['debrief', 'Review']]))),
    decisions: seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return { id: t.id, from: t.from, subject: t.subj, choice: o ? o[1] : null, points: o ? o[2] : 0, max: 2 }; }),
    reviewNotes: notes, writtenFlags: writtenFlags(),
    truth: {
      curveShape: 'continuous', curveMeaning: 'ongoing', source: 'spa', confounding: stratCat(), envReading: 'consistent', matching: mt ? matchCorrect() : null,
      ciExcludes1: isU() ? null : EXPOS.filter(([k]) => truthExp(k).lo > 1).map(([k]) => k),
      hand: { or: fnum(tr.or), lo: fnum(tr.lo), hi: fnum(tr.hi), pc: +tr.pc.toFixed(1), pk: +tr.pk.toFixed(1) }
    }
  };
}
/* ---------- score export plug-in (shared/export.js): one standard row per finished run ---------- */
const PUSH_LABEL = { a: 'Used the stratified result (best)', b: 'Leaned on percent exposed and the lab (partial)', c: 'Said it may be both (wrong)' };
const INTERP_OPT = { notind: 'The pool is not an independent risk', partial: 'Some confounding, an association remains', both: 'The pool is a second source', spaconf: 'The spa’s effect is confounded by the pool' };
const MATCH_OPT = { toward1: 'Ignoring matching pulls the OR toward 1; report the week-stratified estimate', crude: 'Matching took care of week; crude OR is fine', away: 'Ignoring matching exaggerates the OR', chance: 'They differ by chance' };
const SHAPE_OPT = { point: 'Point source', continuous: 'Continuing common source', propagated: 'Propagated' };
const MEAN_OPT = { over: 'Single event, and it’s over', ongoing: 'Exposure may still be happening; act now', spread: 'Person to person; trace contacts' };
const ENV_OPT = { consistent: 'Spa fits the epidemiology; showerhead needs follow-up; culture and sequencing to confirm', showers: 'Building water is a second source', proof: 'Spa PCR proves it; no culture needed', nothing: 'PCR tells us nothing yet' };
function rowOf(rec) {
  const X = IC.Export; const A = rec.answers || {}; const T = rec.truth || {}; const lv = rec.level;
  const ex = k => (EXPOS.find(e => e[0] === k) || [k, k])[1];
  const crit = k => CRIT_LABEL[k] || k;
  const cd = A.caseDefinition || {}, iv = A.interview || {}, cu = A.epiCurve || {}, en = A.environment || {}, cc = A.caseControl || {}, cf = A.confounding || {}, mt = A.matching, br = A.briefing || {};
  const good = ['spa', 'notify', 'clinicians', 'wmp'], bad = ['pool', 'hotel', 'abx', 'boil'];
  // runs finished before Dec 27, 2026 saved this recommendation in its older wording
  const OLD_REC = { 'Close and drain the spa now; keep it closed until it’s cleaned, disinfected and retested': 'spa' };
  const recKeys = (br.recommendations || []).map(t => (RECS.find(r => r[1] === t) || [OLD_REC[t] || null])[0]);
  const recText = k => (RECS.find(r => r[0] === k) || [k, k])[1];
  const ci = lv !== 'ug'; const h = T.hand;
  return Object.assign({
    caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title, design: 'Case-control (odds ratios)',
    level: lv, levelName: rec.levelName || LEVEL_NAMES[lv], attempt: rec.attempt, seed: rec.seed, startedAt: rec.startedAt || null, finishedAt: rec.finishedAt || null,
    minutes: X.minutesBetween(rec.startedAt, rec.finishedAt), score: rec.score, capped: !!rec.cappedForBreach,
    def_required: (cd.required || []).map(crit), def_anyof: cd.minAnyOf > 0 && (cd.anyOf || []).length ? `${cd.minAnyOf} of: ${cd.anyOf.map(crit).join(', ')}` : 'none',
    def_time: [cd.minDaysAfterArriving >= 0 ? `onset at least ${cd.minDaysAfterArriving} days after arriving` : '', cd.maxDaysAfterLeaving > 0 ? `no more than ${cd.maxDaysAfterLeaving} days after leaving` : ''].filter(Boolean).join(', ') || 'none',
    def_sens: cd.sensitivity != null ? Math.round(cd.sensitivity * 100) : null, def_spec: cd.specificity != null ? Math.round(cd.specificity * 100) : null, def_revised: X.yn(cd.reopened),
    int_style: iv.openQuestion === true ? 'Open' : iv.openQuestion === false ? 'Leading' : 'Not asked', int_whoelse: X.yn(iv.askedWhoElse),
    curve_bin: cu.binDays ? cu.binDays + (cu.binDays === 1 ? ' day' : ' days') : null, curve_shape: SHAPE_OPT[cu.shape] || null, curve_shape_ok: cu.shape ? cu.shape === 'continuous' : null,
    curve_reading: MEAN_OPT[cu.meaning] || null, curve_reading_ok: cu.meaning ? cu.meaning === 'ongoing' : null,
    measure: 'Odds ratio', hand_exposure: cc.handRow ? ex(cc.handRow) : null,
    hand_pcts: (cc.enteredPctCases || cc.enteredPctControls) ? `Cases ${cc.enteredPctCases}%, controls ${cc.enteredPctControls}%${h ? ` (true ${h.pc}%, ${h.pk}%)` : ''}` : null,
    hand_ratio: cc.enteredOR, hand_ratio_true: cc.trueOR, hand_ci: ci ? `${cc.enteredLower || ''} to ${cc.enteredUpper || ''}` : null, hand_ci_true: ci && h ? `${ci2(h.lo, h.hi)} (Woolf)` : null, hand_tries: cc.handTries,
    source_picked: cc.mostLikelySource ? ex(cc.mostLikelySource) : null, source_true: ex('spa'), source_ok: cc.mostLikelySource ? cc.mostLikelySource === 'spa' : null,
    ci_excl: ci ? (cc.ciExcludes1 || []).map(ex) : null, ci_excl_true: ci && T.ciExcludes1 ? T.ciExcludes1.map(ex) : null,
    strat_by: cf.stratifiedBy ? ex(cf.stratifiedBy) : null, strat_entered: (cf.enteredOR1 || cf.enteredOR0) ? `Spa users ${cf.enteredOR1}, non-users ${cf.enteredOR0}` : null,
    mh_entered: lv === 'ug' ? null : cf.enteredMH, mh_true: cf.trueMH, conf_answer: INTERP_OPT[cf.conclusion] || null, conf_ok: cf.conclusion && T.confounding ? confOk(T.confounding, cf.conclusion) : null,
    match_entered: mt ? mt.enteredMH : null, match_true: mt ? mt.trueMH : null, match_answer: mt ? (MATCH_OPT[mt.conclusion] || null) : null, match_ok: mt && mt.conclusion && T.matching ? mt.conclusion === T.matching : null,
    env_sites: en.sitesSampled ? en.sitesSampled.map(k => (SITES.find(x => x[0] === k) || [k, k])[1]) : null, env_reading: ENV_OPT[en.reading] || null, env_reading_ok: en.reading ? en.reading === 'consistent' : null,
    recs: br.recommendations || null, recs_missed: good.filter(k => !recKeys.includes(k)).map(recText), recs_harmful: bad.filter(k => recKeys.includes(k)).map(recText),
    budget_items: br.budget ? br.budget.map(x => `${x.item.split(' (')[0]} ${money(x.cost)}`) : null, budget_total: br.budgetTotal,
    bottom_line: br.bottomLine || null, limitations: br.limitations || null, other_notes: br.otherNotes || null,
    brief_sent: br.sentAt || null, brief_late: br.sentAt ? !!br.late : null, pushback: PUSH_LABEL[br.pushbackReply] || null,
    review_notes: (rec.reviewNotes || []).join(' | '), written_flag: rec.writtenFlags || null
  }, X.groupCols(rec.groups), X.trapCols(rec.decisions), rec.pilot || {});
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
  attempts: () => { const a = attempts(); return Object.keys(a).reduce((out, k) => out.concat(a[k]), []); },
  current: () => S.result || null,
  rows: () => {
    const a = attempts(); const out = [];
    ['ug', 'mph', 'mha', 'epi'].concat(Object.keys(a).filter(k => !['ug', 'mph', 'mha', 'epi'].includes(k))).forEach(lv => (a[lv] || []).forEach(r => { if (r && typeof r === 'object') out.push(rowOf(r)); }));
    return IC.Export.numberRuns(out);
  }
};

const VIEWS = { mail: viewMail, forms: viewForms, phone: viewPhone, ll: viewLL, graph: viewGraph, lab: viewLab, tables: viewTables, brief: viewBrief, debrief: viewDebrief };
function focusKey(el) {
  if (!el || el === document.body || !el.closest) return null;
  const d = el.dataset || {}; const zone = el.closest('#bar') ? '#bar' : el.closest('#win') ? '#win' : null; if (!zone) return null;
  const attrs = ['act', 'id', 'v', 'w', 'sh', 'k', 'tour', 'app', 'bind', 'def', 'defnum', 'filter', 'sort', 'gap', 'rec', 'bud', 'excl', 'trap', 'key', 'site'];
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

/* ---------- calculator: + - * / ( ) ^ ln exp sqrt ---------- */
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
    c.innerHTML = `<div class="row" style="justify-content:space-between"><b>Calculator</b><button class="trayb" data-act="calc" aria-label="Close calculator">✕</button></div><label class="small" for="calcin" style="color:#A9B6C2">Type or tap. Examples: (15*52)/(9*20) · ln(4.33) · exp(0.97) · √(1/15+1/20+1/9+1/52)</label><input id="calcin" type="text" inputmode="decimal" autocomplete="off"><output id="calcout" aria-live="polite"></output><div class="keys">${['ln(', 'exp(', '√(', '^', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', '+', ')', 'C', '⌫', '='].map(k => `<button data-key="${k}" class="${'/*-+()=^'.includes(k) || k.length > 1 ? 'op' : ''}" aria-label="${k === '√(' ? 'square root' : k === '⌫' ? 'delete' : k}">${k}</button>`).join('')}</div>`;
  }
  const inp = $('calcin'); if (inp.value !== S.calcExpr) inp.value = S.calcExpr;
  const v = calcEval(S.calcExpr);
  $('calcout').textContent = S.calcExpr ? (isFinite(v) ? '= ' + (Math.round(v * 10000) / 10000) : '…') : '';
}

/* ---------- actions ---------- */
function setPath(path, val) { const [a, b] = path.split('.'); S[a][b] = val; }
function lockDef() {
  if (!S.def.required.length && !(S.def.anyOf.length && S.def.minAnyOf > 0)) { toast('Pick at least one thing a case must have.'); return; }
  if (S.def.minAfterArrive < 0) { toast('Choose how soon after arriving symptoms can begin.'); return; }
  if (!S.def.maxAfterLeave) { toast('Choose how long after leaving symptoms can begin.'); return; }
  S.defApplied = true; S.defStats = IC.applyHotelDef(D.reports.slice(), S.def); syncData();
  S.pts.def = Math.max(0, Math.min(20, Math.round(20 - 40 * (1 - S.defStats.sensitivity) - 40 * (1 - S.defStats.specificity))));
  advance(at(1, 11, 10)); S.defLockedAt = now(); toast('Case definition locked'); render();
}
function reviseDef() {
  S.defApplied = false; S.defRevised = true; syncData();
  S.curve = { bin: 0, shape: '', meaning: '', readDone: false, msg: '' };
  S.tab = { or: '', lo: '', hi: '', pc: '', pk: '', tries: 0, done: false, msg: '', vehicle: '', excl: {}, mean: '', read: false, rmsg: '' };
  S.delay = (S.delay || 0) + 60; S.app = 'forms'; toast('Definition reopened. That cost an hour.'); render();
}
function readCurve() {
  const c = S.curve;
  if (!c.bin) { toast('Pick a bin width first.'); return; }
  if (!c.shape || !c.meaning) { toast('Pick a pattern and what it means.'); return; }
  S.pts.curve = c.bin <= 2 ? 10 : c.bin === 3 ? 5 : 0;
  S.pts.shape = c.shape === 'continuous' ? 5 : 0;
  S.pts.meaning = c.meaning === 'ongoing' ? 5 : 0;
  const cv = curveFor(1);
  c.readDone = true;
  c.msg = `Cases began from ${dl(cv.first)} to ${dl(cv.last)}, longer than one incubation period (2 to 14 days), so one shared moment can’t explain them: ${c.shape === 'continuous' ? 'a continuing common source, as you said' : 'a continuing common source'}. ` +
    (c.meaning === 'ongoing' ? 'And the latest cases started only days ago, so the exposure may still be there. That’s a reason to act now.' : c.meaning === 'spread' ? 'Legionnaires’ almost never spreads from person to person. People catch it by breathing in mist from a contaminated water source, and the latest cases started only days ago, so that source may still be running.' : 'The latest cases started only days ago, so the exposure may still be there. That’s a reason to act now, not after the analysis.') +
    (S.pts.curve === 10 ? ` A ${c.bin}-day bin fits: the median incubation is around 5 to 6 days, and a bin of about a quarter to a third of that, or less, shows the shape.` : ` A ${c.bin}-day bin is wide enough to hide the shape. With a median incubation of around 5 to 6 days, a 1- or 2-day bin shows it.`) + ' Confirming onset dates with hospitals took until the next morning.';
  advance(at(2, 9, 0)); render();
}
function checkHand() {
  const T = S.tab; const tr = truthExp(HAND); T.tries++;
  const ok = { or: closeR(T.or, tr.or) };
  if (isU()) { ok.pc = closeP(T.pc, tr.pc); ok.pk = closeP(T.pk, tr.pk); }
  else {
    const near = (v, x) => Math.abs(num(v) - x) <= Math.max(0.06, 0.02 * x);
    ok.ci = !isFinite(tr.lo) || !isFinite(tr.hi) ? IC.Link.isNA(T.lo) && IC.Link.isNA(T.hi) : (near(T.lo, tr.lo) && near(T.hi, tr.hi)) || (near(T.lo, tr.tbLo) && near(T.hi, tr.tbHi));
  }
  if (Object.values(ok).every(Boolean)) {
    T.done = true; S.pts.hand = T.tries === 1 ? 10 : 5;
    T.msg = `Right. Cases had ${f2(tr.or)} times the odds of pool use that controls had${isU() ? '' : `, 95% CI ${ci2(tr.lo, tr.hi)}`}. Now read the whole table.`;
  } else if (isE()) T.msg = `Not right yet. Recheck ${[!ok.or && 'the odds ratio', !ok.ci && 'the interval'].filter(Boolean).join(' and ')}.`;
  else if (isU() && (!ok.pc || !ok.pk)) { const v = num(!ok.pc ? T.pc : T.pk); T.msg = v > 0 && v < 1 ? 'Enter percents, like 62.5, not 0.625.' : 'Percent exposed = exposed ÷ everyone in that column (cases, or controls), times 100.'; }
  else if (!ok.or) { const v = num(T.or); T.msg = Math.abs(v - 1 / tr.or) <= Math.max(0.011, 0.01 / tr.or) ? `${esc(T.or)} is upside down. Odds ratio = (a × d) ÷ (b × c), with a = exposed cases.` : 'Odds ratio = (a × d) ÷ (b × c): exposed cases times unexposed controls, over exposed controls times unexposed cases. Round to two decimals.'; }
  else T.msg = 'Check the confidence interval: exp(ln OR ± 1.96 × SE), SE = √(1/a + 1/b + 1/c + 1/d). Round to two decimals.';
  render();
}
function readTab() {
  const T = S.tab; if (!T.vehicle) { toast('Pick the most likely source.'); return; }
  if (!T.mean) { toast('Pick what the odds ratio means.'); return; }
  const vOk = T.vehicle === 'spa';
  S.pts.vehicle = vOk ? (isU() ? 5 : 4) : 0;
  S.pts.mean = T.mean === 'odds' ? (isU() ? 5 : 3) : 0;
  let msg = vOk ? 'The spa has by far the strongest association.' : `${EXPOS.find(f => f[0] === T.vehicle)[1]} isn’t it. The spa has by far the strongest association.`;
  msg += T.mean === 'odds' ? ' And you read the odds ratio right. Legionnaires’ is rare among guests, so it’s also close to the risk ratio.' : ' An odds ratio compares the odds of exposure in cases with the odds in controls. You chose how many controls to have, so the table can’t give risks or chances directly, but when the disease is rare the odds ratio comes close to the risk ratio.';
  if (!isU()) {
    const truth = EXPOS.filter(([k]) => { const r = truthExp(k); return r.lo > 1 || r.hi < 1; }).map(([k]) => k);
    const picked = EXPOS.filter(([k]) => T.excl[k]).map(([k]) => k);
    const wrong = EXPOS.filter(([k]) => truth.includes(k) !== picked.includes(k)).length;
    S.pts.excl = wrong === 0 ? 3 : wrong === 1 ? 1 : 0;
    const names = truth.map(k => EXPOS.find(f => f[0] === k)[1].toLowerCase());
    msg += ` The CIs that exclude 1: ${names.join(', ').replace(/, ([^,]*)$/, ' and $1') || 'none'}.` + (truth.length > 1 ? ' Anything that clears 1 alongside the spa is worth a closer look before you act on it: who used the pool, and who came for the conference week?' : '');
  } else msg += ' The pool’s odds ratio is above 1 too. Before you blame it, check what else pool users did.';
  T.read = true; T.rmsg = msg; advance(at(2, 11, 0)); toast('New mail from the hotel'); render();
}
function stratBy() {
  const s = S.strat; if (!s.by) { toast('Choose an exposure to stratify by.'); return; }
  if (s.by === 'spa') { s.byOk = true; s.bymsg = ''; render(); return; }
  const tx = truthStrat(s.by); s.byWrong++;
  s.bymsg = `Split by ${EXPOS.find(f => f[0] === s.by)[1].toLowerCase()}, the pool’s odds ratio ${Math.abs(tx.mhOr - tx.crudeOr) / tx.crudeOr < 0.1 ? 'barely moves' : 'moves some, but another exposure explains more of it'} (crude ${f2(tx.crudeOr)}, adjusted ${f2(tx.mhOr)}). A confounder has to be linked to the pool and to illness. Try again.`;
  render();
}
function checkStrat() {
  const s = S.strat; const tx = truthStrat(); s.tries++;
  const g1 = tx.strata[1], g0 = tx.strata[0];
  const o1 = IC.oddsRatio(g1).or, o0 = IC.oddsRatio(g0).or;
  const ok1 = closeR(s.or1, o1), ok0 = closeR(s.or0, o0), mok = isU() || closeR(s.mh, tx.mhOr);
  if (ok1 && ok0 && mok) {
    s.tablesOk = true; S.pts.strat = Math.max(0, (s.tries === 1 ? 10 : 5) - 3 * (s.byWrong || 0));
    const small = [g1, g0].filter(g => g.a + g.c < 8).length;
    s.msg = `The pool’s odds ratio is ${f2(o1)} among spa users and ${f2(o0)} among non-users, against ${f2(tx.crudeOr)} before you split them.${isU() ? '' : ` Mantel-Haenszel adjusted: ${f2(tx.mhOr)}${isFinite(adjCI().lo + adjCI().hi) ? ` (95% CI ${ci2(adjCI().lo, adjCI().hi)})` : ''}.`}${small ? ` One table rests on only ${Math.min(g1.a + g1.c, g0.a + g0.c)} cases, so its ratio can swing a lot.` : ''}`;
  } else s.msg = isE() ? `Recheck ${[!ok1 && 'the odds ratio for spa users', !ok0 && 'the odds ratio for non-users', !mok && 'the adjusted odds ratio'].filter(Boolean).join(', ')}.` : (!ok1 || !ok0 ? 'Check the odds ratios: (a × d) ÷ (b × c) inside each table.' : 'Stratum ratios are right. Mantel-Haenszel OR = Σ(ad/N) ÷ Σ(bc/N), summed over both tables.');
  render();
}
function interp() {
  const s = S.strat; if (!s.interp) { toast('Pick a conclusion.'); return; }
  const tx = truthStrat(); const cat = stratCat();
  s.done = true; S.pts.interp = confOk(cat, s.interp) ? 10 : (cat === 'partial' && s.interp === 'notind') ? 4 : 0;
  const nums = `Inside the two spa groups, the pool’s odds ratios are ${f2(IC.oddsRatio(tx.strata[1]).or)} and ${f2(IC.oddsRatio(tx.strata[0]).or)}; adjusted, ${f2(tx.mhOr)}, against ${f2(tx.crudeOr)} crude.`;
  if (cat === 'notind') s.msg = (s.interp === 'notind' ? 'Right. ' : 'Not quite. ') + nums + ' Once you hold spa use steady, the pool adds little, so its crude link was mostly confounding. The spa was the source.';
  else if (cat === 'unclear') s.msg = (confOk(cat, s.interp) ? 'Right. ' : 'Not quite. ') + nums + ` ${isU() ? 'What’s left rests on few cases' : `The adjusted interval, ${ci2(adjCI().lo, adjCI().hi)}, includes 1`}, so this data can’t show that the pool adds risk of its own, and it can’t rule out a small one. “No clear risk of its own” and “something may remain, so keep checking” are both fair readings. The spa was the source.`;
  else s.msg = (s.interp === 'partial' ? 'Right. ' : 'Not quite. ') + nums + ' Adjusting shrinks the pool’s link but doesn’t erase it. Mist from a spa can drift over a pool in the same room, or it may come from who ended up in your sample. Say so rather than clearing the pool or blaming it.';
  advance(at(2, 14, 0)); render();
}
function checkMatch() {
  const m = S.match; const mt = matchTruth(); m.tries++;
  if (closeR(m.mh, mt.mh)) { m.ok = true; S.pts.match = m.tries === 1 ? 10 : 5; m.msg = `Right: ${f2(mt.mh)} across the three weeks, against ${f2(mt.crude)} crude.`; }
  else m.msg = 'Recheck your odds ratio.';
  render();
}
function matchInterp() {
  const m = S.match; if (!m.interp) { toast('Pick a conclusion.'); return; }
  const mt = matchTruth(); const right = matchCorrect();
  m.done = true; S.pts.matchInterp = m.interp === right ? 10 : 0;
  m.msg = (m.interp === right ? 'Right. ' : 'Not quite. ') + `Matching on week made controls look like cases on anything tied to week, and spa use was much higher in conference week. The crude ${f2(mt.crude)} ${mt.mh > mt.crude ? 'sits closer to 1' : 'sits further from 1'} than the week-stratified ${f2(mt.mh)}. In a matched design, the analysis has to respect the matching.`;
  advance(at(2, 15, 0)); render();
}
function sendEnv() {
  if (!Object.values(S.env.sites).some(Boolean)) { toast('Pick at least one site to sample.'); return; }
  S.env.sent = true; S.env.sentAt = now(); S.delay = (S.delay || 0) + 30; S.pts.env = envPlanScore();
  toast('Sampling plan sent. The field team is on the way.'); render();
}
function envRead(none) {
  if (none) { S.env.done = true; S.pts.envRead = 0; S.env.msg = 'Results added. Without a spa sample, the lab can’t back up or rule out the epidemiology yet.'; render(); return; }
  const r = S.env.read; if (!r) { toast('Pick what the results tell you.'); return; }
  S.env.done = true; S.pts.envRead = r === 'consistent' ? 10 : r === 'proof' ? 3 : r === 'showers' ? 2 : 0;
  S.env.msg = r === 'consistent' ? 'Right. The spa result fits the epidemiology. Low-level Legionella in one showerhead isn’t unusual in building water: follow it up, but nobody was asked about showers, so your data can’t speak to it either way. Culture and sequencing will show whether the spa strain matches the patients.' : r === 'proof' ? 'Close, but PCR finds DNA, not a matching strain. Culture and sequencing are what tie the spa to the patients.' : r === 'showers' ? 'Low-level Legionella in one showerhead isn’t unusual in building water, and your questionnaire didn’t ask about showers. Your data point to the spa; follow the showerhead up without naming it a cause.' : 'Preliminary results still count. A strong spa signal that fits the epidemiology is useful now, as long as you call it preliminary.';
  render();
}
function sendBrief() {
  const r = S.brief.recs; const good = ['spa', 'notify', 'clinicians', 'wmp'], bad = ['pool', 'hotel', 'abx', 'boil'];
  if (!Object.values(r).some(Boolean)) { toast('Pick at least one recommendation.'); return; }
  if ((S.brief.bottom || '').trim().length < 20 || !IC.Written.enough(S.brief.bottom, 5)) { toast('Write your bottom line for the hotel first, in a full sentence.'); return; }
  if (isE() && ((S.brief.limits || '').trim().length < 60 || !IC.Written.enough(S.brief.limits, 12))) { toast('Write your limitations section first, a few sentences.'); return; }
  if (S.level === 'mha' && !Object.values(S.brief.budget || {}).some(Boolean)) { toast('Fill in the budget request first.'); return; }
  if (S.level === 'mha') S.pts.budget = budgetScore();
  S.pts.recs = Math.max(0, Math.min(6, good.filter(k => r[k]).length * 1.5 - bad.filter(k => r[k]).length * 2));
  advance(at(3, 10, 30)); S.brief.sentAt = now(); S.pts.late = S.brief.sentAt > DUE ? -4 : 0;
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
  if (a === 'level') { const who = IC.Who.take(); if (!who) { toast('Type your name or student ID first.'); const i = $('ic-who'); if (i) i.focus(); return; } { const prev = IC.Who.saved(KEY, who); if (prev && prev.v === S.v && prev.level === el.dataset.v && !prev.scored && prev.seed) { S = prev; build(); render(); toast('Welcome back. Picking up your saved run.'); return; } } S.student = who; if (el.disabled || (IC.Link.level && el.dataset.v !== IC.Link.level) || IC.Link.triesLeft((attempts()[el.dataset.v] || []).length) <= 0) return; S.level = el.dataset.v; S.startedAt = new Date().toISOString(); S.app = 'mail'; render(); return; }
  if (a === 'trap') return sendTrap(id);
  if (a === 'callstart') { S.call.step = 1; render(); return; }
  if (a === 'callq') { S.call.open = el.dataset.v === 'open'; S.pts.open = S.call.open ? 4 : 0; S.call.step = 2; syncData(); render(); return; }
  if (a === 'callg') { S.call.others = el.dataset.v === 'yes'; S.pts.others = S.call.others ? 4 : 0; S.call.step = 3; S.outAdded = S.call.others; advance(at(1, 16, 30)); toast('Calls done. The field team is phoning controls tonight.'); render(); return; }
  if (a === 'binw') { S.curve.bin = +el.dataset.w; render(); return; }
  if (a === 'readcurve') return readCurve();
  if (a === 'labseen') { S.labSeen = true; render(); return; }
  if (a === 'revisedef') return reviseDef();
  if (a === 'sendenv') return sendEnv();
  if (a === 'envwait') { if (!S.env.sent || envPosted()) return; advance(S.env.sentAt + ENV_LAG - (S.delay || 0)); S.app = 'lab'; toast('Results are in.'); render(); return; }
  if (a === 'envread') return envRead(el.dataset.v === 'none');
  if (a === 'checkhand') return checkHand();
  if (a === 'readtab') return readTab();
  if (a === 'stratby') return stratBy();
  if (a === 'checkstrat') return checkStrat();
  if (a === 'interp') return interp();
  if (a === 'checkmatch') return checkMatch();
  if (a === 'matchinterp') return matchInterp();
  if (a === 'sendbrief') return sendBrief();
  if (a === 'push') return sendPush();
  if (a === 'replay') { if (IC.Link.triesLeft((attempts()[S.level] || []).length) <= 0) return; S = fresh(IC.Link.data ? IC.Link.seed('hotel', 'hotel-2026') : 'hotel-' + Math.random().toString(36).slice(2, 8)); build(); render(); toast(IC.Link.data ? 'Same dataset as everyone on your link. Fresh start.' : 'New dataset. Same hotel, different guests.'); return; }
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
  if (t.dataset.gap) { S.ll.gap = t.checked; render(); return; }
  if (t.dataset.trap) { (S.trapSel = S.trapSel || {})[t.dataset.trap] = t.value; save(); return; }
  if (t.dataset.rec) { S.brief.recs[t.dataset.rec] = t.checked; save(); return; }
  if (t.dataset.bud) { S.brief.budget[t.dataset.bud] = t.checked; render(); return; }
  if (t.dataset.excl) { S.tab.excl[t.dataset.excl] = t.checked; save(); return; }
  if (t.dataset.site) { S.env.sites[t.dataset.site] = t.checked; save(); return; }
  if (t.dataset.bind && (t.type === 'radio' || t.tagName === 'SELECT')) { setPath(t.dataset.bind, t.value); save(); return; }
});
document.addEventListener('keydown', e => { if (e.target.id === 'calcin' && e.key === 'Enter') { const r = calcEval(S.calcExpr); if (isFinite(r)) { S.calcExpr = String(Math.round(r * 10000) / 10000); renderCalc(); save(); } } });

IC.Sheet.bind(() => S && S.ll, render, save);
IC.Tour.bind(KEY, () => S && S.app, render, toast);
render();
})();
