(function () {
'use strict';
/* Index Case practice run: "The Staff Potluck". A five-minute, unscored walk through every app a case uses,
   with a hint on each screen and feedback right away. Nothing here is graded or exported.
   ?back=banquet|hotel|mainstreet sends the student back to that case when they finish. */
const KEY = 'ic-practice-v1';
document.documentElement.lang = document.documentElement.lang || 'en';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
let q; try { q = new URLSearchParams(location.search); } catch (e) { q = new URLSearchParams(''); }
const BACKS = { banquet: 'The Banquet', hotel: 'The Hotel', mainstreet: 'Main Street' };
const back = BACKS[q.get('back')] ? q.get('back') : null;
const backQuery = (() => { const p = new URLSearchParams(location.search); p.delete('back'); const s = p.toString(); return s ? '?' + s : ''; })();
const backHref = back ? `../${back}/${backQuery}` : `../${backQuery}`;
const backName = back ? BACKS[back] : 'the case list';

/* ---------- the outbreak: 24 coworkers at a Friday noon potluck; egg salad sandwiches are the vehicle ---------- */
const FOODS = [['eggs', 'Egg salad sandwiches', 'Egg'], ['wings', 'Chicken wings', 'Wings'], ['salad', 'Green salad', 'Salad'], ['cake', 'Sheet cake', 'Cake'], ['punch', 'Fruit punch', 'Punch']];
const SIGNS = [['vomiting', 'Vomiting', 'V'], ['diarrhea', 'Diarrhea', 'D'], ['nausea', 'Nausea', 'N'], ['cramps', 'Stomach cramps', 'Cr'], ['fever', 'Fever', 'F']];
// [first, last, team, age, signs (letters), onset hours after noon or null, foods eaten (letters: e w s c p)]
const RAW = [
  ['Ana', 'Ruiz', 'Billing', 34, 'VNCr', 2, 'ewcp'], ['Ben', 'Okafor', 'IT', 41, 'VDN', 3, 'esc'], ['Cara', 'Lind', 'HR', 29, 'VN', 2, 'ewp'],
  ['Dev', 'Patel', 'IT', 37, 'DCr', 4, 'ewsc'], ['Eli', 'Moss', 'Front desk', 52, 'VDNCr', 3, 'ecp'], ['Fay', 'Huang', 'Billing', 45, 'VN', 3, 'esp'],
  ['Gus', 'Novak', 'Facilities', 58, 'VD', 4, 'ewc'], ['Hana', 'Sato', 'HR', 26, 'VNCr', 5, 'escp'], ['Ivan', 'Cole', 'IT', 33, 'DCr', 6, 'ewp'],
  ['Jo', 'Reyes', 'Front desk', 31, 'N', 5, 'ec'], ['Kai', 'Brooks', 'Billing', 27, '', null, 'ewsp'], ['Lea', 'Fox', 'HR', 39, '', null, 'esc'],
  ['Max', 'Diaz', 'Facilities', 47, '', null, 'ewc'], ['Nia', 'Grant', 'IT', 30, '', null, 'esp'],
  ['Omar', 'Haddad', 'Billing', 44, 'VD', 3, 'wsc'], ['Pam', 'Kerr', 'HR', 50, 'N', 4, 'wcp'], ['Quin', 'Vega', 'IT', 24, 'DF', 30, 'wsp'],
  ['Rae', 'Stone', 'Front desk', 36, '', null, 'wcp'], ['Sid', 'Banks', 'Facilities', 61, '', null, 'sc'], ['Tess', 'Lowe', 'Billing', 28, '', null, 'wp'],
  ['Uma', 'Rao', 'HR', 42, '', null, 'wsc'], ['Vic', 'Hart', 'IT', 35, '', null, 'scp'], ['Wes', 'Young', 'Facilities', 49, '', null, 'wc'], ['Xia', 'Chen', 'Billing', 32, '', null, 'sp']
];
const SL = { V: 'vomiting', D: 'diarrhea', N: 'nausea', Cr: 'cramps', F: 'fever' };
const FL = { e: 'eggs', w: 'wings', s: 'salad', c: 'cake', p: 'punch' };
const PEOPLE = RAW.map(([first, last, team, age, sg, onset, fd], i) => {
  const sym = {}; SIGNS.forEach(([k]) => { sym[k] = false; }); (sg.match(/Cr|[VDNF]/g) || []).forEach(x => { sym[SL[x]] = true; });
  const p = { id: i + 1, first, last, team, age, sym, onset };
  FOODS.forEach(([k]) => { p[k] = false; }); fd.split('').forEach(x => { p[FL[x]] = true; });
  return p;
});

/* ---------- state ---------- */
function fresh() { return { app: 'mail', mailOpen: 'p1', mailView: 'list', mailTab: 'all', read: {}, dec: {}, trapSel: {}, def: { required: [], anyOf: [], minAnyOf: 1, windowHours: 0 }, locked: false, ll: { sheet: {} }, count: '', countDone: false, countTries: 0, bin: 0, shape: '', curveDone: false, ar: '', vehicle: '', tabDone: false, tabTries: 0, msg: {} }; }
let S; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
if (!S || !S.def) S = fresh();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 3200); }
const isCase = p => {
  if (!S.locked) return false; const d = S.def;
  if (!d.required.every(s => p.sym[s])) return false;
  if (d.anyOf.filter(s => p.sym[s]).length < d.minAnyOf) return false;
  if (!d.required.length && !d.anyOf.length) return false;
  return p.onset != null && (!d.windowHours || p.onset <= d.windowHours);
};
const cases = () => PEOPLE.filter(isCase);
function arFor(k) { const ate = PEOPLE.filter(p => p[k]), not = PEOPLE.filter(p => !p[k]); const a = ate.filter(isCase).length, c = not.filter(isCase).length; return { n1: ate.length, a, n0: not.length, c, ar1: a / ate.length * 100, ar0: not.length ? c / not.length * 100 : NaN }; }

