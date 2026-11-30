/* Index Case link settings, shared by every case. Load after export.js.
   An instructor can set these in the case link, for example banquet/?level=mph&tries=1
     level=ug|mph|mha|epi   lock the run to one level; the other levels are hidden
     data=class             everyone gets the case's standard dataset (the old behavior)
     data=<word>            everyone with this link gets the same dataset, chosen by the word
     (no data=)             each student gets a dataset of their own, drawn when they start
     tries=<n>              finished runs allowed at a level in this browser (1 to 20)
     tips=off               first-time tips start switched off (students can turn them on)
     practice=off           no offer of the practice case on the start screen
   A link with none of these works exactly as before, except that each student now gets their own dataset.
   Also here: the scoring rubric students see on the start screen. */
(function (IC) {
'use strict';
const LEVELS = ['ug', 'mph', 'mha', 'epi'];
const NAMES = { ug: 'Undergraduate', mph: 'MPH', mha: 'MHA', epi: 'Epidemiology major' };
let q;
try { q = new URLSearchParams(location.search); } catch (e) { q = new URLSearchParams(''); }
const rawLevel = (q.get('level') || '').toLowerCase().trim();
const level = LEVELS.includes(rawLevel) ? rawLevel : null;
const rawData = (q.get('data') || '').trim().slice(0, 40);
const data = rawData ? (rawData.toLowerCase() === 'class' ? 'class' : rawData.replace(/[^\w-]/g, '').slice(0, 40) || null) : null;
const triesN = parseInt(q.get('tries'), 10);
const tries = isFinite(triesN) && triesN >= 1 && triesN <= 20 ? triesN : null;
// tips=off starts the first-time tips switched off; practice=off hides the practice-case offer (see tour.js).
const tipsOff = (q.get('tips') || '').toLowerCase() === 'off', practiceOff = (q.get('practice') || '').toLowerCase() === 'off';

function randomWord() {
  try { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0].toString(36).slice(0, 6).padStart(6, '0'); }
  catch (e) { return Math.random().toString(36).slice(2, 8); }
}
// The dataset seed for a new run of a case.
function seed(prefix, standard) {
  if (data === 'class') return standard;
  if (data) return prefix + '-link-' + data;
  return prefix + '-' + randomWord();
}
function dataMode() { return data === 'class' ? 'Class (standard dataset)' : data ? 'Shared by link: ' + data : 'Own dataset'; }
// The query string to carry to another page (the picker passes it on to each case).
function query() {
  const p = new URLSearchParams();
  if (level) p.set('level', level);
  if (data) p.set('data', data);
  if (tries) p.set('tries', String(tries));
  if (tipsOff) p.set('tips', 'off');
  if (practiceOff) p.set('practice', 'off');
  const s = p.toString(); return s ? '?' + s : '';
}
function triesLeft(done) { return tries ? Math.max(0, tries - (done || 0)) : Infinity; }

/* ---------- the scoring rubric on the start screen ---------- */
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// groups: [[name, what it scores], ...] for one level. breach: what caps the case at 69.
function rubricHTML(groups, breach, written) {
  return `<details class="rubric" style="max-width:760px;border:1px solid var(--line);border-radius:8px;overflow:hidden"><summary>How this case is scored</summary>
    <div class="small" style="display:flex;flex-direction:column;gap:8px;padding:12px 14px">
    <p style="margin:0">Each part below is worth 20 points. Your score is the total as a share of the points possible, out of 100.</p>
    <ul style="margin:0;padding-left:20px;display:grid;gap:4px">${groups.map(([n, w]) => `<li><b>${esc(n)}</b>: ${esc(w)}</li>`).join('')}</ul>
    <p style="margin:0">${esc(breach)} That caps the whole case at 69, whatever else goes right.</p>
    ${written ? `<p style="margin:0">${esc(written)}</p>` : ''}
    </div></details>`;
}
// The note at the top of the start screen when the link sets the level or the number of runs.
function startNoteHTML(doneAtLevel) {
  const bits = [];
  if (level) bits.push(`Your instructor set this case to the ${NAMES[level]} level.`);
  if (tries) {
    const left = triesLeft(doneAtLevel);
    bits.push(left > 0 ? `You can finish it ${tries === 1 ? 'once' : tries + ' times'} in this browser${doneAtLevel ? `, and you have ${left} ${left === 1 ? 'run' : 'runs'} left` : ''}.` : `You’ve used all ${tries} ${tries === 1 ? 'run' : 'runs'} your instructor allowed. Download your results below and hand them in.`);
  }
  if (data && data !== 'class') bits.push('Everyone with this link works from the same dataset.');
  if (data === 'class') bits.push('Everyone in your class works from the same dataset.');
  return bits.length ? `<p class="note" style="margin:0;max-width:760px" role="note">${esc(bits.join(' '))}</p>` : '';
}

// A ratio that can't be calculated (an empty cell) is answered with NA. These count as NA.
function isNA(v) { return /^\s*(na|n\/a|nan|inf|infinity|∞|undefined|not defined|none|-|—)\s*\.?\s*$/i.test(String(v == null ? '' : v)); }
const NA_NOTE = 'One of these tables has an empty cell, so its ratio can’t be calculated. Type NA for that one.';

// Told once on the start screen: the case clock only moves when the student acts.
const CLOCK_NOTE = 'The case clock moves when you act, like locking a definition or making calls. Reading and thinking don’t use any time.';

/* ---------- the order of review notes ---------- */
// Which scored part a review note is about, tried in this order. A note can only explain one part.
const NOTE_PARTS = [
  ['Recognizing a deliberate event', /law enforcement|poisoned|food-handler outbreak|written defense|deliberate/i],
  ['Limitations', /limitation/i],
  ['Matched design', /\bmatch(ed|ing)\b.*(design|pair|analysis)/i],
  ['Resources', /budget|\bline\b|campaign|Culturing all|Paying for|security guards|Compensat/i],
  ['Confounding', /stratif|confound|adjusted|Mantel/i],
  ['Descriptive epidemiology', /epi curve|bin width|median|\bcurve\b/i],
  ['Lab and environment', /sampl|field checks|traceback|cooling tower|lab portal|results (were|never)|environmental/i],
  ['Case definition', /case definition|definition|window reaches|urine antigen|counted .* (twice|as a)|lab-confirmed|culture-confirmed|norovirus|Campylobacter/i],
  ['Measures of association', /risk ratio|odds ratio|attack rate|confidence interval|vehicle|responders/i],
  ['Interviewing and communication', /leading question|who else|briefing|pushed back|deadline|concession|food handling|holding|clinicians|salad bars closed|watch/i]
];
// Puts the notes for the parts that lost the most points first, adds a note for any part that lost
// half its points or more without one, and sets notes.top: how many to show before "more notes".
// A part scored 0 is never folded away. groups: [[name, based on, points of 20], ...].
function rankNotes(notes, groups, breach) {
  if (!notes.length || !groups || !groups.length) return notes;
  const pts = {}; groups.forEach(g => { pts[g[0]] = g[2]; });
  const partOf = n => { const hit = NOTE_PARTS.find(([name, re]) => name in pts && re.test(n)); return hit ? hit[0] : null; };
  const clean = notes.length === 1 && /^Clean work/.test(notes[0]);
  const items = clean ? [] : notes.map((n, i) => ({ n, i, part: partOf(n), first: breach && i === 0 }));
  groups.forEach(([name, based, v]) => {
    if (v > 10 || items.some(x => x.part === name)) return;
    const n = name === 'Field judgment' ? `Field judgment came to ${v} of 20. Your calls and emails, just below, show which replies cost you.` : `${name} came to ${v} of 20. Go back over the ${based} and compare your answers with the notes in that app.`;
    items.push({ n, i: 1000 + items.length, part: name, first: false });
  });
  if (!items.length) return notes;
  const lost = x => x.first ? 99 : x.part ? 20 - pts[x.part] : 5;
  items.sort((a, b) => lost(b) - lost(a) || a.i - b.i);
  // one note per part first (the costliest parts first), then everything else
  const seen = new Set(); const lead = [], rest = [];
  items.forEach(x => { const k = x.first ? '#breach' : x.part || '#other' + x.i; if (seen.has(k)) rest.push(x); else { seen.add(k); lead.push(x); } });
  const ordered = lead.concat(rest);
  notes.length = 0; ordered.forEach(x => notes.push(x.n));
  const mustShow = lead.filter(x => x.first || (x.part && pts[x.part] === 0)).length;
  notes.top = Math.max(3, mustShow);
  return notes;
}

IC.Link = { rankNotes, CLOCK_NOTE, isNA, NA_NOTE, LEVELS, NAMES, level, data, tries, seed, dataMode, query, triesLeft, rubricHTML, startNoteHTML };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
