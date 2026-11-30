// Index Case checks. Plays every case at every level through the page's own controls (good and sloppy
// students), on fresh random datasets each time, then checks the CSV export, the link settings, the
// picker and the instructor page. Usage: node tests/run.js [runs per case/level/profile, default 2]
const { open } = require('./harness');
const PLAY = { banquet: require('./play-banquet').play, hotel: require('./play-hotel').play, mainstreet: require('./play-mainstreet').play };
const instructorTest = require('./instructor-test');
const N = +process.argv[2] || 2;
const LEVELS = ['ug', 'mph', 'mha', 'epi'];
const problems = []; const fail = m => { problems.push(m); console.log('FAIL', m); };
const BAD_TEXT = /\b(NaN|undefined|Infinity|null)\b|\[object/;

function parseCSV(t) {
  t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) { const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\r') {} else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

(async () => {
  const headers = new Set(); const csvs = []; const seeds = new Set(); let runs = 0;
  for (const kase of Object.keys(PLAY)) for (const lv of LEVELS) for (const profile of ['good', 'sloppy']) for (let i = 0; i < N; i++) {
    const tag = `${kase}/${lv}/${profile}#${i}`;
    let r;
    try { r = PLAY[kase](lv, { profile }); } catch (e) { fail(`${tag}: ${e.message.slice(0, 200)}`); continue; }
    runs++;
    const { g } = r; seeds.add(r.S.seed);
    if (g.errors.length) fail(`${tag}: script errors ${g.errors.slice(0, 2).join(' / ')}`);
    if (r.score == null) fail(`${tag}: no score`);
    if (profile === 'good' && r.score < 95) fail(`${tag}: a careful run scored only ${r.score}`);
    if (profile === 'sloppy' && r.score > 40) fail(`${tag}: a careless run scored ${r.score}`);
    // parts scored 0 are never folded away
    const zeros = g.qa('#win .skill').filter(x => /(^|\D)0\/20\s*$/.test(x.textContent.trim())).length;
    const shown = (g.q('#win .wbody ul') || { children: [] }).children.length;
    if (shown < Math.min(zeros, 99)) fail(`${tag}: ${zeros} parts scored 0 but only ${shown} notes shown before the fold`);
    const txt = g.d.getElementById('win').textContent;
    const bad = txt.match(new RegExp('.{0,50}' + BAD_TEXT.source + '.{0,30}'));
    if (bad) fail(`${tag}: odd text in the review: "${bad[0]}"`);
    // exit survey, then the CSV the student downloads
    if (!g.q('[data-act="pilotsave"]')) fail(`${tag}: no exit survey on the review`);
    else {
      g.check('input[name="pilot-diff"][value="4"]'); g.select('#pilot-stuck', g.qa('#pilot-stuck option')[2].value); g.type('#pilot-comment', '=SUM(A1) the calculator was hard to find');
      g.act('pilotsave');
      if (!/Thanks for the feedback/.test(g.text())) fail(`${tag}: survey didn’t save`);
    }
    const csv = g.w.IC.Export.csv(g.w.ICExport.rows(), 'Student ' + kase + ' ' + lv + ' ' + profile + ' ' + i);
    const rows = parseCSV(csv); headers.add(JSON.stringify(rows[0]));
    const H = rows[0]; const last = rows[rows.length - 1]; const get = h => last[H.indexOf(h)];
    if (get('Score (of 100)') !== String(r.score)) fail(`${tag}: CSV score ${get('Score (of 100)')} vs ${r.score}`);
    if (get('Exit survey: how hard (1 easy to 5 very hard)') !== '4') fail(`${tag}: survey answer missing from CSV`);
    if (!/^'=SUM/.test(get('Exit survey: confusing or broken (student’s words)'))) fail(`${tag}: survey comment not guarded against formulas`);
    if (!get('Minutes in each app')) fail(`${tag}: no time per app`);
    if (get('Dataset') !== r.S.seed) fail(`${tag}: dataset column ${get('Dataset')}`);
    csvs.push(csv);
    g.close();
  }
  if (headers.size !== 1) fail(`CSV headers differ between cases (${headers.size} versions)`);
  const width = JSON.parse([...headers][0] || '[]').length;
  console.log(`${runs} playthroughs, ${seeds.size} different datasets, CSV ${width} columns`);
  if (seeds.size < runs * 0.9) fail(`datasets repeat: ${seeds.size} for ${runs} runs`);

  // link settings
  for (const kase of Object.keys(PLAY)) {
    const g = open(kase, '?level=epi&tries=1');
    const cards = g.qa('[data-act="level"]').map(b => b.dataset.v);
    if (cards.join() !== 'epi') fail(`${kase}: ?level=epi shows ${cards.join()}`);
    if (!/Epidemiology major level/.test(g.text())) fail(`${kase}: no note about the set level`);
    g.close();
    const r = PLAY[kase]('epi', { query: '?level=epi&tries=1' });
    if (r.g.has('replay')) fail(`${kase}: replay offered after the one allowed run`);
    const att = r.g.w.localStorage;
    const kept = Object.fromEntries(Object.keys(att).filter(k => /-attempts$|^ic-student-name$/.test(k)).map(k => [k, att.getItem(k)]));
    const g2 = open(kase, '?level=epi&tries=1', { storage: kept });
    const card = g2.q('[data-act="level"][data-v="epi"]');
    if (!card || !card.disabled) fail(`${kase}: start card still open after the allowed run`);
    g2.close(); r.g.close();
    const c1 = open(kase, '?data=class'), c2 = open(kase, '?data=class');
    if (c1.S().seed !== c2.S().seed || !/-2026$/.test(c1.S().seed)) fail(`${kase}: data=class gives ${c1.S().seed} and ${c2.S().seed}`);
    const w1 = open(kase, '?data=sec1'), w2 = open(kase, '?data=sec1');
    if (w1.S().seed !== w2.S().seed) fail(`${kase}: data=sec1 differs`);
    const o1 = open(kase, ''), o2 = open(kase, '');
    if (o1.S().seed === o2.S().seed) fail(`${kase}: two students got the same dataset`);
    const bad = open(kase, '?level=phd&tries=abc&data=<script>');
    if (bad.qa('[data-act="level"]').length !== 4 || bad.errors.length) fail(`${kase}: a malformed link broke the start screen`);
    // a saved run at another level gives way to the link's level
    const saved = open(kase, ''); saved.type('#ic-who', 'Test Student'); saved.act('level', { v: 'ug' }); const st = saved.w.localStorage;
    const moved = open(kase, '?level=mph', { storage: Object.fromEntries(Object.keys(st).map(k => [k, st.getItem(k)])) });
    if (moved.S().level !== null || moved.qa('[data-act="level"]').map(b => b.dataset.v).join() !== 'mph') fail(`${kase}: an in-progress Undergraduate run kept going under a level=mph link`);
    [c1, c2, w1, w2, o1, o2, bad, saved, moved].forEach(x => x.close());
    // shared computer: a name is needed, each name keeps its own run, "Not you?" hands over the computer
    const sh = open(kase, '?level=mph');
    sh.act('level', { v: 'mph' }); if (sh.S().level) fail(`${kase}: started without a name`);
    sh.type('#ic-who', 'Ana Ruiz'); sh.act('level', { v: 'mph' });
    const anaSeed = sh.S().seed; if (sh.S().student !== 'Ana Ruiz') fail(`${kase}: run not tied to the name typed`);
    if (!/Check for confounding/.test(sh.q('#side').textContent)) fail(`${kase}: MPH to-do list still names the confounder`);
    const mn = sh.q('#mnotes'); if (!mn || !/Case clock/.test(mn.textContent) || !/Next:/.test(mn.textContent) || !/due/.test(mn.textContent)) fail(`${kase}: no clock and to-do list for narrow screens`);
    if (!/Playing as Ana Ruiz/.test(sh.q('#side').textContent)) fail(`${kase}: notepad doesn't say who is playing`);
    sh.act('notme'); if (sh.S().level !== null || sh.q('#ic-who').value !== '') fail(`${kase}: "Not you?" didn't hand over the computer`);
    sh.type('#ic-who', 'Ben Cole'); sh.act('level', { v: 'mph' });
    if (sh.S().student !== 'Ben Cole' || sh.S().seed === anaSeed) fail(`${kase}: second student got the first one's run`);
    sh.act('notme'); sh.type('#ic-who', 'Ana Ruiz'); sh.act('level', { v: 'mph' });
    if (sh.S().student !== 'Ana Ruiz' || sh.S().seed !== anaSeed) fail(`${kase}: first student's saved run didn't come back`);
    const st2 = sh.w.localStorage; const again = open(kase, '?level=mph', { storage: Object.fromEntries(Object.keys(st2).map(k => [k, st2.getItem(k)])) });
    if (again.S().student !== 'Ana Ruiz' || again.S().level !== 'mph') fail(`${kase}: reopening the page lost the run`);
    sh.close(); again.close();
    const ug = open(kase, '?level=ug'); ug.type('#ic-who', 'Ana Ruiz'); ug.act('level', { v: 'ug' });
    if (/Check for confounding/.test(ug.q('#side').textContent)) fail(`${kase}: Undergraduate to-do list lost its named confounding step`);
    ug.close();
    // a run saved before names existed (no name in the key) still opens for whoever used that browser
    const legacy = {}; Object.keys(st2).forEach(k => { const m = k.match(/^(.*)-who-ana-ruiz(-attempts)?$/); if (m) legacy[m[1] + (m[2] || '')] = st2.getItem(k); });
    legacy['ic-student-name'] = 'Ana Ruiz';
    const lg = open(kase, '?level=mph', { storage: legacy });
    if (lg.S().level !== 'mph' || lg.S().seed !== anaSeed) fail(`${kase}: a run saved before names existed was lost`);
    lg.close();
  }
  // picker passes the settings on
  const pk = open('picker', '?level=mha&data=class&tries=2');
  const hrefs = pk.qa('a.open').map(a => a.getAttribute('href'));
  if (!hrefs.every(h => /\?level=mha&data=class&tries=2$/.test(h))) fail('picker links: ' + hrefs.join(' '));
  if (pk.q('#link-note').hidden) fail('picker shows no level note');
  pk.close();
  const pk0 = open('picker', ''); if (!pk0.qa('a.open').every(a => !a.getAttribute('href').includes('?'))) fail('plain picker links changed'); pk0.close();

  // practice case
  require('./play-practice').play().forEach(fail);

  // instructor page
  const it = await instructorTest(csvs);
  it.problems.forEach(fail);
  const ig = it.g;
  const expected = new Set(csvs.map(c => { const r = parseCSV(c); return r.slice(1).filter(x => x.length > 1).map(x => x[0] + '|' + x[1]); }).flat());
  if (it.rows !== expected.size) fail(`instructor page shows ${it.rows} rows for ${expected.size} student/case pairs (${it.status})`);
  const flagged = ig.qa('#scores .flag.bad').length; if (flagged) fail(`instructor page flags ${flagged} untouched files`);
  // tampering: raise a score in one file
  const t = parseCSV(csvs[0]); const si = t[0].indexOf('Score (of 100)'); t[1][si] = '100';
  const tampered = '﻿' + t.filter(x => x.length > 1).map(r => r.map(v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v).join(',')).join('\r\n');
  const it2 = await instructorTest([tampered]);
  if (!/Score doesn’t add up/.test(it2.g.text())) fail('instructor page missed an edited score');
  it2.g.close();
  // re-mark a written answer and check the total moves
  const inp = ig.q('#written input[data-ov]');
  if (!inp) fail('no written answers to check');
  else {
    const before = ig.q('#scores tbody td.n b').textContent;
    const v = Number(inp.value); ig.type(inp, String(v >= 10 ? v - 10 : v + 10));
    if (!/re-marked/.test(ig.text())) fail('re-marking left no flag');
    console.log('re-mark changed a score; first row before', before);
  }
  // gradebook from a Canvas-style export
  const names = [...expected].map(k => k.split('|')[0]).slice(0, 3);
  const gbText = 'Student,ID,SIS User ID,SIS Login ID,Section,Quiz 1 (101)\r\n    Points Possible,,,,,10\r\n' + names.map((n, i) => `"${n}",${1000 + i},S${i},s${i}@school.edu,Sec 1,8`).join('\r\n') + '\r\nNobody Here,9999,S9,s9,Sec 1,7\r\n';
  const gb = ig.q('#gb'); Object.defineProperty(gb, 'files', { value: [{ name: 'gb.csv', text: async () => gbText }], configurable: true });
  gb.dispatchEvent(new ig.w.Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 30));
  let saved = null; ig.w.Blob = function (parts) { this.parts = parts; }; ig.w.URL.createObjectURL = b => { saved = b; return 'blob:x'; };
  ig.click('#dl-gb'); await new Promise(r => setTimeout(r, 30));
  if (!saved) fail('no gradebook download'); else {
    const out = parseCSV(saved.parts.join(''));
    if (out[0][out[0].length - 1] !== 'Index Case') fail('gradebook column header ' + out[0].slice(-1));
    if (out[1][out[1].length - 1] !== '100') fail('points possible row not filled');
    const filled = out.slice(2).filter(r => r.length > 5 && r[r.length - 1] !== '').length;
    if (filled !== names.length) fail(`gradebook filled ${filled} of ${names.length} matching students: ${ig.q('#dl-status').textContent}`);
  }
  ig.close();

  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed');
  process.exit(problems.length ? 1 : 0);
})();