/* ---------- steps ---------- */
function steps() {
  return [
    ['Read your messages and answer the coworker', !!S.dec.p2, 'mail'],
    ['Write and lock a case definition', S.locked, 'forms'],
    ['Count cases with a line list formula', S.countDone, 'll'],
    ['Pick a bin width and read the epi curve', S.curveDone, 'graph'],
    ['Find the food with the attack rate table', S.tabDone, 'tables']
  ];
}
const APPS = [['mail', 'Mail', '@', '#1F5FA8'], ['forms', 'Case definition', '☰', '#6B5BA8'], ['ll', 'Line list', '▦', '#2E7D4F'], ['graph', 'Epi curve', '▥', '#5A6876'], ['tables', 'Attack rates', '⊞', '#0E6E80']];
const HINTS = {
  mail: 'Messages tagged Needs reply ask you to decide something. In a real case your choice counts. Open the coworker’s message and pick the reply a careful investigator would send.',
  forms: 'A case definition says who counts. For a quick stomach illness after lunch, try marking Vomiting and Diarrhea as Counts toward, at least 1, within 12 hours. Then lock it.',
  ll: 'The line list works like a spreadsheet. Each column has a letter above its name. Type a formula in the fx bar, for example =COUNTIFS(Case column,"Y",Egg column,"Y") using the letters you see.',
  graph: 'The game draws the curve for you. Try each bin width. The best one shows the shape without looking ragged; about a quarter to a third of the typical incubation works well.',
  tables: 'The software built the table. Work one number by hand so you know what it means: attack rate = cases ÷ everyone in that group × 100. The formula bar in the line list can do the math too.'
};

