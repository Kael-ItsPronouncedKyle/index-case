(function () {
'use strict';
/* Index Case, Case 03: Main Street. On the job build.
   Same desktop, levels, traps, clock and accessibility handling as The Hotel; a case-control study of a
   Salmonella outbreak at ten restaurant salad bars that doesn't behave like a natural outbreak. The student
   is scored on noticing that, calling law enforcement at a sensible time, and defending the call in writing.
   The epidemiologist's job ends at "this may be deliberate": nothing here hunts or names anyone. */
const KEY = 'ic-mainstreet-onthejob-v1';
const CASE = { id: 'mainstreet', code: 'HBM-03', title: 'Main Street' };
document.documentElement.lang = document.documentElement.lang || 'en';
const EXPOS = [['bar', 'Salad bar'], ['lettuce', 'Lettuce (any dish)'], ['burger', 'Hamburger'], ['water', 'Tap water or ice'], ['coffee', 'Coffee'], ['dessert', 'Dessert']];
const EXSHORT = { bar: 'Bar', lettuce: 'Lett.', burger: 'Burg.', water: 'Water', coffee: 'Coffee', dessert: 'Dess.' };
const CRIT = ['diarrhea', 'fever', 'cramps', 'vomiting', 'nausea', 'headache', 'bloody', 'cx'];
const CRIT_LABEL = { diarrhea: 'Diarrhea (3 or more loose stools in a day)', fever: 'Fever', cramps: 'Stomach cramps', vomiting: 'Vomiting', nausea: 'Nausea', headache: 'Headache', bloody: 'Bloody diarrhea', cx: 'Stool culture grew Salmonella Typhimurium' };
const CRIT_SHORT = { diarrhea: 'D', fever: 'F', cramps: 'Cr', vomiting: 'V', nausea: 'N', headache: 'H', bloody: 'B', cx: 'Cx' };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const dl = (d, wd) => IC.msDayLabel(d, wd);
const tl = T => IC.msTimeLabel(T);
const REST = IC.msRestaurants;
const restName = id => (REST.find(r => r.id === id) || { name: '?' }).name;

function fresh(seed) {
  return {
    v: 1, case: 'mainstreet', seed: seed || IC.Link.seed('main', 'main-2026'), level: null, startedAt: null, dec: {}, app: 'mail', mailOpen: 'm1', read: {},
    def: { required: [], anyOf: [], minAnyOf: 0, maxHours: 0, exclOther: false },
    defApplied: false, defStats: null, defLockedAt: 0, defRevised: false,
    call: { step: 0, open: null, others: null }, outAdded: false, dupInData: false,
    le: { step: 0, say: '', called: false, at: 0, evidence: [], rating: '', early: false, msg: '' },
    curve: { bin: 0, shape: '', meaning: '', readDone: false, msg: '' },
    ll: { filters: {}, gap: false, sort: 'id' },
    env: { sites: {}, sent: false, sentAt: 0, read: '', done: false, msg: '' },
    labSeen: false, wgsSeen: false,
    tab: { or: '', lo: '', hi: '', pc: '', pk: '', tries: 0, done: false, msg: '', vehicle: '', excl: {}, mean: '', read: false, rmsg: '' },
    strat: { by: '', byOk: false, byWrong: 0, bymsg: '', or1: '', or0: '', mh: '', interp: '', tries: 0, tablesOk: false, done: false, msg: '' },
    brief: { recs: {}, budget: {}, text: '', bottom: '', limits: '', verdict: '', defense: '', sent: false, sentAt: 0, push: '', done: false },
    clock: 1 * 1440 + 8 * 60 + 12, delay: 0,
    calcOpen: false, calcExpr: '', scored: false,
    pts: { def: 0, curve: 0, shape: 0, meaning: 0, hand: 0, vehicle: 0, excl: 0, mean: 0, strat: 0, interp: 0, env: 0, envRead: 0, open: 0, others: 0, recs: 0, bottom: 0, push: 0, late: 0, budget: 0, lim: 0, call: 0, callmsg: 0, verdict: 0, defense: 0 }
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(IC.Who.runKey(KEY)) || 'null'); } catch (e) { S = null; }
if (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.S) S = window.claude.hot.data.S;
if (!S || S.v !== 1 || S.case !== 'mainstreet') S = fresh();
// A link that sets the level starts a new run if the saved one is at another level (finished runs stay in the record).
if (IC.Link.level && S.level && S.level !== IC.Link.level) S = fresh();
if (window.claude && window.claude.hot && window.claude.hot.snapshot) { try { window.claude.hot.snapshot(() => ({ S })); } catch (e) {} }

let D;
function build() {
  D = IC.buildMainStreet(S.seed);
  D.reports.forEach(p => { p.bar0 = p.bar; p.isCase = 0; });
  const local = D.reports.filter(p => p.target && !p.traveler);
  D.callee = local.filter(p => p.bar && p.lettuce && p.wave === 2 && p.sym.fever).sort((a, b) => a.onsetT - b.onsetT)[0] || local.filter(p => p.bar).sort((a, b) => a.onsetT - b.onsetT)[0];
  const r = IC.prng(IC.hashSeed(S.seed + '-m'));
  const pick = (arr, n) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
  // recall bias: if the interview leads, two cases who never went to the salad bar later "remember" it
  D.biasIds = new Set(pick(local.filter(p => !p.bar && p !== D.callee), 2).map(p => p.id));
  // one patient reported twice: by the ER and again by the clinic that saw them the next day
  const orig = local.filter(p => p.bar && p !== D.callee && p.source === 'Tamarack General ER')[0] || local.filter(p => p.bar && p !== D.callee)[0];
  D.dupOf = orig;
  D.dup = Object.assign({}, orig, { id: D.reports.length + 1, source: 'Valley Clinic', dup: 1, sym: Object.assign({}, orig.sym), isCase: 0 });
  syncData();
}
function syncData() {
  D.reports.forEach(p => { p.bar = (S.call.open === false && D.biasIds.has(p.id)) ? 1 : p.bar0; });
  D.dup.bar = D.dupOf.bar;
  const reps = D.reports.concat([D.dup]);
  if (S.defApplied) reps.forEach(p => { p.isCase = IC.isMSCase(p, S.def) ? 1 : 0; });
  else reps.forEach(p => { p.isCase = 0; });
}
const LV = () => S.level || 'mph';
const isU = () => LV() === 'ug', isE = () => LV() === 'epi';
function hint(t) { return isE() ? '' : t; }
const at = (d, h, m) => d * 1440 + h * 60 + m;
const now = () => S.clock + (S.delay || 0);
const DUE = at(3, 12, 0), CTRL_T = at(2, 7, 30), SER_T = at(1, 13, 0), ENV_LAG = 20 * 60;
const wgsT = () => S.dec.lab === 'serotype' ? at(4, 9, 0) : at(2, 9, 0);
function wgsPosted() { return now() >= wgsT(); }
function reportsVisible() { let R = D.reports.filter(p => S.outAdded || !p.traveler); if (S.dupInData) R = R.concat([D.dup]); return R; }
function controlsReady() { return now() >= CTRL_T; }
function controls() { return D.controls; }
function pop() { return reportsVisible().filter(p => p.isCase).concat(controlsReady() ? controls() : []); }
function cases() { return reportsVisible().filter(p => p.isCase); }
build();
function save() { try { localStorage.setItem(IC.Who.runKey(KEY, S.student), JSON.stringify(S)); } catch (e) {} }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3200); }
function fmtClock(m) { const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60; const hh = ((h + 11) % 12) + 1; return DAYS[d % 7] + ' ' + hh + ':' + String(mi).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); }
function caseDay(m) { return Math.floor(m / 1440) + 1; }
function advance(to) { if (to > S.clock) S.clock = to; }
function shuffled(arr, salt) { const r = IC.prng(IC.hashSeed(S.seed + '-' + salt)); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const f2 = x => x == null ? 'not defined' : isFinite(x) ? x.toFixed(2) : x === Infinity ? '∞' : 'not defined';
const fnum = x => isFinite(x) ? +x.toFixed(2) : null;
const ci2 = (lo, hi) => isFinite(lo) && isFinite(hi) ? `${f2(lo)} to ${f2(hi)}` : 'not defined';
function num(v) { if (v === null || v === undefined) return NaN; const s = String(v).replace('%', '').trim(); return s === '' ? NaN : Number(s); }
function closeP(v, truth) { return Math.abs(num(v) - truth) <= 0.151; }
function closeR(v, truth) { if (!isFinite(truth)) return IC.Link.isNA(v); return Math.abs(num(v) - truth) <= Math.max(0.011, 0.01 * truth); }
const list3 = a => a.join(', ').replace(/, ([^,]*)$/, ' and $1');
const money = n => '$' + n.toLocaleString('en-US');

/* ---------- truth from the engine ---------- */
function truthExp(key) { const t = IC.twoByTwo(pop(), key); const o = IC.orWithCI(t); return { t, pc: t.a / (t.a + t.c) * 100, pk: t.b / (t.b + t.d) * 100, or: o.or, lo: o.lo, hi: o.hi, tbLo: o.tbLo, tbHi: o.tbHi }; }
function truthStrat(by) { return IC.stratified(pop(), 'lettuce', by || 'bar'); }
function stratCat() { return truthStrat().mhOr >= 1.25 ? 'partial' : 'notind'; }
const CURVE_START = 6, CURVE_END = 29;
function curveFor(bin) {
  const cs = cases().filter(p => p.onsetDay != null); const n = Math.ceil((CURVE_END - CURVE_START) / bin); const bins = Array(n).fill(0);
  cs.forEach(p => { const i = Math.max(0, Math.min(n - 1, Math.floor((p.onsetDay - CURVE_START) / bin))); bins[i]++; });
  const on = cs.map(p => p.onsetDay); return { bins, n: cs.length, first: on.length ? Math.min(...on) : NaN, last: on.length ? Math.max(...on) : NaN };
}
// the two waves, read from the student's own cases: split at the longest run of days with no new cases
function waves() {
  const on = cases().map(p => p.onsetDay).filter(x => x != null).sort((a, b) => a - b);
  if (on.length < 2) return null;
  let gi = 0, gap = 0; for (let i = 1; i < on.length; i++) if (on[i] - on[i - 1] > gap) { gap = on[i] - on[i - 1]; gi = i; }
  if (gap < 3) return null;
  return { w1: [on[0], on[gi - 1]], w2: [on[gi], on[on.length - 1]], gap: gap - 1, n1: gi, n2: on.length - gi };
}
function restCount(list) { return new Set((list || cases()).map(p => p.rest)).size; }

/* ---------- tasks ---------- */
function tasks() {
  return [
    ['Read the clinic report and the supervisor email', !!(S.read.m1 && S.read.m3), 'mail'],
    ['Write a case definition before any calls', S.defApplied, 'forms'],
    ['Interview someone who got sick', S.call.step >= 3, 'phone'],
    ['Send field checks to environmental health', S.env.sent, 'lab'],
    ['Plot and read the epi curve', S.curve.readDone, 'graph'],
    ['Check the patients’ lab results', S.labSeen, 'lab'],
    ['Read the case-control table', S.tab.read, 'tables'],
    [isU() ? 'Is lettuce a risk on its own?' : 'Check for confounding', S.strat.done, 'tables'],
    ['Brief the health officer by Thu noon', S.brief.done, 'brief']
  ];
}
/* ---------- traps: plausible calls and emails with delayed costs ---------- */
const LEVEL_NAMES = { ug: 'Undergraduate', mph: 'MPH', mha: 'MHA', epi: 'Epidemiology major' };
function traps() {
  const lt = S.tab.read ? truthExp('lettuce') : null;
  return [
    { id: 'theory', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 8, 40), from: 'Harlow Bend resident', av: '#8A5A2B', ini: 'HR', subj: 'It’s the town water',
      body: [isU() ? 'Half my street is sick. Everybody drinks the same city water. Why hasn’t anyone tested it?' : 'Half my street is sick, and we all drink the same city water. The water tower was repainted last month. Has anyone checked the water?'],
      opts: [['lead', 'Make the water your lead: call the water department this morning and add water questions to the interviews', 0, 120, 'You spent two hours on one caller’s theory, and your interviews leaned toward it. Water belongs on the questionnaire with everything else, but locking onto the first story you hear is how investigations go off track.'],
        ['log', 'Thank them and note tap water as one exposure to ask every case and control about', 2, 0, 'Right. Water has caused Salmonella outbreaks, so it’s a fair question. Asking it of everyone, the same way, lets the data answer it.'],
        ['no', 'Reassure them that Salmonella doesn’t spread through water', 0, 0, 'Waterborne Salmonella outbreaks have happened. Ruling something out by reassurance, before any data, costs trust when it turns out to be wrong.']] },
    { id: 'list', lv: ['ug', 'mph', 'epi'], when: () => true, t: at(1, 9, 5), from: 'Restaurant owners’ association', av: '#1F5FA8', ini: 'RA', subj: 'People you can compare',
      body: ['Your team asked for diners to compare with the sick ones. We can send our loyalty-club regulars, who’ll happily take a call. Or the people who ate at the same table as the sick ones, since they had the same night out.'],
      opts: [['regulars', 'The regulars are a good start. Send those', 0, 180, 'Loyalty-club regulars aren’t a sample of the diners the cases came from, and they may order differently. You lost three hours redrawing controls at random from receipts.'],
        ['companions', 'Use the people at the same table. They had the same meal', 0, 60, 'Tablemates usually share the same salad bar trip. Controls who share the exposure pull the odds ratio toward 1. That’s overmatching. Redrawing them cost an hour.'],
        ['random', 'Send the receipts and reservations. We’ll pick controls at random from people who ate at the same ten restaurants in the same weeks and didn’t get sick', 2, 0, 'Right. Controls should come from the same population the cases came from, picked without regard to what they ate.']] },
    { id: 'lab', lv: ['mph', 'epi'], when: () => true, t: at(1, 9, 40), from: 'State lab', av: '#7A2E22', ini: 'SL', subj: 'Salmonella isolates coming in',
      body: ['Isolates are arriving from the Harlow Bend clinics. Serotyping takes about a day. Do you want anything beyond that?'],
      opts: [['serotype', 'Serotype is enough. We know it’s Salmonella', 1, 0, 'Serotype tells you the kind of Salmonella, not whether ten restaurants share one strain. Sequencing results came back after your briefing.'],
        ['wgs', 'Sequence every isolate, from every restaurant and any food samples, and upload them to PulseNet', 2, 0, 'Right. Whole-genome sequencing shows whether patients at different restaurants share one strain, and PulseNet shows whether anyone else in the country has it.'],
        ['stool', 'Culture stool from everyone who ate at the ten restaurants, sick or not', 0, 120, 'Testing thousands of well diners takes weeks and doesn’t tell you who had the outbreak strain. It cost two hours to take the request back.']] },
    { id: 'reporter', lv: ['ug', 'mph', 'epi'], when: () => S.defApplied, t: at(1, 14, 10), from: 'Harlow Bend Courier', av: '#4B5563', ini: 'HC', subj: 'Is someone poisoning the salad bars?', w: 2,
      body: [isU() ? 'People online are saying someone is poisoning the salad bars on purpose. Is that true? We print at 5.' : 'Social media is full of people saying someone is poisoning the salad bars on purpose. Can you confirm you’re looking at that? We print at 5.'],
      opts: [['confirm', 'Say the department is looking into whether it was deliberate', 0, 0, 'You put a guess on the front page. If it’s natural, you scared a town for nothing; if it isn’t, you told whoever did it what you know before law enforcement had a chance to look.'],
        ['nocomment', 'Tell them the department can’t comment on an open investigation', 1, 0, 'Safe for you, but people deciding where to eat tonight hear nothing useful. Silence feeds the rumors too.'],
        ['holding', 'Offer a holding statement: we’re investigating Salmonella among people who ate at several local restaurants; salad bars are being closed as a precaution; anyone with diarrhea and fever should see a doctor; update Thursday', 2, 0, 'A short holding statement (what you know, what people should do, when you’ll say more) keeps trust without saying more than the evidence shows, tells sick people what to do, and doesn’t speculate about causes.']] },
    { id: 'dup', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(1, 16, 45), from: 'Valley Clinic', av: '#3F7A6E', ini: 'VC', subj: 'Another Salmonella case',
      body: [`New case for you: ${D.dup.first} ${D.dup.last}, ${D.dup.age}, diarrhea${D.dup.sym.fever ? ' and fever' : ''}. Ate at ${restName(D.dup.rest)} on ${dl(D.dup.mealDay)}. We saw them this morning.`],
      opts: [['add', 'Add the patient to the line list as a new case', 0, 0, `${D.dup.first} ${D.dup.last} was already on your list as #${D.dupOf.id}, reported by the ER the day before. Counting the same salad bar diner twice inflated your case count and the salad bar’s odds ratio.`],
        ['match', 'Check name, age, restaurant, meal date and onset against the line list before adding a row', 2, 0, `Right. It matched #${D.dupOf.id}, the same patient seen at the ER and then at the clinic. Matching before you add a row keeps counts honest.`]] },
    { id: 'privacy', lv: ['mph', 'epi'], when: () => S.call.step >= 3, t: at(2, 7, 50), from: 'Owner, Ridgeline Grill', av: '#1F5FA8', ini: 'RG', subj: 'Who says they got sick at my place?', w: 2, critical: 'share',
      body: ['My insurance company wants the names of the customers who say they got sick at the Ridgeline, so they can check the claims. Can you send me your list?'],
      opts: [['share', 'Send the names. They did eat there', 0, 0, 'Names and diagnoses are confidential health information. Sharing them breaks that, and people stop being honest with you. In a real health department this is a reportable breach.'],
        ['notice', 'No, but I’ll send what your staff should watch for and what you need to do before the salad bar reopens', 2, 0, 'Share the protective information, never the people.']] },
    { id: 'wait', lv: ['mph', 'epi'], when: () => S.curve.readDone, t: at(2, 9, 15), from: 'Restaurant owners’ association', av: '#1F5FA8', ini: 'RA', subj: 'Keep the salad bars open?', w: 2,
      body: ['Can the salad bars stay open until the lab says which ingredient it was? Closing them at ten places will hurt every one of us, and people will think the whole town is unsafe.'],
      opts: [['wait', 'Keep them open until the lab names an ingredient', 0, 0, 'The curve showed the exposure had already happened twice. Every day the bars stayed open was another chance for a third wave, and the lab may never name one ingredient.'],
        ['close', 'Close the salad bars at all ten restaurants now and throw out what’s on them; they reopen after cleaning and inspection', 2, 0, 'Right. Closing the salad bars is cheap and reversible, and the restaurants can keep serving everything else. You don’t need lab proof to stop an exposure.'],
        ['all', 'Close every restaurant in town until results come back', 0, 0, 'Out of proportion. The data point at the salad bars, not the kitchens, and shutting a small town’s restaurants costs owners and workers a great deal without protecting anyone the salad bar closure doesn’t.']] },
    { id: 'colleague', lv: ['mph', 'epi'], when: () => S.tab.read, t: at(2, 11, 20), from: isE() ? 'Supervisor' : 'Coworker who worked the first wave', av: isE() ? '#6B5BA8' : '#0E6E80', ini: isE() ? 'SV' : 'CW', subj: 'Food handlers, same as last time',
      body: [`Saw your table.${lt ? ` Lettuce at ${f2(lt.or)} looks bad too.` : ''} In the first wave every restaurant I visited had a sick cook or server. It’s food handlers again. Let’s write it up as hand-washing and sick-leave problems and close it out.`],
      opts: [['agree', 'Agreed. Write it up as a food-handler problem', 0, 0, 'Sick workers are common in a big Salmonella outbreak because workers eat from the bar too. What matters is when they got sick compared with their customers, and whether anything links ten separate kitchens.'],
        ['check', 'Not yet. I want to see when the workers got sick compared with their customers, and whether anything links the ten restaurants', 2, 0, 'Right. A food-handler explanation has to account for timing and for ten unrelated restaurants. Check it before you sign it.']] }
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
    ['Case definition', 'how well your definition picks out the outbreak cases'],
    ['Descriptive epidemiology', 'the pattern on your epi curve and what it means'],
    ['Measures of association', 'your hand-checked odds ratio, the source you pick and what an odds ratio can tell you' + (lv === 'ug' ? '' : ', plus which confidence intervals exclude 1')],
    ['Confounding', 'your stratified tables and what you conclude from them' + (lv === 'ug' ? '' : ', including the Mantel-Haenszel ratio')],
    ['Lab and environment', 'the field checks you order and how you read the lab results'],
    ['Interviewing and communication', 'how you ask questions on the phone, the recommendations and bottom line in your briefing, your reply to pushback, and getting it in by the deadline'],
    ['Field judgment', 'how you handle the mail and calls that come in along the way'],
    ['Your call on the cause', 'what you conclude about how this happened, who you tell and when, and the reasons you write down']
  ];
  if (lv === 'mha') g.push(['Resources', 'your budget request']);
  if (lv === 'epi') g.push(['Limitations', 'the limitations section you write']);
  return g;
}
const RUBRIC_BREACH = 'Agreeing to share the names of sick customers with people who have no need for them is a confidentiality breach.';
const WRITTEN_NOTE = 'The game marks what you write by the points it covers. Your instructor can look at your words and change that mark.' + (IC.Link.level ? '' : ' The list shows the MPH level. Undergraduate skips the confidence intervals and the adjusted ratio, MHA adds a budget part, and the Epidemiology major level adds a written limitations part' + '' + '.');
function viewStart() {
  const lv = [['ug', 'Undergraduate', 'Clean data, fewer traps, feedback after each step, formula cards.'],
    ['mph', 'MPH', 'All the traps, a duplicate report, odds ratios with confidence intervals and Mantel-Haenszel. The full review comes at the end.'],
    ['mha', 'MHA', 'The MPH analysis plus a budget request, with more weight on the media, privacy and the cost of getting the call wrong.'],
    ['epi', 'Epidemiology major', 'No hints, you choose what to stratify by, and you write the limitations.']];
  const tries = attempts(); const runsAt = k => (tries[k] || []).length;
  const shown = lv.filter(([k]) => !IC.Link.level || k === IC.Link.level);
  return win('Case assignments · Epidemiology Program', '', `<div class="wbody">
    <div class="folder" style="max-width:760px"><span class="eyebrow">Case 03 · ${CASE.code}</span><h1 style="font-size:30px;margin:8px 0 6px">Main Street</h1><p style="margin:0;max-width:60ch">A clinic in a small town is seeing dozens of people with Salmonella, and nearly all of them ate out in town in the days before. Something like it happened a couple of weeks ago, and it was written off. Too many people ate at too many places to interview everyone, so this one is a case-control study.</p></div>
    ${IC.Link.startNoteHTML(IC.Link.level ? runsAt(IC.Link.level) : 0)}
    ${IC.Who.fieldHTML()}
    <h2 style="font-size:18px">${IC.Link.level ? 'Your level' : 'Pick your level'}</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${shown.map(([k, n, d]) => `<button class="opt" data-act="level" data-v="${k}"${IC.Link.triesLeft(runsAt(k)) <= 0 ? ' disabled aria-disabled="true"' : ''} style="flex-direction:column;align-items:flex-start;text-align:left;background:var(--win);color:var(--fg)"><b style="font-size:17px">${n}</b><span class="small muted">${d}</span>${tries[k] && tries[k].length ? `<span class="small muted">First score: ${tries[k][0].score} · ${tries[k].length} ${tries[k].length === 1 ? 'attempt' : 'attempts'}</span>` : ''}</button>`).join('')}</div>
    <p class="small muted" style="margin:0">Your level stays fixed for this run. Your first score at each level is kept, even if you replay. ${IC.Link.CLOCK_NOTE} The town, the restaurants, the people and every number in this case are made up for teaching.</p>
    ${IC.Link.rubricHTML(rubricGroups(IC.Link.level || 'mph'), RUBRIC_BREACH, WRITTEN_NOTE)}
    ${IC.Export.panelHTML({ compact: true })}</div>`);
}
function attempts() { try { return JSON.parse(localStorage.getItem(IC.Who.attemptsKey(KEY, S && S.student)) || '{}'); } catch (e) { return {}; } }
function recordAttempt(rec) { if (S.scored) return; const a = attempts(); (a[S.level] = a[S.level] || []).push(rec); try { localStorage.setItem(IC.Who.attemptsKey(KEY, S && S.student), JSON.stringify(a)); } catch (e) {} S.scored = true; S.result = rec; }

