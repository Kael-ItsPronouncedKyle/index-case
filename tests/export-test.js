// Local check of the score export in both cases, all four levels. Chrome only, nothing online.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'), path = require('path');
const ROOT = '/mnt/project-files/index-case/on-the-job';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const AXE = fs.readFileSync(path.join(__dirname, 'node_modules/axe-core/axe.min.js'), 'utf8');
const CHROME = '/root/.cache/puppeteer/chrome/linux-157.0.8103.50/chrome-linux64/chrome';
const wrap = f => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${fs.readFileSync(f, 'utf8')}</body></html>`;
const PAGES = { banquet: wrap(path.join(ROOT, 'banquet.html')), hotel: wrap(path.join(ROOT, 'hotel/hotel.html')) };
const KEYS = { banquet: 'ic-banquet-onthejob-v1', hotel: 'ic-hotel-onthejob-v1' };
const LEVELS = ['ug', 'mph', 'mha', 'epi'];

function parseCSV(t) {
  t = t.replace(/^﻿/, ''); const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\r') {} else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

// Inject a finished run's state (what the game would hold after a full playthrough), then reload to the debrief.
const injectBanquet = lvl => {
  const KEY = 'ic-banquet-onthejob-v1'; const S = JSON.parse(localStorage.getItem(KEY));
  const at = (d, h, m) => d * 1440 + h * 60 + m;
  const D = IC.buildBanquet(S.seed);
  S.def = JSON.parse(JSON.stringify(IC.STANDARD_DEF)); S.defApplied = true; S.defStats = IC.applyDefinition(D.people.slice(), S.def); S.defLockedAt = at(1, 11, 10);
  S.call = { step: 3, open: lvl !== 'mph', garcia: true }; S.garciaAdded = true;
  S.curve = { bin: 6, shape: 'point', median: '30', readDone: true, msg: '' };
  S.labSeen = true; if (lvl === 'epi') S.chased = true;
  S.tab = { lo: lvl === 'ug' ? '' : '0.98', hi: lvl === 'ug' ? '' : '2.85', ar1: '40', ar0: '24', rr: '1.67', tries: 2, done: true, msg: '', vehicle: 'potato', excl: { potato: true, slaw: true }, read: true, rmsg: '' };
  S.strat = { by: lvl === 'epi' ? 'potato' : '', byOk: true, byWrong: lvl === 'epi' ? 1 : 0, bymsg: '', rr1: '1.0', rr0: '1.1', mh: lvl === 'ug' ? '' : '1.02', interp: 'notind', tries: 1, tablesOk: true, done: true, msg: '' };
  S.brief = { recs: { leftovers: true, handlers: true, concession: true, abx: lvl === 'ug' }, budget: lvl === 'mha' ? { inspect: true, lab: true, handlers: true, notice: true } : {},
    text: '=1+1, "quoted", and a\nsecond line', bottom: 'Potato salad was the vehicle. No home-made dishes at Saturday’s concession stand.',
    limits: lvl === 'epi' ? 'Non-response among sick families would push the risk ratio up; recall two days later could misclassify exposure.' : '', sent: true, sentAt: at(2, 10, 45), push: lvl === 'ug' ? 'b' : 'a', done: true };
  S.dec = { theory: 'log', list: 'all', lab: 'target', nonresp: 'chase', reporter: 'holding', dup: 'secondary', privacy: lvl === 'mha' ? 'share' : 'advice', wait: 'act', colleague: 'hold' };
  S.clock = at(2, 16, 30); S.delay = 0;
  Object.assign(S.pts, { def: 20, curve: 10, shape: 5, median: 5, hand: 5, vehicle: 5, excl: 5, strat: 10, interp: 10, open: 3, garcia: 3, recs: 4.5, bottom: 2, push: 6, late: 0, budget: 16, lim: 15 });
  S.app = 'debrief'; S.scored = false; S.read.m9 = true;
  localStorage.setItem(KEY, JSON.stringify(S));
};
const injectHotel = lvl => {
  const KEY = 'ic-hotel-onthejob-v1'; const S = JSON.parse(localStorage.getItem(KEY));
  const at = (d, h, m) => d * 1440 + h * 60 + m;
  const D = IC.buildHotel(S.seed);
  S.def = JSON.parse(JSON.stringify(IC.HOTEL_DEF)); S.defApplied = true; S.defStats = IC.applyHotelDef(D.reports.slice(), S.def); S.defLockedAt = at(1, 11, 10);
  S.call = { step: 3, open: true, others: lvl !== 'ug' }; S.outAdded = lvl !== 'ug';
  S.curve = { bin: 1, shape: 'continuous', meaning: lvl === 'mph' ? 'over' : 'ongoing', readDone: true, msg: '' };
  S.env = { sites: { spa: true, pool: true, fountain: true, showers: true, tower: true }, sent: true, sentAt: at(1, 15, 0), read: 'consistent', done: true, msg: '' };
  S.labSeen = true;
  S.tab = { or: '4.3', lo: lvl === 'ug' ? '' : '1.4', hi: lvl === 'ug' ? '' : '13', pc: lvl === 'ug' ? '62' : '', pk: lvl === 'ug' ? '19' : '', tries: 1, done: true, msg: '', vehicle: 'spa', excl: { spa: true, pool: true }, mean: 'odds', read: true, rmsg: '' };
  S.strat = { by: 'spa', byOk: true, byWrong: 0, bymsg: '', or1: '0.9', or0: '0.8', mh: lvl === 'ug' ? '' : '0.9', interp: 'notind', tries: 1, tablesOk: true, done: true, msg: '' };
  S.match = lvl === 'epi' ? { mh: '22', interp: 'toward1', tries: 1, ok: true, done: true, msg: '' } : S.match;
  S.brief = { recs: { spa: true, notify: true, clinicians: true, wmp: lvl !== 'ug', boil: lvl === 'ug' }, budget: lvl === 'mha' ? { inspect: true, lab: true } : {},
    text: '@admin note', bottom: 'Close and drain the spa now and keep it closed until it is cleaned and retested.',
    limits: lvl === 'epi' ? 'Controls were matched on week, so the crude odds ratio is biased toward 1; proxy interviews and recall weeks later.' : '', sent: true, sentAt: at(3, 10, 30), push: 'a', done: true };
  S.dec = { theory: 'log', list: 'companions', lab: 'culture', reporter: 'holding', dup: 'match', privacy: lvl === 'mha' ? 'share' : 'notice', wait: 'close', colleague: 'hold' };
  S.clock = at(3, 16, 30); S.delay = 0;
  Object.assign(S.pts, { def: 20, curve: 10, shape: 5, meaning: 5, hand: 10, vehicle: 5, excl: 3, mean: 3, strat: 10, interp: 10, match: 10, matchInterp: 10, env: 10, envRead: 10, open: 3, others: 3, recs: 6, bottom: 2, push: 6, late: 0, budget: 14, lim: 15 });
  S.app = 'debrief'; S.scored = false; S.read.m9 = true;
  localStorage.setItem(KEY, JSON.stringify(S));
};

const problems = []; const fail = m => { problems.push(m); console.log('FAIL', m); };
async function open(browser, kase, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1366, height: 900 }, acceptDownloads: true, colorScheme: opts.dark ? 'dark' : 'light', isMobile: !!opts.mobile, hasTouch: !!opts.mobile });
  if (opts.capability) await ctx.addInitScript(() => { window.claude = { use: async n => n === 'downloads' ? Object.freeze({ save: async ({ filename, data }) => { window.__saved = { filename, data: typeof data === 'string' ? data : '[non-string]' }; return { status: 'saved' }; } }) : null }; });
  await ctx.route('http://local.test/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PAGES[kase] }));
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('http://local.test/' + kase);
  return { ctx, page, errs };
}
async function finishRun(page, kase, lvl) {
  await page.click(`[data-act="level"][data-v="${lvl}"]`);
  const st = await page.evaluate(k => JSON.parse(localStorage.getItem(k)).startedAt, KEYS[kase]);
  if (!st) fail(`${kase}/${lvl}: startedAt not set on level click`);
  await page.evaluate(kase === 'banquet' ? injectBanquet : injectHotel, lvl);
  await page.reload();
  await page.waitForSelector('[data-act="exportcsv"]');
}
async function axeScan(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => { const res = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }); return res.violations.map(v => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')}`); });
  r.forEach(v => fail(`axe ${label}: ${v}`));
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 1) fail(`${label}: page scrolls sideways by ${over}px`);
  return r.length;
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME });
  const headers = {}; const sample = {};
  for (const kase of ['banquet', 'hotel']) {
    for (const lvl of LEVELS) {
      const { ctx, page, errs } = await open(browser, kase);
      await finishRun(page, kase, lvl);
      const score = await page.$eval('.mono[style*="font-size:36px"]', e => e.textContent.trim());
      // 1) name required
      await page.click('[data-act="exportcsv"]');
      const msg = await page.$eval('#icx-status', e => e.textContent);
      if (!/name or student ID/.test(msg)) fail(`${kase}/${lvl}: no prompt for a name (${msg})`);
      const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
      if (focused !== 'ic-student') fail(`${kase}/${lvl}: focus not moved to name field (${focused})`);
      // 2) plain browser download (no claude.ai viewer)
      await page.fill('#ic-student', 'Test Student 01');
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click('[data-act="exportcsv"]')]);
      const file = path.join(OUT, `${kase}-${lvl}-${dl.suggestedFilename()}`); await dl.saveAs(file);
      const raw = fs.readFileSync(file, 'utf8');
      if (!raw.startsWith('﻿')) fail(`${kase}/${lvl}: no BOM`);
      const rows = parseCSV(raw);
      headers[kase + '/' + lvl] = rows[0];
      if (rows.length !== 2) fail(`${kase}/${lvl}: expected 1 data row, got ${rows.length - 1}`);
      const r = Object.fromEntries(rows[0].map((h, i) => [h, rows[1][i]]));
      sample[kase + '/' + lvl] = r;
      if (r['Score (of 100)'] !== score) fail(`${kase}/${lvl}: CSV score ${r['Score (of 100)']} vs screen ${score}`);
      if (r['Student name or ID'] !== 'Test Student 01') fail(`${kase}/${lvl}: student missing`);
      if (r['Level code'] !== lvl) fail(`${kase}/${lvl}: level ${r['Level code']}`);
      if (!r['Minutes played'] && r['Minutes played'] !== '0') fail(`${kase}/${lvl}: minutes blank`);
      const blankCore = ['Case', 'Started (UTC)', 'Finished (UTC)', 'Case definition (of 20)', 'Field judgment (of 20)', 'Case definition: must have', 'Source picked', 'Recommendations made', 'Bottom line (student’s words)', 'Reply to health officer pushback', 'Theory caller: reply', 'Review notes'].filter(h => !r[h]);
      if (blankCore.length) fail(`${kase}/${lvl}: blank core columns ${blankCore.join(', ')}`);
      if (lvl === 'mha' && (!r['Resources, MHA budget (of 20)'] || !r['Budget total ($, made-up figures)'])) fail(`${kase}/${lvl}: MHA budget columns blank`);
      if (lvl !== 'mha' && r['Resources, MHA budget (of 20)']) fail(`${kase}/${lvl}: budget column filled outside MHA`);
      if (lvl === 'epi' && (!r['Limitations (of 20)'] || !r['Limitations (student’s words)'])) fail(`${kase}/${lvl}: epi limitations blank`);
      if (lvl === 'mha' && r['Capped at 69 for a confidentiality breach'] !== 'yes') fail(`${kase}/${lvl}: breach cap not flagged`);
      if (kase === 'hotel' && lvl === 'epi' && !r['Matched analysis conclusion']) fail('hotel/epi: matched columns blank');
      if (kase === 'hotel' && !r['Environmental samples ordered']) fail(`hotel/${lvl}: env blank`);
      if (kase === 'banquet' && r['Other notes to the health officer'] !== "'=1+1, \"quoted\", and a\nsecond line") fail(`banquet/${lvl}: formula guard / quoting wrong: ${JSON.stringify(r['Other notes to the health officer'])}`);
      if (kase === 'hotel' && r['Other notes to the health officer'] !== "'@admin note") fail(`hotel/${lvl}: @ guard wrong ${JSON.stringify(r['Other notes to the health officer'])}`);
      // 3) text fallback
      await page.click('[data-act="exporttext"]');
      const ta = await page.$eval('#icx-text', e => e.value);
      if (ta.replace(/\r/g, '') !== raw.replace(/^\uFEFF/, '').replace(/\r/g, '')) fail(`${kase}/${lvl}: text view differs from file`);
      if (errs.length) fail(`${kase}/${lvl}: script errors ${errs.join(' / ')}`);
      console.log(`${kase}/${lvl}: score ${score}, ${rows[0].length} columns, file ${dl.suggestedFilename()}`);
      await ctx.close();
    }
  }
  // all files share one header
  const hs = Object.values(headers).map(h => JSON.stringify(h)); if (new Set(hs).size !== 1) fail('headers differ between files');

  // 4) claude.ai downloads capability path + a second run + an older score-only run (Banquet) and an older-format run (Hotel)
  for (const kase of ['banquet', 'hotel']) {
    const { ctx, page, errs } = await open(browser, kase, { capability: true });
    if (kase === 'banquet') await page.evaluate(() => localStorage.setItem('ic-banquet-onthejob-v1-attempts', JSON.stringify({ mph: [77] })));
    await page.reload();
    await finishRun(page, kase, 'mph');
    if (kase === 'hotel') { // turn the stored record into the older v1 shape (no truth block) to check it still exports
      await page.evaluate(() => { const k = 'ic-hotel-onthejob-v1-attempts'; const a = JSON.parse(localStorage.getItem(k)); a.mph.forEach(r => { r.formatVersion = 1; delete r.truth; }); localStorage.setItem(k, JSON.stringify(a)); });
    }
    await page.click('[data-act="replay"]');
    await page.waitForSelector('[data-act="level"]');
    const startPanel = await page.$('[data-act="exportcsv"]'); if (!startPanel) fail(`${kase}: no export panel on the start screen`);
    await finishRun(page, kase, 'mph');
    await page.fill('#ic-student', 'Ana Ruiz');
    await page.click('[data-act="exportcsv"]');
    await page.waitForFunction(() => window.__saved, null, { timeout: 15000 });
    const saved = await page.evaluate(() => window.__saved);
    const msg = await page.$eval('#icx-status', e => e.textContent);
    if (!/^Saved/.test(msg)) fail(`${kase}: capability path message "${msg}"`);
    const rows = parseCSV(saved.data);
    const H = rows[0]; const col = h => H.indexOf(h);
    const expectRows = kase === 'banquet' ? 3 : 2;
    if (rows.length - 1 !== expectRows) fail(`${kase}: capability CSV has ${rows.length - 1} rows, expected ${expectRows}`);
    const atts = rows.slice(1).map(r => r[col('Attempt at this level')] + '/' + r[col('First attempt at this level')]);
    console.log(`${kase} capability: ${saved.filename}, rows ${rows.length - 1}, attempts ${atts.join(' ')}, notes[0]: ${rows[1][col('Review notes')].slice(0, 60)}`);
    if (atts[0] !== '1/yes' || atts[1] !== '2/no') fail(`${kase}: attempt numbering ${atts}`);
    if (JSON.stringify(H) !== hs[0]) fail(`${kase}: capability header differs`);
    if (errs.length) fail(`${kase} capability: script errors ${errs.join(' / ')}`);
    fs.writeFileSync(path.join(OUT, `${kase}-capability.csv`), saved.data);
    await ctx.close();
  }

  // 5) sizes, light and dark, axe on the debrief and on the start screen with the panel
  const sizes = [['desktop', { width: 1366, height: 900 }], ['tablet', { width: 768, height: 1024 }], ['phone390', { width: 390, height: 844 }, true], ['phone320', { width: 320, height: 640 }, true]];
  for (const kase of ['banquet', 'hotel']) for (const [nm, vp, mobile] of sizes) for (const dark of [false, true]) {
    const { ctx, page, errs } = await open(browser, kase, { viewport: vp, mobile, dark });
    await finishRun(page, kase, nm === 'phone390' ? 'epi' : 'mha');
    await page.fill('#ic-student', 'Test');
    await page.click('[data-act="exporttext"]');
    await axeScan(page, `${kase} debrief ${nm}${dark ? ' dark' : ''}`);
    const btn = await page.$eval('[data-act="exportcsv"]', e => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, right: r.right, vw: innerWidth }; });
    if (btn.h < 24 || btn.right > btn.vw + 1) fail(`${kase} ${nm}: download button size/position ${JSON.stringify(btn)}`);
    if (nm === 'phone390' && !dark) await page.screenshot({ path: path.join(OUT, `${kase}-debrief-390.png`), fullPage: true });
    await page.click('[data-act="replay"]'); await page.waitForSelector('[data-act="level"]');
    await axeScan(page, `${kase} start ${nm}${dark ? ' dark' : ''}`);
    if (nm === 'phone320' && !dark) await page.screenshot({ path: path.join(OUT, `${kase}-start-320.png`), fullPage: true });
    if (errs.length) fail(`${kase} ${nm}: script errors ${errs.join(' / ')}`);
    await ctx.close();
  }
  // 6) keyboard: tab from name field reaches the download button, Enter triggers it, focus stays
  {
    const { ctx, page } = await open(browser, 'banquet');
    await finishRun(page, 'banquet', 'mph');
    await page.focus('#ic-student'); await page.keyboard.type('Kim');
    await page.keyboard.press('Tab');
    const f1 = await page.evaluate(() => document.activeElement.dataset.act);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.keyboard.press('Enter')]);
    const f2 = await page.evaluate(() => document.activeElement.dataset.act);
    if (f1 !== 'exportcsv' || f2 !== 'exportcsv' || !dl) fail(`keyboard: focus ${f1} -> ${f2}`);
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'sample-rows.json'), JSON.stringify(sample, null, 1));
  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nALL CHECKS PASSED');
})().catch(e => { console.error(e); process.exit(1); });