/* ---------- views ---------- */
function win(title, right, body) { return `<div class="titlebar"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="wtitle" tabindex="-1">${title}</span>${right ? `<span class="right">${right}</span>` : ''}</div>${body}`; }
function hint(app) { return `<div class="tip" role="note"><div><span class="eyebrow">Practice hint · step ${APPS.findIndex(a => a[0] === app) + 1} of ${APPS.length}</span><p>${esc(HINTS[app])}</p></div></div>`; }
function mails() {
  return [
    { id: 'p2', from: 'Coworker', av: '#8A5A2B', ini: 'CW', time: 'Fri 4:10 PM', subj: 'It was the punch', trap: true, body: ['Ten of us got sick this afternoon after the potluck. The punch tasted weird to me. Should I tell everyone it was the punch so nobody drinks the leftovers?'] },
    { id: 'p1', from: 'Supervisor', av: '#6B5BA8', ini: 'SV', time: 'Fri 3:52 PM', subj: 'Practice run: the staff potluck', body: ['This is a practice case. Nothing is scored, and every screen has a hint.', 'Twenty-four of us shared a potluck lunch at noon today. Several people have vomiting and diarrhea. Work out who counts as a case, look at when they got sick, and find the food. Your to-do list shows the steps.'] }
  ];
}
const TRAP = [['tell', 'Yes, tell everyone it was the punch, so nobody drinks what’s left while you work on it.', false, 'Naming a food before you look at the data can send people the wrong way, and it’s hard to take back. Note it as a lead and check.'], ['lead', 'Thanks. I’ll note the punch and ask everyone what they ate.', true, 'Right. One person’s theory is a lead, not a finding. Asking everyone the same questions keeps your data fair.'], ['ignore', 'Ignore it. Coworkers aren’t investigators, and the punch only tasted odd.', false, 'A theory is still worth writing down as a lead. Ignoring people makes them less willing to talk to you later.']];
function viewMail() {
  const extra = m => {
    if (!m.trap) return '';
    const ch = TRAP.find(o => o[0] === S.dec[m.id]);
    if (ch) return `<div class="note"><span class="eyebrow">You replied</span><br>${esc(ch[1])}</div><div class="note ${ch[2] ? 'good' : 'warn'}">${esc(ch[3])}</div>${ch[2] ? '<div class="row"><button class="btn primary" data-act="open" data-id="forms">Next: write the case definition</button></div>' : '<div class="row"><button class="btn" data-act="retrap">Try a different reply</button></div>'}`;
    return `<fieldset><legend>Reply</legend><div style="display:grid;gap:8px">${TRAP.map(o => `<label class="opt"><input type="radio" name="trap" value="${o[0]}" data-trap="p2" ${S.trapSel.p2 === o[0] ? 'checked' : ''}><span>${esc(o[1])}</span></label>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn primary" data-act="trap" data-id="p2">Send reply</button></div></fieldset>`;
  };
  const mb = IC.Mailbox.html({ ms: mails(), S, extra, esc });
  return win('Mail · Practice', mb.right, hint('mail') + mb.body);
}
function viewForms() {
  const d = S.def; const dis = S.locked ? 'disabled' : '';
  const minSel = `<select id="minAny" data-defnum="minAnyOf" aria-label="How many Counts toward signs a case needs, at least" ${dis}>${[0, 1, 2].map(n => `<option value="${n}" ${d.minAnyOf === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const n = cases().length; const cs = cases();
  const nauseaOnly = cs.some(p => !p.sym.vomiting && !p.sym.diarrhea), late = cs.some(p => p.onset > 12);
  const core = PEOPLE.filter(p => (p.sym.vomiting || p.sym.diarrhea) && p.onset <= 12).length;
  const missed = PEOPLE.filter(p => (p.sym.vomiting || p.sym.diarrhea) && p.onset <= 12 && !isCase(p)).length;
  const good = !nauseaOnly && !late && !missed;
  const why = good ? 'That’s a sensible line: it catches everyone with vomiting or diarrhea soon after lunch, and leaves out two people with only mild nausea and one who got sick the next day.'
    : [missed ? `It misses ${missed} of the ${core} people with vomiting or diarrhea within hours of lunch. A definition that’s too strict loses real cases; try Vomiting and Diarrhea as Counts toward, at least 1.` : '',
       nauseaOnly ? 'It counts people with only nausea, which is common and vague. Leave Nausea out, or make it Counts toward with at least 2.' : '',
       late ? 'It counts someone who got sick more than a day later, too late for a food that makes people sick within hours. Try a 12-hour window.' : ''].filter(Boolean).join(' ');
  const fb = S.locked ? `<div class="note ${good ? 'good' : 'warn'}">Locked. <b class="mono">${n}</b> of the 24 coworkers meet it. ${why}${good ? '' : ' You can change it and lock it again.'}</div>` : '';
  return win('Forms · Case definition', S.locked ? 'locked' : 'draft', hint('forms') + `<div class="wbody">
    <div><span class="eyebrow">Practice · case definition</span><h1 style="font-size:24px;margin-top:4px">Who counts as a case?</h1><p class="muted" style="margin:6px 0 0;max-width:64ch">Person: ate at Friday’s potluck. Place: the office. Time: lunch was at noon.</p></div>
    ${IC.DefRows.html(SIGNS.map(s => s[0]), s => SIGNS.find(x => x[0] === s)[1], d, dis, minSel, 'Signs')}
    <fieldset><legend id="winLbl">Onset within</legend><div class="row"><select id="winH" data-defnum="windowHours" aria-labelledby="winLbl winAfter" ${dis}><option value="0" ${!d.windowHours ? 'selected' : ''}>Choose…</option>${[6, 12, 24, 48].map(h => `<option value="${h}" ${d.windowHours === h ? 'selected' : ''}>${h} hours</option>`).join('')}</select><span class="muted small" id="winAfter">after lunch, Friday 12:00 PM</span></div></fieldset>
    ${fb}<div class="row">${S.locked ? `<button class="btn" data-act="unlock">Change it</button><button class="btn primary" data-act="open" data-id="ll">Next: open the line list</button>` : '<button class="btn primary" data-act="lock">Lock the case definition</button>'}</div></div>`);
}
function sheetCols() {
  return [
    { key: 'id', label: 'ID', cell: p => p.id, freeze: 44 },
    { key: 'name', label: 'Name', cell: p => `${p.last}, ${p.first}`, freeze: 120 },
    { key: 'team', label: 'Team', cell: p => p.team },
    { key: 'age', label: 'Age', cell: p => p.age },
    { key: 'hours', label: 'Hours', title: 'Hours from lunch to first symptom', cell: p => p.onset == null ? '' : p.onset },
    ...SIGNS.map(([k, n, s]) => ({ key: k, label: s, title: n, cell: p => p.sym[k] ? 'Y' : '', cls: p => p.sym[k] ? 'y' : '' })),
    { key: 'case', label: 'Case', cell: p => S.locked ? (isCase(p) ? 'Y' : 'N') : '—', cls: p => isCase(p) ? 'case' : '' },
    ...FOODS.map(([k, n, s]) => ({ key: k, label: s, title: n, yn: true, cell: p => p[k] ? 'Y' : 'N' }))
  ];
}
function viewLL() {
  const cols = sheetCols();
  const L = c => IC.Sheet.letter(cols.findIndex(x => x.key === c));
  const task = !S.locked ? '<div class="note warn" style="margin:12px">Lock a case definition first. The Case column fills in from it.</div>' :
    `<section class="food" style="margin:12px;padding:14px;display:grid;gap:10px"><span class="eyebrow">Your task</span><b>How many cases ate the egg salad sandwiches?</b>
      <p class="small muted" style="margin:0">Type a formula in the fx bar below, then type the answer here.${S.countTries ? ` Case is column ${L('case')} and Egg is column ${L('eggs')}, so try <code>=COUNTIFS(${L('case')}:${L('case')},"Y",${L('eggs')}:${L('eggs')},"Y")</code>.` : ''}</p>
      <div class="row"><label class="small" style="display:flex;flex-direction:column;gap:4px;font-weight:600">Cases who ate egg salad<input type="text" inputmode="numeric" data-bind="count" value="${esc(S.count)}" style="width:120px" ${S.countDone ? 'readonly' : ''}></label>${S.countDone ? '' : '<button class="btn primary" data-act="count" style="align-self:flex-end">Check</button>'}</div>
      ${S.msg.count ? `<div class="note ${S.countDone ? 'good' : 'warn'}">${S.msg.count}</div>` : ''}${S.countDone ? '<div class="row"><button class="btn primary" data-act="open" data-id="graph">Next: the epi curve</button></div>' : ''}</section>`;
  const sheet = IC.Sheet.html({ cols, rows: PEOPLE, st: S.ll, rowId: p => p.id, rowName: p => `${p.first} ${p.last}`, countLine: rows => `Case = Y: <b>${S.locked ? rows.filter(isCase).length : '—'}</b>`, legend: '<div class="small muted" style="padding:8px 14px">Lunch: Friday 12:00 PM. V vomiting · D diarrhea · N nausea · Cr cramps · F fever. Hours = hours from lunch to the first symptom.</div>' });
  return win('Line list · potluck_linelist', '24 people', hint('ll') + task + sheet);
}
function viewGraph() {
  if (!S.locked) return win('Epi curve', '', hint('graph') + '<div class="wbody"><div class="locked">Lock a case definition first. The curve plots your cases.</div></div>');
  const bins = [1, 2, 6]; const b = S.bin;
  const pick = `<div class="row" role="group" aria-label="Bin width">${bins.map(w => `<button class="btn sm ${b === w ? 'primary' : ''}" data-act="bin" data-w="${w}" aria-pressed="${b === w}">${w} h</button>`).join('')}</div>`;
  let chart = '<div class="locked">Pick a bin width to plot your cases.</div>';
  if (b) {
    const n = Math.ceil(12 / b); const counts = Array(n).fill(0); cases().forEach(p => { const i = Math.floor(p.onset / b); if (i < n) counts[i]++; });
    const max = Math.max(...counts, 1); const H = 220;
    chart = `<div style="display:flex;gap:8px"><div style="flex:1;min-width:0"><div role="img" aria-label="Epidemic curve in ${b}-hour bins: ${counts.map((c, i) => `${i * b} to ${(i + 1) * b} h: ${c}`).join('; ')}" style="height:${H}px;display:flex;align-items:flex-end;gap:2px;border-left:2px solid var(--fg);border-bottom:2px solid var(--fg)">${counts.map(c => `<div style="flex:1 1 0;height:${c / max * 100}%;background:var(--accent)" title="${c}"></div>`).join('')}</div><div style="display:flex;gap:2px" aria-hidden="true">${counts.map((c, i) => `<span class="mono small" style="flex:1 1 0;text-align:left">${i * b}</span>`).join('')}</div><div class="small muted">Hours after lunch · ${cases().length} cases</div></div></div>`;
  }
  const fb = S.msg.curve ? `<div class="note ${S.curveDone ? 'good' : 'warn'}">${S.msg.curve}</div>` : '';
  const read = b ? `<fieldset><legend>What shape is it?</legend><div style="display:grid;gap:8px">${[['propagated', 'Person to person: waves of cases, one incubation period apart'], ['point', 'Point source: everyone was exposed at about the same time'], ['continuous', 'Continuous source: the exposure went on for days']].map(([v, t]) => `<label class="opt"><input type="radio" name="shape" value="${v}" data-bind="shape" ${S.shape === v ? 'checked' : ''} ${S.curveDone ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>${S.curveDone ? '' : '<div class="row" style="margin-top:10px"><button class="btn primary" data-act="curve">Check my reading</button></div>'}</fieldset>` : '';
  return win('Epi curve · from your line list', b ? b + '-hour bins' : '', hint('graph') + `<div class="wbody"><div><span class="eyebrow">Describe</span><h1 style="font-size:24px;margin-top:4px">When did people get sick?</h1></div>${pick}${chart}${read}${fb}${S.curveDone ? '<div class="row"><button class="btn primary" data-act="open" data-id="tables">Next: the attack rate table</button></div>' : ''}</div>`);
}
const f1 = x => isFinite(x) ? x.toFixed(1) : 'not defined';
function viewTables() {
  if (!S.locked) return win('Attack rate table', '', hint('tables') + '<div class="wbody"><div class="locked">Lock a case definition first.</div></div>');
  const rows = FOODS.map(([k, n]) => { const r = arFor(k); const hide = k === 'eggs' && !S.tabDone; return `<tr><th scope="row" style="text-align:left">${n}</th><td class="mono">${r.a} of ${r.n1}</td><td class="mono">${hide ? '?' : f1(r.ar1)}</td><td class="mono">${r.c} of ${r.n0}</td><td class="mono">${f1(r.ar0)}</td></tr>`; }).join('');
  const e = arFor('eggs');
  const fb = S.msg.tab ? `<div class="note ${S.tabDone ? 'good' : 'warn'}">${S.msg.tab}</div>` : '';
  const done = S.tabDone ? `<div class="note good"><b>Practice done.</b> You read your messages, wrote a definition, used a formula, read a curve and found the food. ${back ? `Now head back to ${esc(backName)}. The real case works the same way, with a clock and a score.` : 'Pick a case to start the real thing.'}</div><div class="row"><a class="btn primary" href="${esc(backHref)}">${back ? 'Back to ' + esc(backName) : 'Go to the case list'}</a><button class="btn" data-act="restart">Practice again</button></div>` : '';
  return win('Attack rate table · built from your line list', '', hint('tables') + `<div class="wbody">
    <div><span class="eyebrow">Find the food</span><h1 style="font-size:24px;margin-top:4px">Which food made people sick?</h1></div>
    <div style="overflow-x:auto" tabindex="0" role="region" aria-label="Attack rate table"><table class="lab"><thead><tr><th>Food</th><th>Ate it: cases</th><th>AR %</th><th>Didn’t: cases</th><th>AR %</th></tr></thead><tbody>${rows}</tbody></table></div>
    <section class="food" style="padding:14px;display:grid;gap:10px"><b>Work the egg salad row by hand</b><p class="small muted" style="margin:0">${e.a} of the ${e.n1} people who ate egg salad are cases. Attack rate = cases ÷ everyone who ate it × 100.</p>
      <div class="row"><label class="small" style="display:flex;flex-direction:column;gap:4px;font-weight:600">Attack rate, ate egg salad (%)<input type="text" inputmode="decimal" data-bind="ar" value="${esc(S.ar)}" style="width:140px" ${S.tabDone ? 'readonly' : ''}></label>
      <label class="small" style="display:flex;flex-direction:column;gap:4px;font-weight:600">Most likely food<select data-bind="vehicle" ${S.tabDone ? 'disabled' : ''}><option value="">Choose…</option>${FOODS.map(([k, n]) => `<option value="${k}" ${S.vehicle === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${S.tabDone ? '' : '<div class="row"><button class="btn primary" data-act="tab">Check</button></div>'}</section>${fb}${done}</div>`);
}
const VIEWS = { mail: viewMail, forms: viewForms, ll: viewLL, graph: viewGraph, tables: viewTables };

/* ---------- frame ---------- */
function renderBar() {
  const u = mails().filter(m => !S.read[m.id]).length;
  $('bar').innerHTML = APPS.map(([id, label, glyph, col]) => `<button class="app" data-act="open" data-id="${id}" ${S.app === id ? 'aria-current="page"' : ''}><span class="ic" style="background:${col}" aria-hidden="true">${glyph}</span>${label}${id === 'mail' && u ? `<span class="badge">${u}</span>` : ''}</button>`).join('') +
    `<div class="tray"><a class="trayb" href="${esc(backHref)}" style="display:inline-flex;align-items:center;text-decoration:none">Leave practice</a><button class="trayb" data-act="theme" aria-label="Switch light or dark">Light/dark</button></div>`;
}
function renderSide() {
  const ts = steps(); const first = ts.findIndex(t => !t[1]); const done = ts.filter(t => t[1]).length;
  $('side').innerHTML = `<div class="clockcard"><span class="eyebrow">Practice</span><span class="eyebrow">${done} of ${ts.length}</span><span class="big">No clock today</span><span class="muted small" style="grid-column:1 / -1">Not scored. Take your time.</span></div>` +
    `<div class="notepad"><h2>Potluck</h2><ul>${ts.map((t, i) => `<li class="${t[1] ? 'done' : i === first ? 'now' : ''}"${t[1] ? '' : ` data-app="${t[2]}"`}>${t[1] ? esc(t[0]) : `<button class="npgo" data-act="open" data-id="${t[2]}">${esc(t[0])}</button>`}</li>`).join('')}</ul></div>` +
    `<button class="btn sm" data-act="restart" style="align-self:flex-start;background:transparent;color:var(--bar-fg);border-color:rgba(255,255,255,.25)">Start the practice over</button>`;
  IC.Who.mobile($('side'));
}
let lastApp = null;
function render() {
  const a = document.activeElement; const keep = a && a.dataset && (a.dataset.sh || a.dataset.bind || a.dataset.def) ? (a.dataset.sh ? `[data-sh="${a.dataset.sh}"]` : a.dataset.bind ? `[data-bind="${a.dataset.bind}"]` : `[data-def="${a.dataset.def}"][value="${CSS.escape(a.value)}"]`) : null;
  $('win').innerHTML = (VIEWS[S.app] || viewMail)();
  renderBar(); renderSide(); IC.Stack($('win')); save();
  if (lastApp !== null && lastApp !== S.app) { const t = $('win').querySelector('.wtitle'); if (t) t.focus({ preventScroll: true }); }
  else if (keep) { const el = $('win').querySelector(keep); if (el) el.focus({ preventScroll: true }); }
  lastApp = S.app;
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return; const a = el.dataset.act, id = el.dataset.id;
  if (a === 'open') { S.app = id; render(); $('win').scrollIntoView({ block: 'start' }); return; }
  if (a === 'mail') { S.app = 'mail'; S.mailOpen = id; S.mailView = 'read'; render(); if (IC.Mailbox.phone()) $('win').scrollIntoView({ block: 'start' }); return; }
  if (a === 'inbox') { S.mailView = 'list'; render(); return; }
  if (a === 'mailtab') { S.mailTab = el.dataset.v; render(); return; }
  if (a === 'theme') { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; return; }
  if (a === 'trap') { if (!S.trapSel.p2) { toast('Pick a reply first.'); return; } S.dec.p2 = S.trapSel.p2; render(); return; }
  if (a === 'retrap') { delete S.dec.p2; S.trapSel = {}; render(); return; }
  if (a === 'lock') { const d = S.def; if (!d.required.length && !d.anyOf.length) { toast('Mark at least one sign as Must have or Counts toward.'); return; } if (!d.windowHours) { toast('Choose how soon after lunch the illness has to start.'); return; } S.locked = true; render(); return; }
  if (a === 'unlock') { S.locked = false; S.countDone = false; S.curveDone = false; S.tabDone = false; S.msg = {}; render(); return; }
  if (a === 'count') {
    const truth = PEOPLE.filter(p => isCase(p) && p.eggs).length; const v = Number(String(S.count).trim());
    if (v === truth) { S.countDone = true; S.msg.count = `Right: ${truth}. A formula like COUNTIFS saves you counting rows by eye, and it updates if the list changes.`; }
    else { S.countTries++; S.msg.count = 'Not quite. Check that your formula looks at the Case column and the Egg column, both equal to "Y".'; }
    render(); return;
  }
  if (a === 'bin') { S.bin = +el.dataset.w; render(); return; }
  if (a === 'curve') {
    if (!S.shape) { toast('Pick a shape first.'); return; }
    const goodBin = S.bin === 1;
    if (S.shape === 'point') { S.curveDone = true; S.msg.curve = `Right: one sharp peak a few hours after lunch, so one shared exposure.${goodBin ? ' One-hour bins suit an illness that starts within hours.' : ' Try 1-hour bins too: with an illness that starts within hours, wide bins squash the whole outbreak into one bar.'}`; }
    else S.msg.curve = 'Look again: every case began within a few hours of the same lunch, in one peak. That’s what a single shared exposure looks like.';
    render(); return;
  }
  if (a === 'tab') {
    const e = arFor('eggs'); const v = Number(String(S.ar).replace('%', '').trim()); const okAR = Math.abs(v - e.ar1) <= 0.15;
    if (okAR && S.vehicle === 'eggs') { S.tabDone = true; S.msg.tab = `Right: ${f1(e.ar1)}% of the people who ate egg salad got sick, against ${f1(e.ar0)}% of those who didn’t. No other food comes close.`; }
    else { S.tabTries++; S.msg.tab = !okAR ? `Check the attack rate: ${e.a} cases ÷ ${e.n1} people who ate it × 100.` : 'Compare the two attack rates for each food. The vehicle is the food where eating it raises the attack rate the most.'; }
    render(); return;
  }
  if (a === 'restart') { if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Tap again to start over'; return; } S = fresh(); render(); toast('Practice reset.'); return; }
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset.bind && t.type !== 'radio') { S[t.dataset.bind] = t.value; save(); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (IC.DefRows.change(t, S.def)) { render(); return; }
  if (t.dataset.defnum) { S.def[t.dataset.defnum] = Number(t.value); save(); return; }
  if (t.dataset.trap) { S.trapSel[t.dataset.trap] = t.value; save(); return; }
  if (t.dataset.bind && (t.type === 'radio' || t.tagName === 'SELECT')) { S[t.dataset.bind] = t.value; save(); return; }
});
IC.Sheet.bind(() => S && S.ll, render, save);
render();
})();