/* ---------- mail ---------- */
function mails() {
  const list = [
    { id: 'm1', from: 'Valley Clinic infection prevention', av: '#3F7A6E', ini: 'VC', t: at(0, 16, 10), subj: 'Salmonella, lots of it',
      body: ['Since the weekend we’ve seen dozens of people with diarrhea, cramps and fever, and the lab is growing Salmonella from their stool. Nearly all of them ate out in town in the few days before, at a lot of different restaurants.', 'We saw a smaller bump like this about ten days ago. Can someone call us back?'] },
    { id: 'm2', from: 'State epidemiologist', av: '#7A2E22', ini: 'SE', t: at(0, 17, 40), subj: 'Harlow Bend reports',
      body: ['More than 300 people in and around Harlow Bend have reported diarrheal illness since early September, in two bursts. That’s far more than the field team can interview this week.', `We’ve put a random sample of ${D.reports.length - D.reports.filter(p => p.traveler).length} reports into your line list for the study, including some that may turn out not to be this outbreak.`] },
    { id: 'm3', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(1, 7, 31), subj: 'Harlow Bend: this one is yours',
      body: ['Morning. Harlow Bend is yours. In the first burst, two weeks ago, the team visited four restaurants, found sick cooks and servers at each, and wrote them up as food-handler problems. Now it’s back, and bigger.', 'The health officer wants a briefing by Thursday at noon: what’s making people sick, how sure we are, and what restaurants and the public should do.', 'We’ll run a case-control study: interview the cases, then about two controls per case from people who ate at the same restaurants in the same weeks and didn’t get sick.', isE() ? 'As always: write your case definition before you start calling people.' : 'As always: write your case definition before you start calling people. And our usual protocol stands: if anything about an outbreak doesn’t add up, the law enforcement liaison line is in the phone.'] },
    { id: 'm4', from: 'Restaurant owners’ association', av: '#1F5FA8', ini: 'RA', t: at(1, 7, 52), subj: 'RE: the restaurants you asked about', attach: 'harlowbend_restaurants.xlsx',
      body: ['Attached: the ten restaurants your team asked about, with receipts and reservations from Sep 7 to 25.', 'All ten have salad bars. They’re independent places, no chains, with different owners and cooks. Some buy from the same distributors, most don’t.'], act: ['ll', 'Open the line list'] },
    { id: 'm6', from: 'State lab', av: '#7A2E22', ini: 'SL', t: SER_T, subj: 'Serotype results posted: HBM-03', body: ['Serotype results on stool isolates from the Harlow Bend patients are posted to the lab portal.'], act: ['lab', 'Open the lab portal'] }
  ];
  if (S.dec.lab !== 'serotype') list.push({ id: 'mw', from: 'State lab', av: '#7A2E22', ini: 'SL', t: wgsT(), subj: 'Sequencing results posted: HBM-03', body: ['Whole-genome sequencing results for the Harlow Bend isolates are posted to the lab portal.'], act: ['lab', 'Open the lab portal'] });
  if (S.call.step >= 3 && S.call.others === false) list.push({ id: 'm5', from: 'State epidemiologist', av: '#7A2E22', ini: 'SE', t: at(1, 17, 10), subj: 'Travelers?',
    body: ['Heads up: the highway runs right past the truck stop and the diner. Travelers who ate there and got sick at home would be reported by their own counties, and we haven’t heard from any.', 'Worth asking every case who else they know who got sick.'] });
  list.push({ id: 'mc', from: 'Field team', av: '#2E7D4F', ini: 'FT', t: CTRL_T, subj: 'Control interviews done',
    body: [`We reached ${D.controls.length} people who ate at the same ten restaurants in the same weeks and didn’t get sick, picked at random from receipts and reservations, and asked them the same questions as the cases. They’re in your line list now.`] });
  if (S.env.sent) list.push({ id: 'me', from: 'Environmental health', av: '#2E7D4F', ini: 'EH', t: S.env.sentAt + ENV_LAG, subj: 'Field check results: all ten restaurants', body: ['Results from the field checks are in the lab portal, restaurant by restaurant.'], act: ['lab', 'Open the lab portal'] });
  if (S.le.called) list.push({ id: 'mle', from: S.le.rating === 'early' ? 'Sheriff’s office' : 'FBI field office, WMD coordinator', av: '#374151', ini: S.le.rating === 'early' ? 'SO' : 'FB', t: S.le.at + 30, subj: 'RE: your call about Harlow Bend', body: leBody() });
  if (S.le.early) list.push({ id: 'mp', from: 'Harlow Bend Courier', av: '#4B5563', ini: 'HC', t: S.le.at + 120, subj: 'Deputies at the restaurants?',
    body: ['Readers are sending us photos of sheriff’s deputies at two restaurants on Main Street, and people are saying the FBI is involved. Several places say tonight’s reservations have been canceled. Can you tell us what’s going on?', '(A deputy asked owners some questions after your call. Nobody had the evidence yet to explain why.)'] });
  if (S.tab.read) list.push({ id: 'm7', from: 'Restaurant owners’ association', av: '#1F5FA8', ini: 'RA', t: at(2, 11, 40), subj: 'When can the salad bars reopen?',
    body: ['Customers keep asking about the salad bars. What do we have to do before we can open them again, and is there anything else we should change? Owners need an answer by Friday.'] });
  if (S.brief.sent) list.push({ id: 'm8', from: 'Health officer', av: '#B45309', ini: 'HO', t: S.brief.sentAt + 10, subj: 'RE: Harlow Bend briefing', push: true, body: hoBody() });
  if (S.brief.done) list.push({ id: 'm9', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', t: at(4, 16, 30), subj: 'After-action review: Harlow Bend', body: ['Your review is ready.'], act: ['debrief', 'Open the after-action review'] });
  traps().filter(t => t.when()).forEach(t => list.push(Object.assign({}, t, { trap: true })));
  const nw = Math.max(now(), S.brief.done ? at(4, 16, 30) : 0, S.brief.sent ? S.brief.sentAt + 10 : 0);
  return list.filter(m => m.t <= nw).map(m => Object.assign(m, { time: fmtClock(m.t) })).sort((a, b) => b.t - a.t);
}
function leBody() {
  const r = S.le.rating, say = S.le.say;
  const out = [];
  if (r === 'early') out.push('Thanks for the call. Honestly, from what you have so far, this sounds like a restaurant outbreak, and we see plenty of those. We sent a deputy to ask a couple of owners some questions. Call back if you find something that doesn’t fit.');
  else if (r === 'fair') out.push('Thanks. We’ve opened a file. Send us what you find as it comes in, especially anything from the lab that ties the restaurants together.');
  else out.push('That’s a pattern we take seriously: one strain, ten unrelated restaurants, two separate waves and nothing natural that links them. We’ll set up a joint review of the data with your department and keep it quiet while we look. Keep doing your job; we’ll do ours.');
  if (say === 'accuse') out.push('One thing: you told us someone poisoned the salad bars. Nobody can say that yet, you included. Tell us what the data show and what doesn’t fit, and let us work out the rest.');
  if (say === 'handoff') out.push('And to be clear, this doesn’t become our case instead of yours. People are still getting sick. We need your department running the public health side the whole time.');
  if (say === 'facts' && r !== 'early') out.push('Thanks for laying it out the way you did: what you know, what doesn’t fit, and what you’re still doing to protect people.');
  return out;
}
function hoBody() {
  const out = [];
  if (S.brief.sentAt > DUE) out.push('This came in after noon. I had to talk to the mayor before I saw it, with what I had.');
  else out.push('Thanks, this is clear.');
  if (S.level === 'mha') {
    const tot = budgetTotal(); const b = S.brief.budget || {};
    if (tot > BUDGET_CAP) out.push(`On the money: you asked for ${money(tot)} and I have ${money(BUDGET_CAP)}. I cut it down myself.`);
    else out.push(`On the money: ${money(tot)} fits the emergency line.`);
    if (S.brief.recs.bars && !b.inspect) out.push('You want the salad bars inspected before they reopen, but you didn’t fund the inspections. Who signs off?');
  }
  if (S.le.called) out.push(S.le.early ? 'The mayor is furious that deputies were asking questions on Main Street before we had anything to show. He wants this called a food-handler problem, like the first burst, so the town calms down. Why shouldn’t I?' : 'I saw you called the FBI liaison. The mayor has heard rumors and wants this called a food-handler problem, like the first burst, so the town calms down. Why shouldn’t I?');
  else out.push('The mayor has heard rumors and wants this called a food-handler problem, like the first burst, so the town calms down. Why shouldn’t I?');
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
    `<div class="tray"><button class="trayb" data-act="calc">Calculator</button><button class="trayb" data-act="theme" aria-label="Switch light or dark">Light/dark</button><span class="clk mono">${fmtClock(now())}</span></div>`;
}
function notepadHTML() {
  const ts = tasks(); const firstOpen = ts.findIndex(t => !t[1]);
  return `<div class="notepad"><h2>Harlow Bend</h2><ul>${ts.map((t, i) => `<li class="${t[1] ? 'done' : i === firstOpen ? 'now' : ''}">${esc(t[0])}</li>`).join('')}</ul></div>`;
}
function renderSide() {
  $('side').innerHTML = `<div class="clockcard"><span class="eyebrow">Case clock</span><span class="eyebrow">Day ${caseDay(S.clock)}</span><span class="big">${fmtClock(now())}</span><span class="muted small" style="grid-column:1 / -1">Briefing due Thu 12:00 PM</span>${!S.brief.sent && now() > DUE ? '<span class="late small">Your briefing is late</span>' : ''}</div>` + notepadHTML() +
    `${IC.Who.lineHTML(S.student)}<button class="btn sm" data-act="restart" style="align-self:flex-start;background:transparent;color:var(--bar-fg);border-color:rgba(255,255,255,.25)">Start the case over</button>`;
  IC.Who.mobile($('side'));
}
function win(title, right, body) { return `<div class="titlebar"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="wtitle" tabindex="-1">${title}</span>${right ? `<span class="right">${right}</span>` : ''}</div>${body}`; }

function viewMail() {
  const ms = mails();
  if (!ms.find(m => m.id === S.mailOpen)) S.mailOpen = ms[0].id;
  const m = ms.find(x => x.id === S.mailOpen); S.read[m.id] = true;
  const list = ms.map(x => `<button class="mitem ${S.read[x.id] ? '' : 'unread'}" data-act="mail" data-id="${x.id}" ${x.id === m.id ? 'aria-current="true"' : ''}><span class="from"><b>${esc(x.from)}</b><span class="small muted">${x.time}</span></span><span class="subj">${esc(x.subj)}</span><span class="prev">${esc(x.body[x.body.length - 1])}</span></button>`).join('');
  let extra = '';
  if (m.attach) extra += `<div class="row"><span class="note mono">📎 ${m.attach}</span></div>`;
  if (m.act) extra += `<div class="row"><button class="btn primary" data-act="open" data-id="${m.act[0]}">${m.act[1]}</button></div>`;
  if (m.id === 'm7') extra += `<div class="row"><button class="btn primary" data-act="open" data-id="brief">Answer it in your briefing</button></div>`;
  if (m.push) extra += pushbackHTML();
  if (m.trap) extra += trapHTML(m);
  return win('Mail · Epidemiology Program', `${unread()} unread`, `<div class="mail"><div class="mlist" id="inbox">${list}</div><article class="mread"><a class="mback linkbtn" href="#inbox">↑ Back to the inbox (${ms.length})</a><h1 style="font-size:22px">${esc(m.subj)}</h1><div class="who"><span class="av" style="background:${m.av}">${m.ini}</span><div><div style="font-weight:600">${esc(m.from)}</div><div class="small muted">to you · ${m.time}</div></div></div>${m.body.map(p => `<p>${esc(p)}</p>`).join('')}${extra}</article></div>`);
}
function pushbackHTML() {
  const opts = [
    ['a', 'Because the evidence doesn’t fit a food-handler outbreak. Workers got sick alongside their customers, not before them, and none of them links ten separate kitchens. It’s one strain at ten restaurants with no shared supplier, and lettuce from the same suppliers was safe off the salad bar. We can’t call it natural. We keep the salad bars closed, say only what we know in public, and let law enforcement review it quietly.'],
    ['b', 'Because nearly every case ate from a salad bar, so whatever it was, it was the salad bars, not the workers.'],
    ['c', 'Fair enough. Calling it food handlers for now calms the town, and we can correct it later if we need to.']
  ];
  if (S.brief.done) {
    const ok = S.brief.push === 'a';
    return `<div class="note ${ok ? 'good' : 'warn'}">${ok ? 'You answered with the evidence: worker timing, ten unrelated restaurants, one strain, no shared supplier, and what you’re doing about it. The health officer told the mayor the investigation stays open.' : 'The health officer needed the reasons a natural explanation doesn’t fit: when the workers got sick, ten unrelated restaurants, one strain and no shared supplier. Saying where people ate isn’t a reason, and calling it food handlers to calm the town puts out a conclusion you know the data don’t support.'}</div>`;
  }
  return `<fieldset><legend>Your reply</legend><div style="display:grid;gap:8px">${shuffled(opts, 'push').map(([k, t]) => `<label class="opt"><input type="radio" name="push" value="${k}" data-bind="brief.push" ${S.brief.push === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="push">Send reply</button></div></fieldset>`;
}

function viewForms() {
  const d = S.def; const dis = S.defApplied ? 'disabled' : '';
  const chk = (group, s) => `<label><input type="checkbox" data-def="${group}" value="${s}" ${d[group].includes(s) ? 'checked' : ''} ${group === 'anyOf' && d.required.includes(s) ? 'disabled title="Already required above"' : ''} ${dis}>${CRIT_LABEL[s]}</label>`;
  const res = S.defApplied ? `<div class="note good">Locked ${fmtClock(S.defLockedAt)}, after checking it with your supervisor and the clinic. <b class="mono">${cases().length}</b> of the ${reportsVisible().length} reports in your line list meet it right now. Every later count uses this definition. Reports that don’t meet it sit out the analysis; they aren’t controls.</div>` : (S.defRevised ? '<div class="note warn">You reopened your definition after the lab results. Lock it again, then redo the curve and the tables.</div>' : '');
  return win('Forms · Case definition', S.defApplied ? 'locked' : 'draft', `<div class="wbody">
    <div><span class="eyebrow">Harlow Bend outbreak · case definition</span><h1 style="font-size:24px;margin-top:4px">Who counts as a case?</h1><p class="muted" style="margin:6px 0 0;max-width:64ch">Person: ate at one of the ten Harlow Bend restaurants between Sep 7 and Sep 25. Place: those restaurants. The symptoms, the lab evidence and the time window are yours to set. Once you lock it, you judge every report the same way.</p></div>
    <fieldset><legend>Must have all of these</legend><div class="checks">${CRIT.map(s => chk('required', s)).join('')}</div></fieldset>
    <fieldset><legend>Plus at least <select id="minAny" data-defnum="minAnyOf" aria-label="How many of these a case needs, at least" ${dis}>${[0, 1, 2, 3].map(n => `<option value="${n}" ${d.minAnyOf === n ? 'selected' : ''}>${n}</option>`).join('')}</select> of these <span class="muted small" style="font-weight:400">(0 means no extra symptoms needed)</span></legend><div class="checks">${CRIT.map(s => chk('anyOf', s)).join('')}</div></fieldset>
    <fieldset><legend>Timing and exclusions</legend><div style="display:grid;gap:10px">
      <div class="row"><span id="hrLbl">Symptoms began within</span><select id="maxHours" data-defnum="maxHours" aria-labelledby="hrLbl hrAfter" ${dis}><option value="0" ${!d.maxHours ? 'selected' : ''}>Choose…</option>${[24, 48, 72, 144, 240].map(n => `<option value="${n}" ${d.maxHours === n ? 'selected' : ''}>${n} hours</option>`).join('')}</select><span class="muted small" id="hrAfter">after the restaurant meal</span></div>
      <label><input type="checkbox" data-defflag="exclOther" ${d.exclOther ? 'checked' : ''} ${dis}>Leave out anyone whose stool grew a different organism</label></div></fieldset>
    ${res}<div class="row">${S.defApplied ? `<button class="btn primary" data-act="open" data-id="phone">Start calling people</button>` : `<button class="btn primary" data-act="lockdef">Lock the case definition</button>`}</div></div>`);
}

/* ---------- phone: one interview, plus the law enforcement liaison line ---------- */
const LE_SAY = [['facts', 'Lay out what doesn’t fit a natural outbreak, say you can’t rule out deliberate contamination, and offer a joint review of your data while the health department keeps protecting people'],
  ['accuse', 'Tell them someone poisoned the salad bars and they need to find out who'],
  ['handoff', 'Ask them to take over the investigation so the health department can step back']];
function leEvidence() {
  const ev = [];
  if (S.curve.readDone) ev.push('curve');
  if (S.strat.done) ev.push('table');
  if (S.env.done && (S.env.sites.suppliers || S.env.sites.workers)) ev.push('field');
  if (S.wgsSeen) ev.push('strain');
  return ev;
}
const EV_LABEL = { curve: 'two waves on the epi curve', table: 'salad bar, not one ingredient', field: 'no shared supplier or worker', strain: 'one strain at every restaurant' };
function viewLE() {
  const le = S.le;
  let body;
  if (le.called) {
    body = `<div class="note">You called the liaison line ${fmtClock(le.at)}. ${le.evidence.length ? 'You had in hand: ' + esc(list3(le.evidence.map(k => EV_LABEL[k]))) + '.' : 'You had little evidence in hand yet.'} Their reply is in your mail.</div>`;
  } else if (S.brief.sent) {
    body = '<div class="note">Your briefing is sent. Anything further goes through the health officer.</div>';
  } else if (le.step === 1) {
    body = `<fieldset><legend>The duty agent picks up: “What have you got?”</legend><div style="display:grid;gap:8px">${shuffled(LE_SAY, 'le').map(([k, t]) => `<label class="opt"><input type="radio" name="lesay" value="${k}" data-bind="le.say" ${le.say === k ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="lecall">Say it</button><button class="btn" data-act="lecancel">Hang up without saying anything</button></div></fieldset>`;
  } else {
    body = `<div class="row"><button class="btn" data-act="lestart">Call the liaison line</button></div>`;
  }
  return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:10px;margin:14px"><div><span class="eyebrow">Contacts</span><h2 style="font-size:18px;margin-top:4px">Law enforcement liaison line</h2><p class="muted small" style="margin:4px 0 0;max-width:62ch">County sheriff’s office and the FBI field office’s WMD coordinator, on one line. Public health uses it when an outbreak may involve tampering or deliberate contamination.</p></div>${body}</section>`;
}
function viewPhone() {
  const le = viewLE();
  if (!S.defApplied) return win('Phone', '', `<div class="wbody"><div class="locked">Your supervisor wants the case definition locked before any interviews. Open <button class="btn sm" data-act="open" data-id="forms">Case definition</button></div></div>${le}`);
  const p = D.callee, nm = p.first;
  const symw = { fever: 'a fever', cramps: 'cramps', vomiting: 'vomiting', nausea: 'nausea', headache: 'a headache', bloody: 'some blood' };
  const syms = Object.keys(symw).filter(s => p.sym[s]).map(s => symw[s]);
  const ate = [];
  if (p.bar) ate.push(`I went through the salad bar${p.lettuce ? ', mostly greens' : ''}`);
  if (p.burger) ate.push('we split a burger');
  if (p.water) ate.push('water with ice');
  if (p.coffee) ate.push('coffee after');
  if (p.dessert) ate.push('a slice of pie');
  const b = [['me', `Hi, this is the county health department. I’m calling about your illness after eating out last week. Is now an okay time?`],
    ['them', `Sure. I’m finally keeping food down. We ate at ${restName(p.rest)} on ${dl(p.mealDay, true)}, around ${((Math.floor(p.mealT % 24) + 11) % 12) + 1}. By the next ${Math.floor(p.onsetT % 24) < 12 ? 'morning' : 'evening'} I had diarrhea${syms.length ? ', ' + list3(syms) : ''}.`]];
  let asks = '';
  if (S.call.step >= 2) {
    if (S.call.open) { b.push(['me', 'Walk me through that meal and the three days before it: where you ate, what you had, what you drank.']); b.push(['them', `Let me think. At ${restName(p.rest)}, ${ate.length ? ate.join('; ') : 'just a sandwich'}. Before that we ate at home. Nothing else out.`]); }
    else { b.push(['me', 'Did you eat from the salad bar? That’s usually where these things come from.']); b.push(['them', 'Oh. Yes, I did. I think everybody does.']); }
  }
  if (S.call.step >= 3) {
    if (S.call.others) { b.push(['me', 'Do you know anyone else who got sick after eating in town?']); b.push(['them', 'My cousin drives a truck through here. He and two people from his company ate at the truck stop and the diner on the highway that same week, and all three got sick back home. Their county health department called them.']); }
    else { b.push(['me', 'Thank you, that’s everything I need.']); b.push(['them', 'Okay. I hope you figure it out.']); }
  }
  if (S.call.step === 0) asks = `<button class="ask" data-act="callstart">Call case #${p.id}, ${esc(p.first)} ${esc(p.last)}</button>`;
  else if (S.call.step === 1) asks = `<span class="eyebrow">Ask next</span><button class="ask" data-act="callq" data-v="open">“Walk me through that meal and the three days before it.”</button><button class="ask" data-act="callq" data-v="lead">“Did you eat from the salad bar? That’s usually where these things come from.”</button>`;
  else if (S.call.step === 2) asks = `<span class="eyebrow">Ask next</span><button class="ask" data-act="callg" data-v="yes">“Do you know anyone else who got sick after eating in town?”</button><button class="ask" data-act="callg" data-v="no">“Thank you, that’s everything I need.”</button>`;
  else asks = `<p class="small muted" style="margin:0">These calls and the team’s follow-up calls took until ${fmtClock(now())}.</p><div class="note ${S.call.open ? 'good' : 'warn'}">${S.call.open ? 'Open questions let people remember on their own, and they cover the days before the meal too.' : 'A leading question tells people what answer you want, and the field team copied your wording for the other interviews.'}</div><div class="note ${S.call.others ? 'good' : 'warn'}">${S.call.others ? 'Three travelers, reported by their home county, are on your line list now.' : 'You didn’t ask who else got sick.'}</div><button class="btn primary" data-act="open" data-id="ll">Open the line list</button>`;
  return win('Phone', S.call.step >= 1 && S.call.step < 3 ? 'On call' : '', `<h1 class="sr-only">Phone</h1><div class="callhead"><span class="av" style="background:rgba(0,0,0,.28)">#${p.id}</span><div><div style="font-weight:700">${esc(p.first)} ${esc(p.last)} · ${p.age}</div><div class="small">Case interview · ate at ${esc(restName(p.rest))}</div></div></div><div class="call"><div class="bubbles">${S.call.step ? b.map(([w, t]) => `<div class="b ${w}">${esc(t)}</div>`).join('') : '<p class="muted">Not connected.</p>'}</div><div class="asks">${asks}</div></div>${le}`);
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function llRows() {
  const f = S.ll.filters;
  let rows = reportsVisible().concat(controlsReady() ? controls() : []);
  rows = rows.filter(p => {
    if (f.kind === 'report' && p.kind !== 'report') return false; if (f.kind === 'control' && p.kind !== 'control') return false;
    if (f.case === 'Y' && !p.isCase) return false; if (f.case === 'N' && p.isCase) return false;
    if (f.rest && String(p.rest) !== f.rest) return false;
    for (const [k] of EXPOS) { if (f[k] === 'Y' && !p[k]) return false; if (f[k] === 'N' && p[k]) return false; }
    return true;
  });
  return rows;
}
function viewLL() {
  const f = S.ll.filters; const rows = llRows();
  if (S.ll.sort === 'onset') rows.sort((a, b) => (a.onsetT == null ? 1e9 : a.onsetT) - (b.onsetT == null ? 1e9 : b.onsetT)); else if (S.ll.sort === 'rest') rows.sort((a, b) => a.rest - b.rest || a.id - b.id); else rows.sort((a, b) => a.id - b.id);
  const sel = (k, label) => `<label>${label}<select data-filter="${k}"><option value="">Any</option><option value="Y" ${f[k] === 'Y' ? 'selected' : ''}>Y</option><option value="N" ${f[k] === 'N' ? 'selected' : ''}>N</option></select></label>`;
  const nCase = rows.filter(p => p.isCase).length;
  const cxv = p => p.cx === 1 ? 'Pos' : p.cx === 0 ? 'Neg' : '';
  const head = `<tr><th>ID</th><th>Name</th><th>Source</th><th>Age</th><th>Restaurant</th><th>Ate</th><th>Onset</th>${S.ll.gap ? '<th>Hours after meal</th>' : ''}${CRIT.filter(c => c !== 'cx').map(s => `<th title="${CRIT_LABEL[s]}">${CRIT_SHORT[s]}</th>`).join('')}<th title="Stool culture: Salmonella Typhimurium">Cx</th><th>Other organism</th><th>Case</th>${EXPOS.map(([k]) => `<th>${EXSHORT[k]}</th>`).join('')}</tr>`;
  const body = rows.map(p => `<tr class="${p.traveler || p.dup ? 'new' : ''}"><td>${p.id}</td><td>${esc(p.last)}, ${esc(p.first)}</td><td>${esc(p.source)}</td><td>${p.age}</td><td>${esc((REST.find(r => r.id === p.rest) || {}).short || '')}</td><td>${tl(p.mealT)}</td><td>${p.onsetT != null ? tl(p.onsetT) : ''}</td>${S.ll.gap ? `<td>${p.onsetT != null ? Math.round(p.onsetT - p.mealT) : ''}</td>` : ''}${CRIT.filter(c => c !== 'cx').map(s => `<td class="${p.sym[s] ? 'y' : ''}">${p.sym[s] ? 'Y' : ''}</td>`).join('')}<td class="${p.cx === 1 ? 'y' : ''}">${cxv(p)}</td><td>${esc(p.other || '')}</td><td class="${p.isCase ? 'case' : ''}">${p.kind === 'control' ? 'Ctl' : S.defApplied ? (p.isCase ? 'Y' : 'N') : '—'}</td>${EXPOS.map(([k]) => `<td>${p[k] ? 'Y' : 'N'}</td>`).join('')}</tr>`).join('');
  const total = reportsVisible().length + (controlsReady() ? controls().length : 0);
  return win('Line list · harlowbend_linelist', `${total} people`, `<h1 class="sr-only">Line list</h1><div class="toolbar"><label>Type<select data-filter="kind"><option value="">All</option><option value="report" ${f.kind === 'report' ? 'selected' : ''}>Reports</option><option value="control" ${f.kind === 'control' ? 'selected' : ''}>Controls</option></select></label><label>Case<select data-filter="case"><option value="">Any</option><option value="Y" ${f.case === 'Y' ? 'selected' : ''}>Y</option><option value="N" ${f.case === 'N' ? 'selected' : ''}>N</option></select></label><label>Restaurant<select data-filter="rest"><option value="">Any</option>${REST.map(r => `<option value="${r.id}" ${f.rest === String(r.id) ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>${EXPOS.map(([k, n]) => sel(k, n)).join('')}<label>Sort<select data-sort="1"><option value="id">ID</option><option value="onset" ${S.ll.sort === 'onset' ? 'selected' : ''}>Onset</option><option value="rest" ${S.ll.sort === 'rest' ? 'selected' : ''}>Restaurant</option></select></label><label style="flex-direction:row;align-items:center;gap:6px;min-height:34px"><input type="checkbox" data-gap="1" ${S.ll.gap ? 'checked' : ''}>Hours after meal</label><span class="count">Showing ${rows.length} · Case = Y: <b>${S.defApplied ? nCase : '—'}</b></span></div>
  ${S.defApplied ? '' : '<div class="note warn" style="margin:12px">The Case column fills in once you lock a case definition.</div>'}
  ${controlsReady() ? '' : '<div class="note" style="margin:12px">Controls appear here once the field team finishes calling them.</div>'}
  <div class="tablewrap" tabindex="0" role="region" aria-label="Line list rows"><table class="ll"><thead>${head}</thead><tbody>${body}</tbody></table></div>
  <div class="small muted" style="padding:8px 14px">D diarrhea · F fever · Cr stomach cramps · V vomiting · N nausea · H headache · B bloody diarrhea · Cx stool culture for Salmonella Typhimurium (blank = not done). Ate = the restaurant meal. Exposures are from the questionnaire about that meal. Highlighted rows were added after the first list.</div>`);
}

function viewGraph() {
  if (!S.defApplied || S.call.step < 3) return win('Epi curve', '', `<div class="wbody"><div class="locked">You need a locked case definition and your first interview done before the curve means anything.</div></div>`);
  const c = S.curve; const bin = c.bin || 0;
  const widths = [1, 2, 3, 7];
  const picker = `<div class="row" role="group" aria-label="Bin width">${widths.map(w => `<button class="btn sm ${bin === w ? 'primary' : ''}" data-act="binw" data-w="${w}" aria-pressed="${bin === w}" ${c.readDone ? 'disabled' : ''}>${w} ${w === 1 ? 'day' : 'days'}</button>`).join('')}</div>`;
  let chart = '<div class="locked">Pick a bin width to plot your cases.</div>';
  if (bin) {
    const cv = curveFor(bin); const max = Math.max(...cv.bins, 1); const H = 260;
    const ticks = []; for (let v = 0; v <= max; v += Math.max(1, Math.ceil(max / 5))) ticks.push(v);
    const lab = i => dl(CURVE_START + i * bin);
    const desc = cv.bins.map((n, i) => `${lab(i)}${bin > 1 ? ' to ' + dl(CURVE_START + (i + 1) * bin - 1) : ''}: ${n}`).join('; ');
    chart = `<div style="padding-top:12px"><div style="display:flex;gap:8px;width:100%">
      <div style="position:relative;flex:none;width:28px;height:${H}px" aria-hidden="true">${ticks.map(v => `<span class="mono small" style="position:absolute;right:0;bottom:${v / max * H - 8}px">${v}</span>`).join('')}</div>
      <div style="flex:1;min-width:0"><div role="img" aria-label="Epidemic curve of ${cv.n} cases by date of first symptoms, in ${bin}-day bins: ${desc}." style="height:${H}px;display:flex;align-items:flex-end;gap:2px;border-left:2px solid var(--fg);border-bottom:2px solid var(--fg)">${cv.bins.map(n => `<div title="${n}" style="flex:1 1 0;min-width:1px;height:${n / max * 100}%;background:var(--accent)"></div>`).join('')}</div>
      <div style="display:flex;gap:2px" aria-hidden="true">${cv.bins.map((n, i) => `<span class="mono small" style="flex:1 1 0;min-width:1px;white-space:nowrap;overflow:visible">${(i * bin) % 7 === 0 ? lab(i) : ''}</span>`).join('')}</div>
      <div class="small muted">Date of first symptoms · ${cv.n} cases · today is Sep 29</div></div></div></div>`;
  }
  let read = '';
  if (bin) {
    const SH = [['point', 'Point source: one exposure, one sharp peak'], ['continuous', 'Continuing common source'], ['propagated', 'Propagated, person to person'], ['two', 'Two separate common-source exposures, days apart']];
    const ME = [['again', 'People were exposed at least twice, at many restaurants at once, so close the salad bars now and find out why it happened twice'], ['over', 'It was one bad batch and it’s over'], ['spread', 'Sick people passed it to others, so trace their close contacts'], ['ongoing', 'One source has been contaminated nonstop since early September']];
    const placeTbl = c.readDone ? placeHTML() : '';
    read = c.readDone ? `<div class="note good">Clipped to the case file: ${esc((SH.find(x => x[0] === c.shape) || ['', c.shape])[1])}; ${esc((ME.find(x => x[0] === c.meaning) || ['', ''])[1].toLowerCase())}. Plotted in ${bin}-day bins.</div>${c.msg ? `<div class="note ${S.pts.curve + S.pts.shape + S.pts.meaning >= 18 ? 'good' : 'warn'}">${c.msg}</div>` : ''}${placeTbl}` :
      `<fieldset><legend>Read your curve: what pattern is this?</legend><div style="display:grid;gap:8px">${SH.map(([v, t]) => `<label class="opt"><input type="radio" name="shape" value="${v}" data-bind="curve.shape" ${c.shape === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>What does that mean for the town?</legend><div style="display:grid;gap:8px">${shuffled(ME, 'me').map(([v, t]) => `<label class="opt"><input type="radio" name="meaning" value="${v}" data-bind="curve.meaning" ${c.meaning === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      ${hint('<p class="small muted" style="margin:0">Salmonella symptoms usually begin 6 to 72 hours after eating, most often 12 to 36. Compare that with how long each burst lasted and how long the quiet stretch between them was.</p>')}
      <div class="row" style="margin-top:4px"><button class="btn primary" data-act="readcurve">Clip it to the case file</button></div>`;
  }
  return win('Epi curve · from your line list', bin ? `${bin}-day bins` : '', `<div class="wbody">
    <div><span class="eyebrow">Describe</span><h1 style="font-size:24px;margin-top:4px">When did people get sick?</h1><p class="muted" style="margin:6px 0 0;max-width:66ch">People ate out on different days, so the chart plots every case on your line list by the date symptoms began. Pick a bin width that shows the shape honestly, then read it.${hint(' Too narrow and it looks ragged; too wide and the pattern disappears.')}</p></div>
    ${picker}${chart}${read}</div>`);
}
function placeHTML() {
  const w = waves(); const cs = cases();
  const rows = REST.map(r => { const mine = cs.filter(p => p.rest === r.id); const a = w ? mine.filter(p => p.onsetDay <= w.w1[1]).length : 0; return `<tr><th scope="row" style="text-align:left">${esc(r.name)}</th><td class="mono">${w ? a : '—'}</td><td class="mono">${w ? mine.length - a : '—'}</td><td class="mono">${mine.length}</td></tr>`; }).join('');
  return `<div><div class="eyebrow" style="margin:6px 0">Place: your cases by restaurant</div><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Cases by restaurant"><table class="lab"><thead><tr><th scope="col">Restaurant</th><th scope="col">First burst</th><th scope="col">Second burst</th><th scope="col">Total</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

/* ---------- lab portal: patient isolates plus the environmental health field checks ---------- */
const SITES = [['suppliers', 'Trace salad bar items back to suppliers and delivery records'], ['workers', 'Interview and test food workers; compare sick-leave dates with when customers got sick'], ['foods', 'Collect any salad bar food still on hand for culture'], ['temps', 'Check salad bar and cooler temperatures'], ['water', 'Check chlorine in the tap water at each restaurant'], ['dishes', 'Swab dishwashers and utensils'], ['menus', 'Collect menus and recipes from all ten restaurants']];
const SITE_RESULT = {
  suppliers: 'Lettuce came from four different distributors. Dressings were made in house at five restaurants and came from two bottled brands at the other five. No item, supplier or delivery route reached all ten restaurants.',
  workers: 'Eleven food workers at seven restaurants were sick. Every one got sick on the same day as their first sick customers or later, and most had eaten from their own salad bar. None worked at more than one of the ten restaurants.',
  foods: 'Salmonella Typhimurium grew from blue cheese dressing at Ridgeline Grill, potato salad at Main Street Diner and cottage cheese at Riverside Pizza: a different item at each place. Nothing grew from the other samples. Three restaurants had nothing left to sample.',
  temps: 'Two salad bars ran a few degrees warm. The rest were in range. Warm bars let bacteria grow but don’t put Salmonella there.',
  water: 'Chlorine was normal at all ten restaurants, and the town’s water records are normal.',
  dishes: 'Nothing grew.',
  menus: 'Salad bars carried 18 to 40 items each. Lettuce is the only item on every bar, and it came from four different distributors.'
};
function envPosted() { return S.env.sent && now() >= S.env.sentAt + ENV_LAG; }
function envPlanScore() { const s = S.env.sites; return (s.suppliers ? 4 : 0) + (s.workers ? 3 : 0) + (s.foods ? 2 : 0) + (s.temps ? 1 : 0); }
function serPosted() { return now() >= SER_T; }
function viewLab() {
  const isol = reportsVisible().filter(p => p.cx === 1 && !p.dup);
  const posted = serPosted(), wposted = wgsPosted();
  const wcol = S.dec.lab === 'serotype' ? (wposted ? 'Cluster HB-1' : 'Not requested') : wposted ? 'Cluster HB-1' : 'In progress';
  const rows = isol.map((p, i) => `<tr><td class="mono">HBM-03-${String(i + 1).padStart(3, '0')}</td><td class="mono">#${p.id}</td><td>${esc(restName(p.rest))}</td><td>${posted ? 'Salmonella Typhimurium' : 'In progress'}</td><td>${posted ? esc(wcol) : '—'}</td><td><span class="pill ${posted ? 'good' : ''}" style="margin:0">${posted ? (wposted ? 'Final' : 'Serotype final') : 'Pending'}</span></td></tr>`).join('');
  const missed = posted && S.defApplied ? isol.filter(p => !p.isCase) : [];
  const canRevise = S.curve.readDone && !S.tab.read && !S.defRevised;
  const missNote = missed.length ? `<div class="note warn">${missed.map(p => '#' + p.id).join(', ')} grew <i>Salmonella</i> Typhimurium but ${missed.length === 1 ? 'doesn’t' : 'don’t'} meet your case definition.${canRevise ? ' You can reopen the definition once. It costs an hour, and you’ll redo the curve and the tables.' : ''}</div>${canRevise ? '<div class="row"><button class="btn" data-act="revisedef">Reopen my case definition</button></div>' : ''}` : '';
  const nRest = new Set(isol.map(p => p.rest)).size;
  let wgsNote = '';
  if (wposted && S.dec.lab !== 'serotype') wgsNote = S.wgsSeen ? `<div class="note good">Added to your case file: isolates from patients at ${nRest} restaurants${S.env.sites.foods && envPosted() ? ', and from the three salad bar foods,' : ''} fall within 0 to 2 allele differences of each other. That’s one strain. PulseNet shows no matching cases anywhere else in the country.</div>` : `<div class="note"><b>Sequencing.</b> Every isolate falls within 0 to 2 allele differences of the others: one strain, cluster HB-1, at all ${nRest} restaurants. PulseNet shows no matching cases anywhere else in the country.</div><div class="row"><button class="btn primary" data-act="wgsseen">Add sequencing results to the case file</button></div>`;
  const clinical = `<h1 style="font-size:22px">Patient isolates</h1><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Patient isolate results"><table class="lab"><thead><tr><th>Isolate</th><th>Line list ID</th><th>Restaurant</th><th>Serotype</th><th>Sequencing</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${missNote}
    ${posted ? (S.labSeen ? '<div class="note good">Added to your case file: every stool isolate is <i>Salmonella</i> Typhimurium.</div>' : '<div class="row"><button class="btn primary" data-act="labseen">Add serotype results to the case file</button></div>') : '<div class="note">Serotype results post here. Keep working the case.</div>'}
    ${wgsNote}`;
  let env;
  if (!S.env.sent) {
    env = `<fieldset><legend>Field checks: what should environmental health check at the ten restaurants?</legend><p class="small muted" style="margin:0 0 8px;max-width:66ch">Inspectors can visit all ten today. Results come back about a day after you send the plan.${hint(' Think about what could link ten separate restaurants.')}</p><div class="checks" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${SITES.map(([k, t]) => `<label><input type="checkbox" data-site="${k}" ${S.env.sites[k] ? 'checked' : ''}>${t}</label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="sendenv">Send the field checks</button><span class="small muted">Writing up the plan takes about 30 minutes of your day.</span></div></fieldset>`;
  } else if (!envPosted()) {
    const due = S.env.sentAt + ENV_LAG;
    env = `<div class="note">Field checks sent ${fmtClock(S.env.sentAt)}. Results are expected about ${fmtClock(S.env.sentAt + ENV_LAG)}.</div> ${S.brief.sent ? '' : `<div class="row" style="margin-top:8px"><button class="btn" data-act="envwait">Wait for the results</button><span class="small muted">Moves your clock to ${fmtClock(due)}${due > DUE ? ', after the briefing deadline' : ''}.</span></div>`}`;
  } else {
    const er = SITES.filter(([k]) => S.env.sites[k]).map(([k, t]) => `<tr><td>${t.split(';')[0]}</td><td>${SITE_RESULT[k]}</td></tr>`).join('');
    const s = S.env.sites; const cs = cases();
    const tblCols = [s.suppliers ? 'Lettuce from' : '', s.suppliers ? 'Dressing' : '', s.workers ? 'Sick workers' : '', s.foods ? 'Food culture' : ''].filter(Boolean);
    const rtbl = tblCols.length ? `<div style="overflow-x:auto" tabindex="0" role="region" aria-label="Field checks by restaurant"><table class="lab"><thead><tr><th>Restaurant</th><th>Your cases</th>${tblCols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${REST.map(r => `<tr><th scope="row" style="text-align:left">${esc(r.name)}</th><td class="mono">${cs.filter(p => p.rest === r.id).length}</td>${s.suppliers ? `<td>${esc(r.lettuce)}</td><td>${esc(r.dressing)}</td>` : ''}${s.workers ? `<td>${r.workers ? r.workers + ', ' + esc(r.workerTiming) : 'None'}</td>` : ''}${s.foods ? `<td>${r.food[1] === 'pos' ? esc(r.food[0]) + ': <b>Salmonella Typhimurium</b>' : r.food[1] === 'neg' ? esc(r.food[0]) + ': no growth' : esc(r.food[0])}</td>` : ''}</tr>`).join('')}</tbody></table></div>` : '';
    const ER = [['nofit', 'No shared supplier, item or sick worker explains illness at ten restaurants, and the contaminated foods differ from place to place. Whatever happened, happened at the salad bars themselves, at many restaurants at once.'], ['workers', 'Sick food workers at seven restaurants explain it: poor hand-washing spread it onto the salad bars.'], ['supplier', 'There must be a shared supplier we haven’t found. Keep tracing before drawing any conclusion.'], ['nothing', 'Field checks can’t tell us anything until the lab finishes.']];
    let rd;
    if (S.env.done) rd = `<div class="note ${S.pts.envRead >= 8 ? 'good' : 'warn'}">${S.env.msg}</div>`;
    else if (!s.suppliers && !s.workers) rd = `<div class="note warn">You didn’t trace suppliers or check food workers, so nothing here can say what links the restaurants, and a new round won’t be back before the briefing.</div><div class="row"><button class="btn primary" data-act="envread" data-v="none">Add results to the case file</button></div>`;
    else rd = `<fieldset><legend>What do the field checks tell you?</legend><div style="display:grid;gap:8px">${shuffled(ER, 'er').map(([v, t]) => `<label class="opt"><input type="radio" name="envread" value="${v}" data-bind="env.read" ${S.env.read === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="envread">Add results to the case file</button></div></fieldset>`;
    env = `<h2 style="font-size:20px">Environmental health · field checks</h2><div style="overflow-x:auto" tabindex="0" role="region" aria-label="Field check results"><table class="lab"><thead><tr><th>Check</th><th>Result</th></tr></thead><tbody>${er}</tbody></table></div>${rtbl}${rd}`;
  }
  return win('Lab portal', 'State Public Health Laboratory', `<div class="labband"><span>STATE PUBLIC HEALTH LABORATORY</span><span style="margin-left:auto;font-weight:500">Outbreak ref ${CASE.code}</span></div><div class="wbody">${clinical}${env}</div>`);
}

/* ---------- case-control analysis ---------- */
const HAND = 'lettuce';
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
    return `<div class="arcard"><b>${n}</b><div class="arl"><span class="muted">Cases exposed</span><span class="mono">${tr.t.a} of ${tr.t.a + tr.t.c} · ${tr.pc.toFixed(1)}%</span></div><div class="arl"><span class="muted">Controls exposed</span><span class="mono">${tr.t.b} of ${tr.t.b + tr.t.d} · ${tr.pk.toFixed(1)}%</span></div><div class="arl"><span class="muted">Odds ratio</span><span class="mono"><b>${hide ? '?' : f2(tr.or)}</b>${ci ? ` <span class="muted">(${hide ? '?' : f2(tr.lo) + ' to ' + f2(tr.hi)})</span>` : ''}</span></div></div>`;
  }).join('');
  const table = `<div class="arcards">${cards}</div><div class="artable" style="overflow-x:auto" tabindex="0" role="region" aria-label="Case-control table"><table class="lab"><thead><tr><th scope="col"><span class="sr-only">Exposure</span></th><th colspan="2" scope="colgroup">Cases (${nCa})</th><th colspan="2" scope="colgroup">Controls (${nCo})</th><th scope="col"><span class="sr-only">Odds ratio</span></th>${ci ? '<th scope="col"><span class="sr-only">Confidence interval</span></th>' : ''}</tr><tr><th>Exposure</th><th>Exposed</th><th>%</th><th>Exposed</th><th>%</th><th>OR</th>${ci ? '<th>95% CI</th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const t0 = truthExp(HAND).t;
  const inp = (f, label) => `<label>${label}<input type="text" inputmode="decimal" data-bind="tab.${f}" value="${esc(T[f] || '')}" ${T.done ? 'readonly' : ''}></label>`;
  const hand = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Check one by hand</span><h2 style="font-size:20px;margin-top:4px">Lettuce</h2><p class="muted small" style="margin:4px 0 0;max-width:66ch">The software fills in everything else. Work this row yourself: ${t0.a} of ${t0.a + t0.c} cases ate lettuce in some dish (a = ${t0.a}, c = ${t0.c}); ${t0.b} of ${t0.b + t0.d} controls did (b = ${t0.b}, d = ${t0.d}).</p>
    ${isU() ? '<div class="note"><b>Formula card.</b> Percent exposed = exposed ÷ everyone in that column × 100. Odds ratio = (a × d) ÷ (b × c). In a case-control study you picked how many controls to have, so attack rates don’t mean anything here.</div>' : ''}
    ${ci && !isE() ? '<div class="note"><b>Confidence interval.</b> Woolf method: exp(ln OR ± 1.96 × SE), SE = √(1/a + 1/b + 1/c + 1/d). The calculator has ln, exp and √.</div>' : ''}</div>
    ${!T.done && (!isFinite(truthExp(HAND).or) || (!isU() && !isFinite(truthExp(HAND).lo + truthExp(HAND).hi))) ? `<p class="note" style="margin:0">With an empty cell in this row, a ratio or its interval can’t be calculated. Type NA where that happens.</p>` : ''}
    <div class="mrow">${isU() ? inp('pc', 'Cases exposed (%)') + inp('pk', 'Controls exposed (%)') : ''}${inp('or', 'Odds ratio')}${ci ? inp('lo', '95% CI, lower') + inp('hi', '95% CI, upper') : ''}</div>
    ${T.msg ? `<div class="note ${T.done ? 'good' : 'warn'}">${T.msg}</div>` : ''}
    ${T.done ? '' : '<div class="row"><button class="btn primary" data-act="checkhand">Check my lettuce row</button></div>'}</section>`;
  let reading = '';
  if (T.done) {
    const bar = truthExp('bar');
    const veh = `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Which exposure is the most likely source?<select data-bind="tab.vehicle" ${T.read ? 'disabled' : ''} style="max-width:260px"><option value="">Choose…</option>${EXPOS.map(([k, n]) => `<option value="${k}" ${T.vehicle === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    const ex = ci ? `<fieldset><legend>Which exposures have a 95% CI that excludes 1?</legend><div class="checks">${EXPOS.map(([k, n]) => `<label><input type="checkbox" data-excl="${k}" ${T.excl[k] ? 'checked' : ''} ${T.read ? 'disabled' : ''}>${n}</label>`).join('')}</div></fieldset>` : '';
    const MO = [['odds', `Cases had about ${f2(bar.or)} times the odds of eating from the salad bar that controls had. Illness was rare among diners, so that’s close to the risk ratio.`], ['chance', `Salad bar users had about a ${Math.min(99, Math.round(bar.or))}% chance of getting sick.`], ['count', `About ${f2(bar.or)} times as many cases as controls ate from the salad bar.`], ['norisk', 'Without attack rates, the table can’t say anything about risk.']];
    const mean = `<fieldset><legend>What does the salad bar’s odds ratio of ${f2(bar.or)} mean?</legend><div style="display:grid;gap:8px">${shuffled(MO, 'mo').map(([v, t]) => `<label class="opt"><input type="radio" name="mean" value="${v}" data-bind="tab.mean" ${T.mean === v ? 'checked' : ''} ${T.read ? 'disabled' : ''}><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`;
    reading = `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:12px"><div><span class="eyebrow">Read the table</span><h2 style="font-size:20px;margin-top:4px">What does it say?</h2></div>${veh}${ex}${mean}
      ${T.rmsg ? `<div class="note ${S.pts.vehicle + S.pts.excl + S.pts.mean >= 9 ? 'good' : 'warn'}">${T.rmsg}</div>` : ''}
      ${T.read ? '' : '<div class="row"><button class="btn primary" data-act="readtab">Save my reading</button></div>'}</section>`;
  }
  return win('Case-control table · built from your line list', T.read ? 'read' : '', `<div class="wbody">
    <div><span class="eyebrow">Case-control analysis</span><h1 style="font-size:24px;margin-top:4px">What did the cases eat that the controls didn’t?</h1><p class="muted" style="margin:6px 0 0;max-width:68ch">The stats software counted every exposure for your ${nCa} cases and ${nCo} controls, from the questionnaire about the restaurant meal. If you change who’s a case, these numbers change with it.</p></div>
    ${table}${hand}${reading}${T.read ? viewStrat() : ''}</div>`);
}
function stratTable(g, title, rowLabel) {
  return `<div><div class="eyebrow" style="margin-bottom:6px">${title}</div><table class="lab" style="width:auto"><thead><tr><th scope="col"><span class="sr-only">${rowLabel}</span></th><th scope="col">Cases</th><th scope="col">Controls</th></tr></thead><tbody><tr><th>${rowLabel}</th><td class="mono">${g.a}</td><td class="mono">${g.b}</td></tr><tr><th>Not exposed</th><td class="mono">${g.c}</td><td class="mono">${g.d}</td></tr></tbody></table></div>`;
}
function viewStrat() {
  const s = S.strat;
  let head = `<div><span class="eyebrow">Confounding</span><h2 style="font-size:20px;margin-top:4px">Is lettuce a risk on its own?</h2>${hint('<p class="muted small" style="margin:4px 0 0;max-width:66ch">Lettuce is on every salad bar, and it’s also on burgers and sandwiches from the same suppliers. Split lettuce by salad bar use and look inside each group.</p>')}</div>`;
  if (isE() && !s.byOk) {
    head += `<div class="row" style="align-items:flex-end"><label style="display:flex;flex-direction:column;gap:6px;font-weight:600">Stratify lettuce by<select data-bind="strat.by"><option value="">Choose…</option>${EXPOS.filter(([k]) => k !== 'lettuce').map(([k, n]) => `<option value="${k}" ${s.by === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button class="btn primary" data-act="stratby">Run it</button></div>${s.bymsg ? `<div class="note warn">${s.bymsg}</div>` : ''}`;
    return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}</section>`;
  }
  const tx = truthStrat('bar'); const ro = s.tablesOk ? 'readonly' : '';
  const opts = shuffled([['notind', 'Lettuce isn’t a risk on its own. Its crude link came from salad bar users; lettuce on burgers and sandwiches didn’t make people sick.'], ['partial', 'Some of lettuce’s link is confounding, but an association remains after adjusting. Keep it on the list and check it.'], ['both', 'Lettuce is a second source, as important as the salad bar.'], ['barconf', 'The salad bar’s effect is confounded by lettuce.']], 'interp');
  return `<section class="food" style="padding:16px;display:flex;flex-direction:column;gap:14px">${head}
    <div class="row" style="align-items:flex-start;gap:24px">${stratTable(tx.strata[1], 'Ate from the salad bar', 'Ate lettuce')}${stratTable(tx.strata[0], 'Didn’t eat from the salad bar', 'Ate lettuce')}</div>
    ${[tx.strata[1], tx.strata[0]].some(g => !isFinite(IC.oddsRatio(g).or)) && !s.tablesOk ? `<p class="note" style="margin:0">${IC.Link.NA_NOTE}</p>` : ''}
    <div class="mrow" style="max-width:520px;grid-template-columns:repeat(${isU() ? 2 : 3},minmax(110px,1fr))"><label>Lettuce OR, salad bar users<input type="text" inputmode="decimal" data-bind="strat.or1" value="${esc(s.or1)}" ${ro}></label><label>Lettuce OR, non-users<input type="text" inputmode="decimal" data-bind="strat.or0" value="${esc(s.or0)}" ${ro}></label>${isU() ? '' : `<label>Mantel-Haenszel adjusted OR<input type="text" inputmode="decimal" data-bind="strat.mh" value="${esc(s.mh || '')}" ${ro}></label>`}</div>
    ${s.tablesOk ? `<fieldset><legend>What does that tell you?</legend><div style="display:grid;gap:8px">${opts.map(([v, t]) => `<label class="opt"><input type="radio" name="interp" value="${v}" data-bind="strat.interp" ${s.interp === v ? 'checked' : ''} ${s.done ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>` : ''}
    ${s.msg ? `<div class="note ${s.done ? (S.pts.interp >= 10 ? 'good' : 'warn') : s.tablesOk ? 'good' : 'warn'}">${s.msg}</div>` : ''}
    ${s.done ? '' : `<div class="row"><button class="btn primary" data-act="${s.tablesOk ? 'interp' : 'checkstrat'}">${s.tablesOk ? 'Save my conclusion' : 'Check my ratios'}</button></div>`}</section>`;
}

/* ---------- briefing ---------- */
const BUDGET_CAP = 6000;
const BUDGET = [
  ['wgs', 'State lab whole-genome sequencing of isolates from all ten restaurants and the food samples', 1800, 'need', 'sequencing'],
  ['trace', 'Environmental health overtime to trace salad bar items and supplier records', 1200, 'need', 'the supplier traceback'],
  ['inspect', 'Cleaning checks and sign-off before each salad bar reopens (10 restaurants)', 1000, 'need', 'the reopening inspections'],
  ['notice', 'Public notice and a phone line for worried residents', 800, 'good'],
  ['liaison', 'Staff time for a joint data review with law enforcement', 700, 'good'],
  ['security', 'Private security guards at every restaurant for a month', 4000, 'bad'],
  ['closure', 'Compensate all ten restaurants for closing for a week', 6000, 'bad'],
  ['stool', 'Stool cultures for every resident who ate out in September', 3500, 'bad']
];
function budgetTotal() { return BUDGET.reduce((a, [k, , c]) => a + (S.brief.budget[k] ? c : 0), 0); }
function budgetScore() {
  const b = S.brief.budget; let p = 0;
  BUDGET.forEach(([k, , , kind]) => { if (!b[k]) return; p += kind === 'need' ? 4 : kind === 'good' ? 2 : kind === 'ok' ? 1 : -5; });
  if (budgetTotal() <= BUDGET_CAP) p += 4; else p -= 4;
  return Math.max(0, Math.min(20, p));
}
function viewBudget(b) {
  const tot = budgetTotal(); const over = tot > BUDGET_CAP;
  return `<fieldset><legend>Budget request: the health officer has ${money(BUDGET_CAP)} in the emergency line this month</legend>
    <p class="small muted" style="margin:0 0 8px;max-width:66ch">Pick what you’d fund. Costs are made-up planning figures for this exercise.${hint(' Fund what pins down the source and gets the salad bars safely back. In a small town, spending that signals danger the evidence doesn’t show costs twice: once in dollars and once on Main Street.')}</p>
    <div style="display:grid;gap:6px">${BUDGET.map(([k, t, c]) => `<label class="opt" style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center"><input type="checkbox" data-bud="${k}" ${b.budget[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}><span>${t}</span><span class="mono">${money(c)}</span></label>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><span class="mono" id="budtotal" style="font-weight:600;${over ? 'color:var(--bad,#B42318)' : ''}">Requested ${money(tot)} of ${money(BUDGET_CAP)}${over ? ' · over the line' : ''}</span></div></fieldset>`;
}
const RECS = [['bars', 'Keep the salad bars at all ten restaurants closed and throw out what was on them; reopen after cleaning and inspection'], ['clinicians', 'Ask clinicians to culture stool from anyone with diarrhea and fever, and send isolates to the state lab'], ['workers', 'Keep sick food workers off work until they’re cleared'], ['public', 'Tell the public what to watch for and when to see a doctor, and that restaurants stay open without salad bars'], ['watch', 'When self-serve food comes back, restaurants keep staff watching it and report anything odd'], ['closeall', 'Close every restaurant in town until further notice'], ['boil', 'Issue a boil-water notice for the town'], ['abx', 'Recommend antibiotics for everyone who ate out in September'], ['blame', 'Announce that sick food workers caused the outbreak']];
const GOOD_RECS = ['bars', 'clinicians', 'workers', 'public', 'watch'], BAD_RECS = ['closeall', 'boil', 'abx', 'blame'];
const INTERP_LINE = { notind: 'Lettuce is not a risk on its own; its crude link came from salad bar users, and lettuce from the same suppliers served on burgers and sandwiches did not make people sick.', partial: 'Some of lettuce’s link is confounding, but an association remains after adjusting. We are keeping it on the list.', both: 'Lettuce looks like a second source.', barconf: 'The salad bar’s effect is confounded by lettuce.' };
const VERDICT = [['handlers', 'Natural: sick food workers spread it'], ['supplier', 'Natural: a contaminated supply we haven’t found yet'], ['possible', 'Possibly deliberate: the pattern doesn’t fit a natural source, and law enforcement should review it'], ['certain', 'Deliberate: someone contaminated the salad bars on purpose']];
function viewBrief() {
  const ready = S.strat.done && S.labSeen && S.env.sent;
  if (!ready) return win('Briefing', '', `<div class="wbody"><div class="locked">Finish the case-control table, the lettuce check, the patients’ lab results and the field checks before you brief the health officer.</div></div>`);
  const cs = cases(); const nTrav = cs.filter(p => p.traveler).length;
  const veh = S.tab.vehicle; const vn = EXPOS.find(f => f[0] === veh)[1]; const f = truthExp(veh);
  const b = S.brief; const w = waves();
  const isolN = reportsVisible().filter(p => p.cx === 1 && !p.dup).length;
  const labLine = S.wgsSeen ? ` Sequencing puts isolates from every restaurant in one strain.` : wgsPosted() ? ' Sequencing results are posted but not yet reviewed.' : ' Sequencing results are pending.';
  const envLine = envPosted() && S.env.done ? (S.env.sites.suppliers || S.env.sites.workers ? ` Field checks found ${S.env.sites.suppliers ? 'no supplier or item shared by all ten restaurants' : ''}${S.env.sites.suppliers && S.env.sites.workers ? ', and ' : ''}${S.env.sites.workers ? 'sick food workers whose illness began with or after their customers’' : ''}.` : ' Field checks so far don’t speak to what links the restaurants.') : ' Field check results are pending.';
  const finding = `Cases had ${f2(f.or)} times the odds of ${vn.toLowerCase()} exposure that controls had${isU() ? '' : ` (95% CI ${ci2(f.lo, f.hi)})`}. ${INTERP_LINE[S.strat.interp]} Stool from ${isolN} patients grew <i>Salmonella</i> Typhimurium.${labLine}${envLine}`;
  const ta = (bind, label, rows) => `<label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">${label}<textarea data-bind="${bind}" rows="${rows || 3}" ${b.sent ? 'readonly' : ''}>${esc(S.brief[bind.split('.')[1]] || '')}</textarea></label>`;
  const on = cs.map(p => p.onsetDay);
  const waveTxt = w ? ` in two bursts, ${dl(w.w1[0])} to ${dl(w.w1[1])} and ${dl(w.w2[0])} to ${dl(w.w2[1])}` : '';
  return win('New message · Briefing', b.sent ? 'sent' : 'draft', `<div class="wbody">
    <h1 class="sr-only">Briefing to the health officer</h1><div class="small" style="display:grid;grid-template-columns:70px 1fr;gap:4px"><span class="muted">To</span><span>County health officer</span><span class="muted">Cc</span><span>Supervisor</span><span class="muted">Subject</span><b>Harlow Bend Salmonella outbreak: findings and recommendations</b></div>
    <div class="note"><span class="eyebrow">Built from your own work</span><br><b>Situation.</b> ${cs.length} reports meet our case definition${nTrav ? `, ${nTrav} of them travelers reported by their home county` : ''}. They ate at ${restCount()} different restaurants. Onsets run from ${dl(Math.min(...on))} to ${dl(Math.max(...on))}${waveTxt}. We compared them with ${controls().length} people who ate at the same restaurants in the same weeks and didn’t get sick.<br><b>Findings.</b> ${finding}</div>
    <fieldset><legend>Recommendations: pick what you’d tell restaurants and the public</legend><div class="checks" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">${RECS.map(([k, t]) => `<label><input type="checkbox" data-rec="${k}" ${b.recs[k] ? 'checked' : ''} ${b.sent ? 'disabled' : ''}>${t}</label>`).join('')}</div></fieldset>
    ${S.level === 'mha' ? viewBudget(b) : ''}
    <fieldset><legend>Your call (required): what kind of outbreak is this?</legend><div style="display:grid;gap:8px">${VERDICT.map(([k, t]) => `<label class="opt"><input type="radio" name="verdict" value="${k}" data-bind="brief.verdict" ${b.verdict === k ? 'checked' : ''} ${b.sent ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
    ${ta('brief.defense', 'Defend your call (required): what evidence supports it, and what would change your mind?', 4)}
    ${ta('brief.bottom', 'Your bottom line for restaurants and the public, in a sentence or two (required): what should they do this week?', 2)}
    ${isE() ? ta('brief.limits', 'Limitations (required): what could bias these results, and in which direction?', 4) : ''}
    ${ta('brief.text', 'Anything else for the health officer (optional)', 2)}
    ${b.sent ? `<div class="note ${b.sentAt > DUE ? 'warn' : 'good'}">Sent ${fmtClock(b.sentAt)}${b.sentAt > DUE ? ', after the noon deadline' : ''}. The health officer replied.</div><div class="row"><button class="btn primary" data-act="mail" data-id="m8">Read the reply</button></div>` : `<div class="row"><button class="btn primary" data-act="sendbrief">Send briefing</button><span class="small muted">It’s ${fmtClock(now())}. Due Thu 12:00 PM.</span></div>`}</div>`);
}
function limScore(t) {
  const x = (t || '').toLowerCase(); let n = 0; const hits = [];
  if (/control|selection|receipt|reservation|companion|overmatch/.test(x)) { n++; hits.push('controls'); }
  const hedge = /away from[^.]*toward|toward[^.]*away from|either direction|both directions|up or down/.test(x);
  if (!hedge && /(over|under)estimat|inflat|exaggerat|higher than|lower than|away from (the )?null|toward(s)? (the )?(null|1|one)|biased (up|down|upward|downward)|too high|too low|push(es|ed)? (the )?(odds ratio|or|estimate) (up|down|higher|lower)/.test(x)) { n++; hits.push('direction'); }
  if (/recall|memory|remember|leading|days later|weeks later/.test(x)) { n++; hits.push('recall'); }
  if (/misclassif|case definition|culture|untested|not tested|sensitiv|traveler|under.?(count|ascertain|report)|missed case|sample|small (number|sample)|chance|confound|non.?respon/.test(x)) { n++; hits.push('other'); }
  return { n, hits };
}
function defenseScore(t) {
  const x = (t || '').toLowerCase(); const hits = [];
  if (/\b(ten|10|many|several|multiple|different|unrelated|separate|independent)\b[^.]{0,30}restaurant/.test(x)) hits.push('restaurants');
  if (/supplier|distributor|deliver|shared (source|item|ingredient)|common (source|item|ingredient|supplier)|no single (item|ingredient|food)|different (items|foods)/.test(x)) hits.push('supplier');
  if (/strain|sequenc|wgs|genom|pulsenet|allele|cluster|same (type|bug|organism|salmonella)|typhimurium/.test(x)) hits.push('strain');
  if (/worker|handler|employee|staff|cook|server/.test(x)) hits.push('workers');
  if (/wave|burst|twice|two (peaks|clusters|times|separate)|gap|quiet/.test(x)) hits.push('waves');
  if (/lettuce|burger|sandwich|not one (item|ingredient)|whole (bar|salad bar)|the bars? (themselves|itself)/.test(x)) hits.push('bar');
  if (/can.?t rule out|cannot rule out|possibl|may (be|have)|might|not (yet )?(proof|proven|certain|sure)|law enforcement|fbi|sheriff|would change my mind|change my mind/.test(x)) hits.push('hedge');
  return { n: Math.min(5, hits.length), hits };
}
function groupsNow() {
  const p = S.pts; const clamp = v => Math.max(0, Math.min(20, Math.round(v)));
  const g = [
    ['Case definition', 'line list', clamp(p.def)],
    ['Descriptive epidemiology', 'epi curve', clamp(p.curve + p.shape + p.meaning)],
    ['Measures of association', 'case-control table', clamp(p.hand + p.vehicle + p.excl + p.mean)],
    ['Confounding', 'stratified tables', clamp(p.strat + p.interp)],
    ['Lab and environment', 'field checks and lab results', clamp(p.env + p.envRead)],
    ['Interviewing and communication', 'calls and briefing', clamp(p.open + p.others + p.recs + p.bottom + p.push + p.late)],
    ['Field judgment', 'calls and emails', judgeScore()],
    ['Recognizing a deliberate event', 'law enforcement call and your written call', clamp(p.call + p.callmsg + p.verdict + p.defense)]
  ];
  if (S.level === 'mha') g.push(['Resources', 'budget request', clamp(p.budget || 0)]);
  if (isE()) g.push(['Limitations', 'your own section', clamp(p.lim || 0)]);
  return g;
}
const RATING_TEXT = { early: 'too early, on thin evidence', fair: 'reasonable, a little early', good: 'well timed', never: 'never called' };
function viewDebrief() {
  const st = S.defStats || { sensitivity: 0, specificity: 0 };
  const groups = groupsNow();
  let total = Math.round(groups.reduce((a, g) => a + g[2], 0) / (groups.length * 20) * 100);
  const breach = seenTraps().some(t => t.critical && S.dec[t.id] === t.critical);
  if (breach) total = Math.min(total, 69);
  const notes = [];
  if (breach) notes.push('You agreed to send a restaurant owner the names of sick customers. A confidentiality breach caps this case at 69, whatever else went right.');
  // the deliberate-event skill first: it's the point of this case
  if (!S.le.called) notes.push(`You never called the law enforcement liaison line. One strain at ${restCount()} unrelated restaurants, no shared supplier, workers who got sick alongside their customers and two separate bursts don’t fit a natural outbreak. Public health doesn’t have to prove a crime to make that call; it has to notice that nothing natural explains the pattern.`);
  else if (S.le.rating === 'early') notes.push(`You called law enforcement at ${fmtClock(S.le.at)} with ${S.le.evidence.length ? 'only ' + list3(S.le.evidence.map(k => EV_LABEL[k])) : 'no analysis done yet'}. The agent heard an ordinary restaurant outbreak, a deputy’s questions started rumors, and your next call would have carried less weight. Calling early isn’t wrong in itself; calling before you can say what doesn’t fit is.${S.level === 'mha' ? ' In a town this size, a week of empty dining rooms costs the ten restaurants an estimated $150,000 in sales (a made-up figure for this exercise).' : ''}`);
  else if (S.le.rating === 'fair') notes.push(`You called law enforcement at ${fmtClock(S.le.at)} with ${list3(S.le.evidence.map(k => EV_LABEL[k]))}. Reasonable. With the field checks or the sequencing alongside the rest, you’d have had a pattern they couldn’t brush off.`);
  else notes.push(`You called law enforcement at ${fmtClock(S.le.at)} with ${list3(S.le.evidence.map(k => EV_LABEL[k]))}. Well timed: enough to show a pattern no natural source explains, early enough that the salad bars were still a live question.`);
  if (S.le.called && S.le.say === 'accuse') notes.push('On the call you said someone poisoned the salad bars. The epidemiology can show the pattern doesn’t fit a natural source; it can’t show intent or who. Say what you know and what doesn’t fit.');
  if (S.le.called && S.le.say === 'handoff') notes.push('On the call you asked law enforcement to take over. A criminal investigation runs alongside the public health response, never instead of it. People were still getting sick.');
  if (S.brief.verdict === 'handlers') notes.push('You called it a food-handler outbreak. The workers got sick on the same day as their customers or later, most had eaten from their own salad bar, and none worked at more than one restaurant. Workers can’t explain one strain at ten separate kitchens.');
  if (S.brief.verdict === 'supplier') notes.push('You called it a supply problem not yet found. A contaminated supply would make people sick from that item wherever it was served. Lettuce from the same distributors was safe on burgers and sandwiches, and no item reached all ten restaurants.');
  if (S.brief.verdict === 'certain') notes.push('You called it deliberate, full stop. The epidemiology says a natural source doesn’t explain the pattern. It doesn’t prove intent; that’s for law enforcement to establish. “Possibly deliberate, refer it” is as far as the data go.');
  const df = defenseScore(S.brief.defense);
  if (df.n < 4) { const miss = []; if (!df.hits.includes('strain')) miss.push('one strain across restaurants'); if (!df.hits.includes('supplier')) miss.push('no shared supplier'); if (!df.hits.includes('workers')) miss.push('when the workers got sick'); if (!df.hits.includes('waves')) miss.push('two separate bursts'); if (!df.hits.includes('restaurants')) miss.push('how many unrelated restaurants'); notes.push(`Your written defense left out ${list3(miss.slice(0, 3))}. A defense names the evidence, and what would change your mind.`); }
  if (st.sensitivity < 1 || st.specificity < 1) notes.push(`Your case definition caught ${(st.sensitivity * 100).toFixed(0)}% of the outbreak cases and correctly left out ${(st.specificity * 100).toFixed(0)}% of the reports that weren’t. A real report would say why you drew the line where you did.`);
  if (!S.def.exclOther) notes.push('Your definition kept people whose stool grew norovirus or Campylobacter. When the lab names a different organism, that person belongs to a different story.');
  if (S.def.maxHours && S.def.maxHours < 72) notes.push(`A ${S.def.maxHours}-hour window cuts off much of Salmonella’s 6 to 72 hour incubation and dropped real cases.`);
  if (S.def.maxHours && S.def.maxHours > 144) notes.push(`A ${S.def.maxHours}-hour window reaches far past Salmonella’s incubation period, so it pulled in illness caught somewhere else.`);
  const missedLab = reportsVisible().filter(q => q.cx === 1 && !q.dup && !q.isCase);
  if (missedLab.length && !S.defRevised) notes.push(`${missedLab.length} culture-confirmed ${missedLab.length === 1 ? 'patient' : 'patients'} didn’t meet your definition, and you kept it as it was. Lab results are a reason to revisit a definition that’s too tight.`);
  if (S.call.open === false) { const fixed = IC.oddsRatio(IC.twoByTwo(pop().map(q => Object.assign({}, q, { bar: q.bar0 !== undefined ? q.bar0 : q.bar })), 'bar')).or; const biased = f2(truthExp('bar').or) !== f2(fixed); notes.push(biased ? `Your leading question went into the field team’s script. Two cases who never went near a salad bar “remembered” it, which moved its odds ratio to ${f2(truthExp('bar').or)}. Without that recall bias it was ${f2(fixed)}.` : 'Your leading question went into the field team’s script, and two cases who never went near a salad bar “remembered” it. Your case definition happened to leave both out, so the numbers didn’t move this time. The script was still biased.'); }
  if (!S.call.others) notes.push('You didn’t ask who else got sick. Three travelers who ate in town and got sick at home never made it into your data.');
  if (S.dupInData) notes.push(`You counted ${D.dup.first} ${D.dup.last} twice, once for the ER and once for the clinic. Same patient, two rows, both in your salad bar column.`);
  if (S.env.sent && !S.env.done) notes.push('You never added the field results to your case file, so that half of the lab and environment score stayed at zero. When a result matters to your briefing, the lab portal lets you wait for it.');
  if (S.env.sent && !S.env.sites.suppliers) notes.push('Your field checks didn’t trace suppliers. “Nothing links the ten restaurants” is the heart of this case, and only a traceback can show it.');
  if (S.env.sent && !S.env.sites.workers) notes.push('Your field checks skipped the food workers, so the food-handler explanation was never tested.');
  if (S.dec.lab === 'serotype') notes.push('You stopped at serotyping. Without sequencing, “one strain at every restaurant” came after your briefing instead of before it.');
  const BADP = { closeall: 'close every restaurant', boil: 'boil its water', abx: 'take antibiotics', blame: 'blame the food workers' };
  const badRecs = BAD_RECS.filter(k => S.brief.recs[k]).map(k => BADP[k]);
  if (badRecs.length) notes.push(`Your briefing told the town to ${list3(badRecs)}. ${S.brief.recs.boil ? 'The water tested normal and wasn’t linked to illness. ' : ''}${S.brief.recs.abx ? 'Antibiotics aren’t recommended for well people, or for most people with Salmonella diarrhea. ' : ''}${S.brief.recs.closeall ? 'Closing kitchens adds nothing once the salad bars are shut. ' : ''}${S.brief.recs.blame ? 'The evidence doesn’t support blaming the workers, and saying so in public would have closed a question that was still open.' : ''}`.trim());
  if (!S.brief.recs.bars) notes.push('The briefing didn’t keep the salad bars closed, which is the step that prevents a third burst.');
  if (!S.brief.recs.watch) notes.push('If contamination may have been deliberate, self-serve food that nobody watches is the gap. Staff keeping an eye on reopened salad bars is the cheap fix.');
  if (!S.brief.recs.clinicians) notes.push('Clinicians needed asking to culture stool. Isolates are what tie new patients to the outbreak strain.');
  if (S.brief.sentAt > DUE) notes.push(`Your briefing went out at ${fmtClock(S.brief.sentAt)}, after the noon deadline. Time spent on the wrong leads came out of the town’s decision time.`);
  if (S.brief.push !== 'a') notes.push('When the health officer pushed back, the evidence was the answer: worker timing, ten unrelated restaurants, one strain, no shared supplier. Practice saying that in two sentences.');
  if (S.level === 'mha') {
    const bb = S.brief.budget || {}; const tot = budgetTotal();
    const bad = BUDGET.filter(x => x[3] === 'bad' && bb[x[0]]).map(x => x[0]);
    const missed = BUDGET.filter(x => x[3] === 'need' && !bb[x[0]]).map(x => x[4]);
    if (tot > BUDGET_CAP) notes.push(`Your budget request came to ${money(tot)} against a ${money(BUDGET_CAP)} line. The health officer had to cut it for you, and you lost the say over what got cut.`);
    if (bad.includes('security')) notes.push('Guards at every restaurant tell the whole town you think someone is attacking it, before law enforcement has said a word. Staff watching the salad bars does the same job quietly.');
    if (bad.includes('closure')) notes.push('Paying ten restaurants to close buys nothing once the salad bars are shut.');
    if (bad.includes('stool')) notes.push('Culturing well residents finds little and costs a lot. Stool cultures are for people with symptoms.');
    if (missed.length) notes.push(`The budget left out ${list3(missed)}. That’s where the proof of one strain, the missing link between restaurants and a safe reopening come from.`);
  }
  if (!notes.length) notes.push('Clean work all the way through. On to the next one.');
  IC.Link.rankNotes(notes, groups, breach);
  const rec = buildRecord(total, groups, notes, breach); recordAttempt(rec);
  const tries = attempts()[S.level] || [rec];
  const trapRows = seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return `<li><b>${esc(t.from)}, “${esc(t.subj)}”</b> ${o ? esc(o[4]) : 'You never replied. Unanswered mail is a choice too.'}</li>`; }).join('');
  const f = truthExp('bar'); const sx = truthStrat();
  const vName = (VERDICT.find(v => v[0] === S.brief.verdict) || ['', '—'])[1].split(':')[0];
  return win('After-action review', 'Case closed', `<div class="wbody" style="display:flex;flex-direction:row;flex-wrap:wrap;gap:24px;align-items:flex-start">
    <div class="folder" style="flex:1 1 320px;min-width:0"><span class="stamp">CLOSED</span><h1 style="font-size:28px;margin:14px 0 10px">Main Street</h1>
    <dl style="margin:0;display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 12px"><dt class="muted">Agent</dt><dd style="margin:0"><i>Salmonella</i> Typhimurium, one strain</dd><dt class="muted">Vehicle</dt><dd style="margin:0">Salad bars at ten restaurants</dd><dt class="muted">Cause</dt><dd style="margin:0">Deliberate contamination, established later by law enforcement</dd><dt class="muted">Cases</dt><dd style="margin:0" class="mono">${cases().length} cases · ${controls().length} controls</dd><dt class="muted">Key measure</dt><dd style="margin:0" class="mono">OR ${f2(f.or)}${isU() ? '' : ` (${ci2(f.lo, f.hi)})`}</dd><dt class="muted">Lettuce</dt><dd style="margin:0" class="mono">crude ${f2(sx.crudeOr)}, adjusted ${f2(sx.mhOr)}</dd><dt class="muted">Your call</dt><dd style="margin:0">${esc(vName)}</dd><dt class="muted">Law enforcement</dt><dd style="margin:0">${S.le.called ? `Called ${fmtClock(S.le.at)}, ${RATING_TEXT[S.le.rating]}` : 'Never called'}</dd></dl></div>
    <div style="flex:2 1 420px;min-width:0;display:flex;flex-direction:column;gap:14px">
    <div class="row" style="justify-content:space-between"><div class="who"><span class="av" style="background:#6B5BA8">SV</span><div><b>Supervisor</b><div class="small muted">Fri 4:30 PM · ${LEVEL_NAMES[S.level] || ''} · attempt ${tries.length}${tries.length > 1 ? `, first score ${tries[0].score}` : ''}</div></div></div><div style="text-align:right"><div class="mono" style="font-size:36px;font-weight:600;line-height:1">${total}</div><div class="small muted">of 100</div></div></div>
    <div>${groups.map(([n, w, v]) => `<div class="skill"><span>${n} <span class="muted small">· ${w}</span></span><span class="bar" aria-hidden="true"><i style="width:${v * 5}%"></i></span><span class="mono" style="text-align:right">${v}/20</span></div>`).join('')}</div>
    <ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${notes.slice(0, notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul>${notes.length > (notes.top || 3) ? `<details class="rubric" style="max-width:66ch;border:1px solid var(--line);border-radius:8px"><summary>${notes.length - (notes.top || 3)} more ${notes.length - (notes.top || 3) === 1 ? 'note' : 'notes'} on this run</summary><ul style="margin:0;padding:10px 14px 12px 34px;display:grid;gap:6px">${notes.slice(notes.top || 3).map(n => `<li>${esc(n)}</li>`).join('')}</ul></details>` : ''}
    <h2 style="font-size:17px;margin-top:6px">Your calls and emails</h2><ul style="margin:0;padding-left:20px;display:grid;gap:6px;max-width:66ch">${trapRows}</ul>
    ${S.brief.defense ? `<div class="note"><span class="eyebrow">Your written defense</span><br>${esc(S.brief.defense)}</div>` : ''}
    ${isE() && S.brief.limits ? `<div class="note"><span class="eyebrow">Your limitations section</span><br>${esc(S.brief.limits)}<br><span class="small muted">${limNote()}</span></div>` : ''}
    <div class="note"><span class="eyebrow">What happened next</span><br>In this story, the criminal investigation that followed, not the epidemiology, established that the salad bars had been contaminated on purpose, and by whom. The epidemiologist’s job was to notice that nothing natural explained the pattern, say so plainly to the right people, and keep protecting the town while others did theirs.<br><span class="small muted">Based on a real 1984 outbreak in a small US town. There, investigators first blamed food workers, and the deliberate cause came to light about a year later during a criminal investigation. Harlow Bend, its restaurants, its people and every number here are made up.</span></div>
    ${IC.Link.triesLeft(tries.length) > 0 ? `<div class="row"><button class="btn primary" data-act="replay">${IC.Link.data ? 'Replay this case' : 'Replay with a new dataset'}</button><button class="btn" data-act="restart">Start this case over</button></div>` : `<p class="small muted" style="margin:0">You’ve used the ${IC.Link.tries === 1 ? 'one run' : IC.Link.tries + ' runs'} your instructor allowed at this level.</p>`}
    ${IC.Pilot.surveyHTML(S, APPS.map(([k, l]) => [k, l]))}
    ${IC.Export.panelHTML()}</div></div>`);
}
function limNote() {
  const h = limScore(S.brief.limits).hits; const miss = [];
  if (!h.includes('controls')) miss.push('how controls were chosen');
  if (!h.includes('direction')) miss.push('which way each bias pushes the odds ratio');
  if (!h.includes('recall')) miss.push('recall a week or more after a meal');
  return miss.length ? 'Missing: ' + miss.join('; ') + '.' : 'Covers control selection, recall and direction of bias.';
}

/* ---------- result record: one per finished attempt, kept for the score export ---------- */
function buildRecord(total, groups, notes, breach) {
  const tr = truthExp(HAND);
  return {
    format: 'index-case-result', formatVersion: 2, caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title,
    level: S.level, levelName: LEVEL_NAMES[S.level], seed: S.seed, attempt: (attempts()[S.level] || []).length + 1,
    startedAt: S.startedAt, finishedAt: new Date().toISOString(),
    score: total, cappedForBreach: !!breach,
    groups: groups.map(([n, w, v]) => ({ name: n, basedOn: w, points: v, max: 20 })),
    answers: {
      caseDefinition: { required: S.def.required.slice(), anyOf: S.def.anyOf.slice(), minAnyOf: S.def.minAnyOf, maxHoursAfterMeal: S.def.maxHours, excludeOtherOrganism: S.def.exclOther, sensitivity: S.defStats ? +S.defStats.sensitivity.toFixed(3) : null, specificity: S.defStats ? +S.defStats.specificity.toFixed(3) : null, reopened: S.defRevised },
      interview: { openQuestion: S.call.open, askedWhoElse: S.call.others },
      epiCurve: { binDays: S.curve.bin, shape: S.curve.shape, meaning: S.curve.meaning },
      environment: { sitesSampled: SITES.filter(([k]) => S.env.sites[k]).map(([k]) => k), sentAt: S.env.sent ? fmtClock(S.env.sentAt) : null, reading: S.env.read || null },
      caseControl: { handRow: HAND, enteredOR: S.tab.or, enteredLower: S.tab.lo, enteredUpper: S.tab.hi, enteredPctCases: S.tab.pc, enteredPctControls: S.tab.pk, trueOR: fnum(tr.or), handTries: S.tab.tries, mostLikelySource: S.tab.vehicle, ciExcludes1: EXPOS.filter(([k]) => S.tab.excl[k]).map(([k]) => k), orMeaning: S.tab.mean },
      confounding: { stratifiedBy: isE() ? S.strat.by : 'bar', enteredOR1: S.strat.or1, enteredOR0: S.strat.or0, enteredMH: S.strat.mh, conclusion: S.strat.interp, trueMH: fnum(truthStrat().mhOr) },
      lawEnforcement: { called: S.le.called, at: S.le.called ? fmtClock(S.le.at) : null, evidence: S.le.evidence.slice(), rating: S.le.called ? S.le.rating : 'never', said: S.le.say || null },
      lab: { request: S.dec.lab || null, sequencingSeen: S.wgsSeen },
      briefing: { recommendations: RECS.filter(([k]) => S.brief.recs[k]).map(([k, t]) => t), budget: S.level === 'mha' ? BUDGET.filter(([k]) => S.brief.budget[k]).map(([k, t, c]) => ({ item: t, cost: c })) : null, budgetTotal: S.level === 'mha' ? budgetTotal() : null, verdict: S.brief.verdict, defense: S.brief.defense, bottomLine: S.brief.bottom, limitations: S.brief.limits || null, otherNotes: S.brief.text || null, sentAt: S.brief.sent ? fmtClock(S.brief.sentAt) : null, late: S.brief.sentAt > DUE, pushbackReply: S.brief.push }
    },
    pilot: IC.Pilot.cols(S, Object.fromEntries(APPS.map(([k, l]) => [k, l]).concat([['debrief', 'Review']]))),
    decisions: seenTraps().map(t => { const o = t.opts.find(x => x[0] === S.dec[t.id]); return { id: t.id, from: t.from, subject: t.subj, choice: o ? o[1] : null, points: o ? o[2] : 0, max: 2 }; }),
    reviewNotes: notes,
    truth: {
      curveShape: 'two', curveMeaning: 'again', source: 'bar', confounding: stratCat(), envReading: 'nofit', verdict: 'possible',
      ciExcludes1: isU() ? null : EXPOS.filter(([k]) => truthExp(k).lo > 1).map(([k]) => k),
      hand: { or: fnum(tr.or), lo: fnum(tr.lo), hi: fnum(tr.hi), pc: +tr.pc.toFixed(1), pk: +tr.pk.toFixed(1) }
    }
  };
}
/* ---------- score export plug-in (shared/export.js): one standard row per finished run ---------- */
const PUSH_LABEL = { a: 'Laid out why a natural cause doesn’t fit (best)', b: 'Said it was the salad bars (partial)', c: 'Agreed to call it food handlers (wrong)' };
const INTERP_OPT = { notind: 'Lettuce is not a risk on its own', partial: 'Some confounding, an association remains', both: 'Lettuce is a second source', barconf: 'The salad bar’s effect is confounded by lettuce' };
const SHAPE_OPT = { point: 'Point source', continuous: 'Continuing common source', propagated: 'Propagated', two: 'Two separate common-source exposures' };
const MEAN_OPT = { again: 'Exposed at least twice at many restaurants; close the salad bars now', over: 'One bad batch, and it’s over', spread: 'Person to person; trace contacts', ongoing: 'One source contaminated nonstop' };
const ENV_OPT = { nofit: 'Nothing links the ten restaurants; it happened at the salad bars themselves', workers: 'Sick food workers explain it', supplier: 'A shared supplier not yet found', nothing: 'Field checks tell us nothing yet' };
const SAY_OPT = { facts: 'Laid out what doesn’t fit, said deliberate can’t be ruled out, offered a joint review', accuse: 'Said someone poisoned the salad bars', handoff: 'Asked law enforcement to take over' };
function rowOf(rec) {
  const X = IC.Export; const A = rec.answers || {}; const T = rec.truth || {}; const lv = rec.level;
  const ex = k => (EXPOS.find(e => e[0] === k) || [k, k])[1];
  const crit = k => CRIT_LABEL[k] || k;
  const cd = A.caseDefinition || {}, iv = A.interview || {}, cu = A.epiCurve || {}, en = A.environment || {}, cc = A.caseControl || {}, cf = A.confounding || {}, br = A.briefing || {}, le = A.lawEnforcement || {};
  const recKeys = (br.recommendations || []).map(t => (RECS.find(r => r[1] === t) || [null])[0]);
  const recText = k => (RECS.find(r => r[0] === k) || [k, k])[1];
  const ci = lv !== 'ug'; const h = T.hand;
  return Object.assign({
    caseId: CASE.id, caseCode: CASE.code, caseTitle: CASE.title, design: 'Case-control (odds ratios)',
    level: lv, levelName: rec.levelName || LEVEL_NAMES[lv], attempt: rec.attempt, seed: rec.seed, startedAt: rec.startedAt || null, finishedAt: rec.finishedAt || null,
    minutes: X.minutesBetween(rec.startedAt, rec.finishedAt), score: rec.score, capped: !!rec.cappedForBreach,
    def_required: (cd.required || []).map(crit), def_anyof: cd.minAnyOf > 0 && (cd.anyOf || []).length ? `${cd.minAnyOf} of: ${cd.anyOf.map(crit).join(', ')}` : 'none',
    def_time: [cd.maxHoursAfterMeal > 0 ? `onset within ${cd.maxHoursAfterMeal} hours after the restaurant meal` : '', cd.excludeOtherOrganism ? 'other organisms excluded' : ''].filter(Boolean).join(', ') || 'none',
    def_sens: cd.sensitivity != null ? Math.round(cd.sensitivity * 100) : null, def_spec: cd.specificity != null ? Math.round(cd.specificity * 100) : null, def_revised: X.yn(cd.reopened),
    int_style: iv.openQuestion === true ? 'Open' : iv.openQuestion === false ? 'Leading' : 'Not asked', int_whoelse: X.yn(iv.askedWhoElse),
    curve_bin: cu.binDays ? cu.binDays + (cu.binDays === 1 ? ' day' : ' days') : null, curve_shape: SHAPE_OPT[cu.shape] || null, curve_shape_ok: cu.shape ? cu.shape === 'two' : null,
    curve_reading: MEAN_OPT[cu.meaning] || null, curve_reading_ok: cu.meaning ? cu.meaning === 'again' : null,
    measure: 'Odds ratio', hand_exposure: cc.handRow ? ex(cc.handRow) : null,
    hand_pcts: (cc.enteredPctCases || cc.enteredPctControls) ? `Cases ${cc.enteredPctCases}%, controls ${cc.enteredPctControls}%${h ? ` (true ${h.pc}%, ${h.pk}%)` : ''}` : null,
    hand_ratio: cc.enteredOR, hand_ratio_true: cc.trueOR, hand_ci: ci ? `${cc.enteredLower || ''} to ${cc.enteredUpper || ''}` : null, hand_ci_true: ci && h ? `${ci2(h.lo, h.hi)} (Woolf)` : null, hand_tries: cc.handTries,
    source_picked: cc.mostLikelySource ? ex(cc.mostLikelySource) : null, source_true: ex('bar'), source_ok: cc.mostLikelySource ? cc.mostLikelySource === 'bar' : null,
    ci_excl: ci ? (cc.ciExcludes1 || []).map(ex) : null, ci_excl_true: ci && T.ciExcludes1 ? T.ciExcludes1.map(ex) : null,
    strat_by: cf.stratifiedBy ? ex(cf.stratifiedBy) : null, strat_entered: (cf.enteredOR1 || cf.enteredOR0) ? `Salad bar users ${cf.enteredOR1}, non-users ${cf.enteredOR0}` : null,
    mh_entered: lv === 'ug' ? null : cf.enteredMH, mh_true: cf.trueMH, conf_answer: INTERP_OPT[cf.conclusion] || null, conf_ok: cf.conclusion && T.confounding ? cf.conclusion === T.confounding : null,
    env_sites: en.sitesSampled ? en.sitesSampled.map(k => (SITES.find(x => x[0] === k) || [k, k])[1]) : null, env_reading: ENV_OPT[en.reading] || null, env_reading_ok: en.reading ? en.reading === 'nofit' : null,
    recs: br.recommendations || null, recs_missed: GOOD_RECS.filter(k => !recKeys.includes(k)).map(recText), recs_harmful: BAD_RECS.filter(k => recKeys.includes(k)).map(recText),
    budget_items: br.budget ? br.budget.map(x => `${x.item.split(' (')[0]} ${money(x.cost)}`) : null, budget_total: br.budgetTotal,
    bottom_line: br.bottomLine || null, limitations: br.limitations || null, other_notes: br.otherNotes || null,
    brief_sent: br.sentAt || null, brief_late: br.sentAt ? !!br.late : null, pushback: PUSH_LABEL[br.pushbackReply] || null,
    review_notes: (rec.reviewNotes || []).join(' | '),
    le_called: X.yn(le.called), le_call_time: le.at || null, le_call_evidence: le.called ? (le.evidence || []).map(k => EV_LABEL[k] || k) : null,
    le_call_timing: le.rating ? RATING_TEXT[le.rating] || le.rating : null, le_call_message: SAY_OPT[le.said] || null,
    verdict: (VERDICT.find(v => v[0] === br.verdict) || [null, null])[1], verdict_ok: br.verdict ? br.verdict === 'possible' : null, defense: br.defense || null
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
  const attrs = ['act', 'id', 'v', 'w', 'bind', 'def', 'defnum', 'defflag', 'filter', 'sort', 'gap', 'rec', 'bud', 'excl', 'trap', 'key', 'site'];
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
    c.innerHTML = `<div class="row" style="justify-content:space-between"><b>Calculator</b><button class="trayb" data-act="calc" aria-label="Close calculator">✕</button></div><label class="small" for="calcin" style="color:#A9B6C2">Type or tap. Examples: (39*48)/(48*9) · ln(4.33) · exp(0.83) · √(1/39+1/48+1/9+1/48)</label><input id="calcin" type="text" inputmode="decimal" autocomplete="off"><output id="calcout" aria-live="polite"></output><div class="keys">${['ln(', 'exp(', '√(', '^', '7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', '+', ')', 'C', '⌫', '='].map(k => `<button data-key="${k}" class="${'/*-+()=^'.includes(k) || k.length > 1 ? 'op' : ''}" aria-label="${k === '√(' ? 'square root' : k === '⌫' ? 'delete' : k}">${k}</button>`).join('')}</div>`;
  }
  const inp = $('calcin'); if (inp.value !== S.calcExpr) inp.value = S.calcExpr;
  const v = calcEval(S.calcExpr);
  $('calcout').textContent = S.calcExpr ? (isFinite(v) ? '= ' + (Math.round(v * 10000) / 10000) : '…') : '';
}

/* ---------- actions ---------- */
function setPath(path, val) { const [a, b] = path.split('.'); S[a][b] = val; }
function lockDef() {
  if (!S.def.required.length && !(S.def.anyOf.length && S.def.minAnyOf > 0)) { toast('Pick at least one thing a case must have.'); return; }
  if (!S.def.maxHours) { toast('Choose how soon after the meal symptoms must begin.'); return; }
  S.defApplied = true; S.defStats = IC.applyMSDef(D.reports.slice(), S.def); syncData();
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
  S.pts.curve = c.bin === 1 ? 10 : c.bin === 2 ? 5 : 0;
  S.pts.shape = c.shape === 'two' ? 5 : c.shape === 'continuous' ? 2 : 0;
  S.pts.meaning = c.meaning === 'again' ? 5 : c.meaning === 'ongoing' ? 1 : 0;
  const w = waves(); const cs = cases();
  c.readDone = true;
  const w1r = w ? new Set(cs.filter(p => p.onsetDay <= w.w1[1]).map(p => p.rest)).size : 0, w2r = w ? new Set(cs.filter(p => p.onsetDay >= w.w2[0]).map(p => p.rest)).size : 0;
  c.msg = (w ? `Your cases fall in two bursts: ${dl(w.w1[0])} to ${dl(w.w1[1])} (${w.n1} cases, ${w1r} restaurants) and ${dl(w.w2[0])} to ${dl(w.w2[1])} (${w.n2} cases, ${w2r} restaurants), with ${w.gap} quiet days between. ` : 'With your case definition the curve is too thin to show its shape. ') +
    `Each burst is about as long as Salmonella’s incubation period, so each fits people eating a contaminated meal over a few days. A quiet stretch longer than an incubation period means the exposure stopped and then started again; person-to-person spread would have filled the gap. ${c.shape === 'two' ? 'Two separate exposures, as you said.' : 'That’s two separate common-source exposures.'} ` +
    (c.meaning === 'again' ? 'And it happened at many restaurants at once, both times. Close the salad bars now, and keep asking why it happened twice.' : 'The useful question is why the same thing happened twice, at many restaurants at once. Close the salad bars now and keep asking.') +
    (S.pts.curve === 10 ? ' A 1-day bin fits: with a median incubation around a day, anything wider blurs the two bursts.' : ` A ${c.bin}-day bin is wide for an incubation of about a day and blurs the gap between the bursts. A 1-day bin shows it.`);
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
    T.msg = `Right. Cases had ${f2(tr.or)} times the odds of eating lettuce that controls had${isU() ? '' : `, 95% CI ${ci2(tr.lo, tr.hi)}`}. Now read the whole table.`;
  } else if (isE()) T.msg = 'Not right yet. Recheck your arithmetic.';
  else if (isU() && (!ok.pc || !ok.pk)) { const v = num(!ok.pc ? T.pc : T.pk); T.msg = v > 0 && v < 1 ? 'Enter percents, like 62.5, not 0.625.' : 'Percent exposed = exposed ÷ everyone in that column (cases, or controls), times 100.'; }
  else if (!ok.or) { const v = num(T.or); T.msg = Math.abs(v - 1 / tr.or) <= Math.max(0.011, 0.01 / tr.or) ? `${esc(T.or)} is upside down. Odds ratio = (a × d) ÷ (b × c), with a = exposed cases.` : 'Odds ratio = (a × d) ÷ (b × c): exposed cases times unexposed controls, over exposed controls times unexposed cases. Round to two decimals.'; }
  else T.msg = 'Check the confidence interval: exp(ln OR ± 1.96 × SE), SE = √(1/a + 1/b + 1/c + 1/d). Round to two decimals.';
  render();
}
function readTab() {
  const T = S.tab; if (!T.vehicle) { toast('Pick the most likely source.'); return; }
  if (!T.mean) { toast('Pick what the odds ratio means.'); return; }
  const vOk = T.vehicle === 'bar';
  S.pts.vehicle = vOk ? (isU() ? 5 : 4) : 0;
  S.pts.mean = T.mean === 'odds' ? (isU() ? 5 : 3) : 0;
  let msg = vOk ? 'The salad bar has by far the strongest association.' : `${EXPOS.find(f => f[0] === T.vehicle)[1]} isn’t it. The salad bar has by far the strongest association.`;
  msg += T.mean === 'odds' ? ' And you read the odds ratio right.' : ' An odds ratio compares the odds of exposure in cases with the odds in controls. You chose how many controls to have, so the table can’t give risks or chances directly, but when illness is rare the odds ratio comes close to the risk ratio.';
  if (!isU()) {
    const truth = EXPOS.filter(([k]) => { const r = truthExp(k); return r.lo > 1 || r.hi < 1; }).map(([k]) => k);
    const picked = EXPOS.filter(([k]) => T.excl[k]).map(([k]) => k);
    const wrong = EXPOS.filter(([k]) => truth.includes(k) !== picked.includes(k)).length;
    S.pts.excl = wrong === 0 ? 3 : wrong === 1 ? 1 : 0;
    const names = truth.map(k => EXPOS.find(f => f[0] === k)[1].toLowerCase());
    msg += ` The CIs that exclude 1: ${list3(names) || 'none'}.` + (truth.length > 1 ? ' Anything that clears 1 alongside the salad bar is worth a closer look before you act on it.' : '');
  } else msg += ' Lettuce’s odds ratio is above 1 too. Before you blame it, check where people ate their lettuce.';
  T.read = true; T.rmsg = msg; advance(at(2, 11, 0)); toast('New mail from the restaurants'); render();
}
function stratBy() {
  const s = S.strat; if (!s.by) { toast('Choose an exposure to stratify by.'); return; }
  if (s.by === 'bar') { s.byOk = true; s.bymsg = ''; render(); return; }
  const tx = truthStrat(s.by); s.byWrong++;
  s.bymsg = `Split by ${EXPOS.find(f => f[0] === s.by)[1].toLowerCase()}, lettuce’s odds ratio barely moves (crude ${f2(tx.crudeOr)}, adjusted ${f2(tx.mhOr)}). A confounder has to be linked to lettuce and to illness. Try again.`;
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
    s.msg = `Lettuce’s odds ratio is ${f2(o1)} among salad bar users and ${f2(o0)} among non-users, against ${f2(tx.crudeOr)} before you split them.${isU() ? '' : ` Mantel-Haenszel adjusted: ${f2(tx.mhOr)}.`}${small ? ` One table rests on only ${Math.min(g1.a + g1.c, g0.a + g0.c)} cases, so its ratio can swing a lot.` : ''}`;
  } else s.msg = isE() ? 'Recheck your ratios.' : (!ok1 || !ok0 ? 'Check the odds ratios: (a × d) ÷ (b × c) inside each table.' : 'Stratum ratios are right. Mantel-Haenszel OR = Σ(ad/N) ÷ Σ(bc/N), summed over both tables.');
  render();
}
function interp() {
  const s = S.strat; if (!s.interp) { toast('Pick a conclusion.'); return; }
  const tx = truthStrat(); const cat = stratCat();
  s.done = true; S.pts.interp = s.interp === cat ? 10 : (cat === 'partial' && s.interp === 'notind') ? 4 : 0;
  const nums = `Inside the two salad bar groups, lettuce’s odds ratios are ${f2(IC.oddsRatio(tx.strata[1]).or)} and ${f2(IC.oddsRatio(tx.strata[0]).or)}; adjusted, ${f2(tx.mhOr)}, against ${f2(tx.crudeOr)} crude.`;
  const why = ' If a supplier had shipped contaminated lettuce, people who ate it on burgers and sandwiches would have gotten sick too. They didn’t. Whatever happened, happened at the bars.';
  if (cat === 'notind') s.msg = (s.interp === 'notind' ? 'Right. ' : 'Not quite. ') + nums + ' Once you hold salad bar use steady, lettuce adds little, so its crude link was confounding.' + why;
  else s.msg = (s.interp === 'partial' ? 'Right. ' : 'Not quite. ') + nums + ' Adjusting shrinks lettuce’s link but doesn’t erase it. Say so rather than clearing lettuce or blaming it, and look at where people ate it.';
  advance(at(2, 14, 0)); render();
}
function sendEnv() {
  if (!Object.values(S.env.sites).some(Boolean)) { toast('Pick at least one check.'); return; }
  S.env.sent = true; S.env.sentAt = now(); S.delay = (S.delay || 0) + 30; S.pts.env = envPlanScore();
  toast('Field checks sent. Inspectors are on their way.'); render();
}
function envRead(none) {
  if (none) { S.env.done = true; S.pts.envRead = 0; S.env.msg = 'Results added. Without a traceback or a look at the workers, nothing can say what links the ten restaurants.'; render(); return; }
  const r = S.env.read; if (!r) { toast('Pick what the field checks tell you.'); return; }
  S.env.done = true; S.pts.envRead = r === 'nofit' ? 10 : r === 'supplier' ? 3 : r === 'workers' ? 2 : 0;
  S.env.msg = r === 'nofit' ? 'Right. Nothing upstream reaches all ten restaurants, and the workers got sick with or after their customers. Natural explanations are running out, and that is itself a finding.' : r === 'supplier' ? 'Tracing more is fine, but four distributors, two bottled brands and house-made dressings already rule out one shared item. And a contaminated supply would make people sick from that item off the salad bar too.' : r === 'workers' ? 'Workers who got sick on the same day as their customers, or later, caught it too; they didn’t cause it. And no worker links ten separate kitchens.' : 'Field checks don’t wait on the lab. What the inspectors found already rules things out.';
  render();
}
function lePlace() {
  const ev = leEvidence(); const n = ev.length; const strong = ev.includes('field') || ev.includes('strain');
  const rating = strong && n >= 2 ? 'good' : (n >= 2 || strong) ? 'fair' : 'early';
  S.le.called = true; S.le.at = now(); S.le.evidence = ev; S.le.rating = rating; S.le.step = 2;
  S.pts.call = rating === 'good' ? 7 : rating === 'fair' ? 4 : 1;
  S.pts.callmsg = S.le.say === 'facts' ? 3 : S.le.say === 'accuse' ? 1 : 0;
  if (rating === 'early') { S.le.early = true; S.delay = (S.delay || 0) + 60; }
  else S.delay = (S.delay || 0) + 20;
  toast('Call logged. Their reply will come by email.'); render();
}
function sendBrief() {
  const r = S.brief.recs;
  if (!Object.values(r).some(Boolean)) { toast('Pick at least one recommendation.'); return; }
  if (!S.brief.verdict) { toast('Make your call: natural or deliberate.'); return; }
  if ((S.brief.defense || '').trim().length < 60) { toast('Defend your call in a few sentences first.'); return; }
  if ((S.brief.bottom || '').trim().length < 20) { toast('Write your bottom line first.'); return; }
  if (isE() && (S.brief.limits || '').trim().length < 60) { toast('Write your limitations section first, a few sentences.'); return; }
  if (S.level === 'mha' && !Object.values(S.brief.budget || {}).some(Boolean)) { toast('Fill in the budget request first.'); return; }
  if (S.level === 'mha') S.pts.budget = budgetScore();
  if (isE()) S.pts.lim = limScore(S.brief.limits).n * 5;
  S.pts.recs = Math.max(0, Math.min(6, GOOD_RECS.filter(k => r[k]).length * 1.2 - BAD_RECS.filter(k => r[k]).length * 2));
  const bl = S.brief.bottom.toLowerCase();
  S.pts.bottom = (/salad ?bar|self.?serve|buffet/.test(bl) ? 1 : 0) + (/clos|shut|throw|discard|clean|watch|doctor|symptom/.test(bl) ? 1 : 0);
  S.pts.verdict = S.brief.verdict === 'possible' ? 5 : S.brief.verdict === 'certain' ? 3 : S.brief.verdict === 'supplier' ? 1 : 0;
  S.pts.defense = defenseScore(S.brief.defense).n;
  advance(at(3, 10, 30)); S.brief.sentAt = now(); S.pts.late = S.brief.sentAt > DUE ? -4 : 0;
  S.brief.sent = true; S.app = 'mail'; S.mailOpen = 'm8'; toast('Briefing sent. The health officer replied.'); render();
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
  if (a === 'mail') { S.app = 'mail'; S.mailOpen = id; render(); if (window.matchMedia && matchMedia('(max-width: 900px)').matches) { const r = document.querySelector('.mread'); if (r) r.scrollIntoView({ block: 'start' }); } return; }
  if (a === 'calc') { S.calcOpen = !S.calcOpen; render(); if (S.calcOpen) { const i = $('calcin'); if (i) i.focus(); } return; }
  if (a === 'theme') { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; return; }
  if (a === 'lockdef') return lockDef();
  if (a === 'level') { const who = IC.Who.take(); if (!who) { toast('Type your name or student ID first.'); const i = $('ic-who'); if (i) i.focus(); return; } { const prev = IC.Who.saved(KEY, who); if (prev && prev.v === S.v && prev.level === el.dataset.v && !prev.scored && prev.seed) { S = prev; build(); render(); toast('Welcome back. Picking up your saved run.'); return; } } S.student = who; if (el.disabled || (IC.Link.level && el.dataset.v !== IC.Link.level) || IC.Link.triesLeft((attempts()[el.dataset.v] || []).length) <= 0) return; S.level = el.dataset.v; S.startedAt = new Date().toISOString(); S.app = 'mail'; render(); return; }
  if (a === 'trap') return sendTrap(id);
  if (a === 'callstart') { S.call.step = 1; render(); return; }
  if (a === 'callq') { S.call.open = el.dataset.v === 'open'; S.pts.open = S.call.open ? 3 : 0; S.call.step = 2; syncData(); render(); return; }
  if (a === 'callg') { S.call.others = el.dataset.v === 'yes'; S.pts.others = S.call.others ? 3 : 0; S.call.step = 3; S.outAdded = S.call.others; advance(at(1, 16, 30)); toast('Interviews done. The field team is phoning controls tonight.'); render(); return; }
  if (a === 'lestart') { S.le.step = 1; render(); return; }
  if (a === 'lecancel') { S.le.step = 0; S.le.say = ''; render(); return; }
  if (a === 'lecall') { if (!S.le.say) { toast('Pick what you’ll say.'); return; } return lePlace(); }
  if (a === 'binw') { S.curve.bin = +el.dataset.w; render(); return; }
  if (a === 'readcurve') return readCurve();
  if (a === 'labseen') { S.labSeen = true; render(); return; }
  if (a === 'wgsseen') { S.wgsSeen = true; render(); return; }
  if (a === 'revisedef') return reviseDef();
  if (a === 'sendenv') return sendEnv();
  if (a === 'envwait') { if (!S.env.sent || envPosted()) return; advance(S.env.sentAt + ENV_LAG - (S.delay || 0)); S.app = 'lab'; toast('Results are in.'); render(); return; }
  if (a === 'envread') return envRead(el.dataset.v === 'none');
  if (a === 'checkhand') return checkHand();
  if (a === 'readtab') return readTab();
  if (a === 'stratby') return stratBy();
  if (a === 'checkstrat') return checkStrat();
  if (a === 'interp') return interp();
  if (a === 'sendbrief') return sendBrief();
  if (a === 'push') return sendPush();
  if (a === 'replay') { if (IC.Link.triesLeft((attempts()[S.level] || []).length) <= 0) return; S = fresh(IC.Link.data ? IC.Link.seed('main', 'main-2026') : 'main-' + Math.random().toString(36).slice(2, 8)); build(); render(); toast(IC.Link.data ? 'Same dataset as everyone on your link. Fresh start.' : 'New dataset. Same town, different diners.'); return; }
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
  if (t.dataset.def) { const arr = S.def[t.dataset.def]; const i = arr.indexOf(t.value); if (t.checked && i < 0) arr.push(t.value); if (!t.checked && i >= 0) arr.splice(i, 1); if (t.dataset.def === 'required') { const j = S.def.anyOf.indexOf(t.value); if (t.checked && j >= 0) S.def.anyOf.splice(j, 1); render(); } save(); return; }
  if (t.dataset.defnum) { S.def[t.dataset.defnum] = Number(t.value); save(); return; }
  if (t.dataset.defflag) { S.def[t.dataset.defflag] = t.checked; save(); return; }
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

render();
})();
