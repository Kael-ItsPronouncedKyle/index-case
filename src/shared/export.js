/* Index Case score export. Shared by every case; load after engine.js and before the case's app.
   Each finished run becomes one CSV row in ONE column layout for all cases, so files from
   different cases (and different students) can be stacked in a spreadsheet and line up.

   How a case plugs in:
     window.ICExport = {
       caseId: 'banquet',
       caseTitle: 'The Banquet',
       rows: () => [ { <column key>: value, ... }, ... ]   // one object per finished run
     };
   Keys are the first entry of each COLUMNS row. Leave a key out (or null) when the case or level
   has no such step; the cell stays blank. Values: string, number, boolean (yes/no) or array (joined with "; ").

   Rule for future versions: columns are APPEND-ONLY. Never rename, reorder or remove one,
   so a file exported today still lines up with one exported next year.
   Everything stays in the browser: nothing is sent anywhere. */
(function (IC) {
'use strict';
const FORMAT = 'index-case-result v5';

const TRAPS = [
  ['theory', 'Theory caller'], ['list', 'Offer of a partial list'], ['lab', 'Lab testing request'],
  ['nonresp', 'Survey non-response'], ['reporter', 'Media request'], ['dup', 'Late or duplicate case report'],
  ['privacy', 'Request to share names'], ['wait', 'Wait for the lab?'], ['colleague', 'Colleague’s crude number']
];

const COLUMNS = [
  ['student', 'Student name or ID'],
  ['caseId', 'Case ID'],
  ['caseCode', 'Case code'],
  ['caseTitle', 'Case'],
  ['design', 'Study design'],
  ['level', 'Level code'],
  ['levelName', 'Level'],
  ['attempt', 'Attempt at this level'],
  ['firstAttempt', 'First attempt at this level'],
  ['seed', 'Dataset'],
  ['startedAt', 'Started (UTC)'],
  ['finishedAt', 'Finished (UTC)'],
  ['minutes', 'Minutes played'],
  ['score', 'Score (of 100)'],
  ['capped', 'Capped at 69 for a confidentiality breach'],
  ['g_casedef', 'Case definition (of 20)'],
  ['g_descriptive', 'Descriptive epidemiology (of 20)'],
  ['g_association', 'Measures of association (of 20)'],
  ['g_confounding', 'Confounding (of 20)'],
  ['g_labenv', 'Lab and environment (of 20)'],
  ['g_communication', 'Interviewing and communication (of 20)'],
  ['g_judgment', 'Field judgment (of 20)'],
  ['g_resources', 'Resources, MHA budget (of 20)'],
  ['g_matched', 'Matched design (of 20)'],
  ['g_limitations', 'Limitations (of 20)'],
  ['def_required', 'Case definition: must have'],
  ['def_anyof', 'Case definition: plus at least'],
  ['def_time', 'Case definition: time window'],
  ['def_sens', 'Case definition sensitivity (%)'],
  ['def_spec', 'Case definition specificity (%)'],
  ['def_revised', 'Revised definition after lab results'],
  ['int_style', 'Interview question'],
  ['int_whoelse', 'Asked who else got sick'],
  ['curve_bin', 'Epi curve bin width'],
  ['curve_shape', 'Epi curve pattern picked'],
  ['curve_shape_ok', 'Epi curve pattern right'],
  ['curve_reading', 'Epi curve reading'],
  ['curve_reading_ok', 'Epi curve reading right'],
  ['measure', 'Measure of association'],
  ['hand_exposure', 'Hand-checked exposure'],
  ['hand_pcts', 'Hand-checked percentages entered'],
  ['hand_ratio', 'Hand-checked ratio entered'],
  ['hand_ratio_true', 'Hand-checked ratio, true value'],
  ['hand_ci', 'Hand-checked 95% CI entered'],
  ['hand_ci_true', 'Hand-checked 95% CI, true value'],
  ['hand_tries', 'Hand-check tries'],
  ['source_picked', 'Source picked'],
  ['source_true', 'Actual source'],
  ['source_ok', 'Source right'],
  ['ci_excl', 'Picked as CI excluding 1'],
  ['ci_excl_true', 'CI excludes 1, true'],
  ['strat_by', 'Stratified by'],
  ['strat_entered', 'Stratum ratios entered'],
  ['mh_entered', 'Adjusted ratio entered (Mantel-Haenszel)'],
  ['mh_true', 'Adjusted ratio, true value'],
  ['conf_answer', 'Confounding conclusion'],
  ['conf_ok', 'Confounding conclusion right'],
  ['match_entered', 'Matched analysis: adjusted ratio entered'],
  ['match_true', 'Matched analysis: true value'],
  ['match_answer', 'Matched analysis conclusion'],
  ['match_ok', 'Matched analysis conclusion right'],
  ['env_sites', 'Environmental samples ordered'],
  ['env_reading', 'Environmental results reading'],
  ['env_reading_ok', 'Environmental reading right'],
  ['recs', 'Recommendations made'],
  ['recs_missed', 'Key recommendations missed'],
  ['recs_harmful', 'Wrong or harmful recommendations'],
  ['budget_items', 'Budget items funded'],
  ['budget_total', 'Budget total ($, made-up figures)'],
  ['bottom_line', 'Bottom line (student’s words)'],
  ['limitations', 'Limitations (student’s words)'],
  ['other_notes', 'Other notes to the health officer'],
  ['brief_sent', 'Briefing sent (game clock)'],
  ['brief_late', 'Briefing late'],
  ['pushback', 'Reply to health officer pushback']
].concat(TRAPS.reduce((a, [k, n]) => a.concat([['trap_' + k, n + ': reply'], ['trap_' + k + '_pts', n + ': points (of 2)']]), []))
 .concat([
  ['review_notes', 'Review notes'],
  ['format', 'Export format'],
  // added in v3 (Case 03, Main Street): recognizing an outbreak that may be deliberate. Blank for other cases.
  ['g_deliberate', 'Recognizing a deliberate event (of 20)'],
  ['le_called', 'Called law enforcement'],
  ['le_call_time', 'Law enforcement call (game clock)'],
  ['le_call_evidence', 'Evidence in hand at the call'],
  ['le_call_timing', 'Law enforcement call timing'],
  ['le_call_message', 'What the student told law enforcement'],
  ['verdict', 'Natural or deliberate: student’s call'],
  ['verdict_ok', 'Natural or deliberate: right'],
  ['defense', 'Written defense of the call (student’s words)'],
  // added in v4 (Nov 27): pilot data and the instructor link settings. Older files simply stop before these.
  ['time_by_app', 'Minutes in each app'],
  ['active_minutes', 'Active minutes (gaps over 10 minutes count as 10)'],
  ['link_level', 'Level set by the instructor link'],
  ['data_mode', 'Dataset'],
  ['survey_difficulty', 'Exit survey: how hard (1 easy to 5 very hard)'],
  ['survey_stuck', 'Exit survey: stuck longest at'],
  ['survey_comment', 'Exit survey: confusing or broken (student’s words)'],
  // added in v5 (Dec 27): the game stopped scoring writing. This is a reading aid for the instructor, never a mark.
  ['written_flag', 'Bottom line: read this one first']
]);

/* ---------- CSV ---------- */
function cell(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') v = v ? 'yes' : 'no';
  else if (Array.isArray(v)) v = v.filter(x => x !== null && x !== undefined && x !== '').join('; ');
  else v = String(v);
  // Spreadsheet formula guard: text a student typed must never run as a formula.
  if (/^[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v)) v = '\'' + v;
  if (/[",\r\n]/.test(v) || /^\s|\s$/.test(v)) v = '"' + v.replace(/"/g, '""') + '"';
  return v;
}
function csv(rows, student) {
  const lines = [COLUMNS.map(c => cell(c[1])).join(',')];
  rows.forEach(r => {
    const o = Object.assign({}, r, { student: (student || '').trim(), format: FORMAT });
    lines.push(COLUMNS.map(([k]) => cell(o[k])).join(','));
  });
  return '﻿' + lines.join('\r\n') + '\r\n'; // BOM so Excel reads curly quotes and accents correctly
}

/* ---------- helpers cases use to fill rows ---------- */
const yn = v => v === true ? true : v === false ? false : null;
function minutesBetween(a, b) { const t0 = Date.parse(a), t1 = Date.parse(b); return isFinite(t0) && isFinite(t1) && t1 >= t0 ? Math.round((t1 - t0) / 60000) : null; }
function groupCols(groups) {
  const MAP = { 'Case definition': 'g_casedef', 'Descriptive epidemiology': 'g_descriptive', 'Measures of association': 'g_association', 'Confounding': 'g_confounding',
    'Lab and environment': 'g_labenv', 'Interviewing and communication': 'g_communication', 'Field judgment': 'g_judgment', 'Resources': 'g_resources', 'Matched design': 'g_matched', 'Limitations': 'g_limitations', 'Recognizing a deliberate event': 'g_deliberate' };
  const out = {}; (groups || []).forEach(g => { const k = MAP[g.name]; if (k) out[k] = g.points; }); return out;
}
function trapCols(decisions) {
  const out = {}; (decisions || []).forEach(d => { out['trap_' + d.id] = d.choice || 'No reply'; out['trap_' + d.id + '_pts'] = d.points; }); return out;
}
function numberRuns(rows) {
  // attempt number and first-attempt flag per level, in stored order
  const seen = {};
  rows.forEach(r => { seen[r.level] = (seen[r.level] || 0) + 1; if (r.attempt == null) r.attempt = seen[r.level]; r.firstAttempt = seen[r.level] === 1; });
  return rows;
}

/* ---------- download ---------- */
const STUDENT_KEY = 'ic-student-name';
function getStudent() { try { return localStorage.getItem(STUDENT_KEY) || ''; } catch (e) { return ''; } }
function setStudent(v) { try { localStorage.setItem(STUDENT_KEY, v); } catch (e) {} }
// Ask the claude.ai viewer for its download capability once, early; null when the page runs elsewhere.
const dlCap = (window.claude && typeof window.claude.use === 'function') ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);

function fileName(title, student) {
  const slug = s => String(s || '').normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 40);
  const d = new Date(); const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  return ['IndexCase', slug(title) || 'case', slug(student) || 'results', day].join('_') + '.csv';
}
async function save(filename, text) {
  const dl = await dlCap;
  if (dl) {
    try { await dl.save({ filename, data: text }); return 'saved'; }
    catch (err) {
      const code = err && err.code;
      if (code === 'declined') return 'declined';
      if (code === 'rate_limited') return 'busy';
      // anything else: fall through to a plain browser download
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'browser';
  } catch (e) { return 'failed'; }
}

/* ---------- the panel each case shows (debrief and case start screen) ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function runCount() { try { return (window.ICExport && window.ICExport.rows().length) || 0; } catch (e) { return 0; } }
function panelHTML(opts) {
  const n = runCount(); if (!n) return '';
  const compact = opts && opts.compact;
  return `<section class="food icx" aria-labelledby="icx-h" style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:760px">
    <div><span class="eyebrow">Hand in your work</span><h2 id="icx-h" style="font-size:${compact ? 17 : 19}px;margin-top:4px">Download your results</h2>
    <p class="small muted" style="margin:4px 0 0;max-width:62ch">A spreadsheet file (CSV) with ${n === 1 ? 'your finished run' : `all ${n} finished runs`} of this case in this browser: scores, every answer and the review notes. Your instructor can open it in Excel or Google Sheets. Nothing is sent anywhere until you hand in the file.</p></div>
    <div class="row" style="align-items:flex-end"><label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">Your name or student ID<input type="text" id="ic-student" autocomplete="name" value="${esc(getStudent())}" style="min-width:220px"></label>
    <button class="btn primary" data-act="exportcsv">Download results (CSV)</button></div>
    <div class="small muted" id="icx-status" role="status"></div>
    <div class="row"><button class="btn" data-act="exporttext" aria-controls="icx-text" aria-expanded="false">Can’t download? Show it as text</button></div>
    <label id="icx-wrap" hidden style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">Copy all of this into a file named .csv, or paste it into a spreadsheet<textarea id="icx-text" rows="6" readonly spellcheck="false" style="font-family:var(--font-mono);font-size:12px"></textarea></label>
  </section>`;
}
function status(msg) { const s = document.getElementById('icx-status'); if (s) s.textContent = msg; }
document.addEventListener('input', e => { if (e.target && e.target.id === 'ic-student') setStudent(e.target.value); });
document.addEventListener('click', async e => {
  const el = e.target.closest && e.target.closest('[data-act]'); if (!el || !window.ICExport) return;
  const act = el.dataset.act;
  if (act !== 'exportcsv' && act !== 'exporttext') return;
  const X = window.ICExport; const student = getStudent();
  const text = csv(X.rows(), student);
  if (act === 'exporttext') {
    const wrap = document.getElementById('icx-wrap'), ta = document.getElementById('icx-text');
    if (!wrap || !ta) return;
    const open = wrap.hidden; wrap.hidden = !open; el.setAttribute('aria-expanded', String(open));
    if (open) { ta.value = text.replace(/^﻿/, ''); ta.focus(); ta.select(); }
    return;
  }
  if (!student.trim()) { status('Add your name or student ID first, so your instructor knows whose file it is.'); const i = document.getElementById('ic-student'); if (i) i.focus(); return; }
  status('Preparing your file…');
  const r = await save(fileName(X.caseTitle, student), text);
  status(r === 'saved' ? 'Saved. Hand in that file the way your instructor asked.'
    : r === 'browser' ? 'Your browser should be saving the file now. If nothing appears, use “Show it as text” below.'
    : r === 'declined' ? 'Not saved. You can try again whenever you’re ready.'
    : r === 'busy' ? 'A save is already waiting for your answer. Finish that one first.'
    : 'This page can’t save files here. Use “Show it as text” below and copy it instead.');
});

IC.Export = { FORMAT, COLUMNS, TRAPS, csv, cell, panelHTML, yn, minutesBetween, groupCols, trapCols, numberRuns, fileName, getStudent, setStudent };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
