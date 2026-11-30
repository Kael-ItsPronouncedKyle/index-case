/* Index Case: the line list as a small spreadsheet. Load after export.js.
   A case gives the columns and the people; this draws a grid that works like a spreadsheet:
   the header row and the first columns stay put while you scroll, a tap on a column name sorts it,
   the funnel next to it filters it, a tap on a row highlights it, the bar under the grid counts
   what is showing (and, for a number column you pick, gives Count, Average, Min, Max and Sum the way
   a spreadsheet's status bar does), and the formula bar takes spreadsheet formulas such as
   =COUNTIFS(K:K,"Y",N:N,"Y") over every row of the list.
   Nothing here is scored. The case's own tables, curve and answers do not change.

   IC.Sheet.html(cfg) returns the grid. cfg: {
     cols: [{ key, label, title?, cell: p => text, sort?: p => value, cls?: p => class, freeze?: width in px }],
     rows: people (every row in the list, before the sheet's own filters),
     st:   an object kept in the case's saved state (the sheet keeps its settings in st.sheet),
     rowCls?: p => class, rowId: p => id, rowName?: p => short name for the status bar,
     tools?: extra HTML for the tool row (a checkbox that adds a column, say), legend?: HTML under the grid }
   IC.Sheet.bind(getSt, rerender, save) wires the taps once per page. */
(function (IC) {
'use strict';
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function letter(i) { let s = ''; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
function sh(st) { st.sheet = st.sheet || {}; const s = st.sheet; s.f = s.f || {}; s.kept = s.kept || []; if (s.fx == null) s.fx = ''; return s; }
const txt = (c, p) => { const v = c.cell(p); return v == null ? '' : String(v); };
const BLANK = '∅';
const isNum = v => /^-?\d+(\.\d+)?$/.test(String(v).trim());
function cmpVal(c, p) { if (c.sort) return c.sort(p); const t = txt(c, p); return isNum(t) ? Number(t) : t.toLowerCase(); }
function cmp(a, b) {
  const an = a === '' || a == null, bn = b === '' || b == null;
  if (an && bn) return 0; if (an) return 1; if (bn) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/* ---------- formulas ---------- */
const FN_HELP = [
  ['COUNTIF', 'COUNTIF(range, "Y")', 'rows where the range matches'],
  ['COUNTIFS', 'COUNTIFS(range1, "Y", range2, "N")', 'rows where every pair matches'],
  ['AVERAGEIF', 'AVERAGEIF(range, "Y", numbers)', 'average of the numbers in the rows that match'],
  ['SUM', 'SUM(range)', 'adds a number column'],
  ['AVERAGE', 'AVERAGE(range)', 'mean of a number column'],
  ['MEDIAN', 'MEDIAN(range)', 'middle value of a number column'],
  ['COUNTA', 'COUNTA(range)', 'cells that aren’t blank'],
  ['ROUND', 'ROUND(number, digits)', 'rounds a result']
];
// A column reference: B, B:B, B2:B120 (rows are ignored: a range is the whole column), or a column name.
function findCol(cols, ref) {
  let r = String(ref).trim().replace(/\$/g, '');
  let m = r.match(/^([A-Za-z]{1,2})\d*(?::([A-Za-z]{1,2})\d*)?$/);
  if (m) {
    const L = m[1].toUpperCase();
    const i = cols.findIndex((c, j) => letter(j) === L);
    if (i >= 0 && (!m[2] || m[2].toUpperCase() === L)) return i;
  }
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const n = norm(r.replace(/^\[|\]$/g, ''));
  return cols.findIndex(c => norm(c.label) === n || norm(c.key) === n || (c.title && norm(c.title) === n));
}
function crit(c) {
  const s = String(c == null ? '' : c).trim();
  const m = s.match(/^(<>|>=|<=|=|>|<)?(.*)$/); const op = m[1] || '='; const raw = m[2].trim();
  const num = isNum(raw) ? Number(raw) : null;
  return v => {
    const t = String(v == null ? '' : v).trim();
    if (num != null && op !== '=' && op !== '<>') { if (!isNum(t)) return false; const x = Number(t); return op === '>' ? x > num : op === '<' ? x < num : op === '>=' ? x >= num : x <= num; }
    const eq = num != null && isNum(t) ? Number(t) === num : t.toLowerCase() === raw.toLowerCase();
    return op === '<>' ? !eq : eq;
  };
}
function nums(vals) { return vals.filter(isNum).map(Number); }
function evaluate(src, cols, rows) {
  let s = String(src || '').trim(); if (!s) return { empty: true };
  if (s[0] === '=') s = s.slice(1);
  const toks = []; const re = /\s*(?:("(?:[^"]|"")*")|(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_$]*(?::[A-Za-z]{1,2}\d*)?(?:\$?\d+(?::\$?[A-Za-z]{1,2}\$?\d+)?)?|\[[^\]]+\])|(<>|>=|<=|[-+*/^(),:%<>=&]))/y;
  let m; let pos = 0;
  while (pos < s.length) {
    re.lastIndex = pos; m = re.exec(s);
    if (!m || m.index !== pos) { if (/^\s+$/.test(s.slice(pos))) break; return { err: 'I can’t read “' + s.slice(pos, pos + 12) + '”.' }; }
    if (m[1] !== undefined) toks.push({ t: 'str', v: m[1].slice(1, -1).replace(/""/g, '"') });
    else if (m[2] !== undefined) toks.push({ t: 'num', v: Number(m[2]) });
    else if (m[3] !== undefined) toks.push({ t: 'id', v: m[3] });
    else if (m[4] !== undefined) toks.push({ t: 'op', v: m[4] });
    pos = re.lastIndex;
  }
  let i = 0; const peek = () => toks[i], next = () => toks[i++];
  const col = ref => { const j = findCol(cols, ref); if (j < 0) throw new Error('There’s no column “' + ref + '”. Use a letter from the grid, like ' + letter(0) + ', or a column name.'); return { range: true, i: j, vals: rows.map(p => txt(cols[j], p)) }; };
  const val = x => { if (x && x.range) throw new Error('Use a function on a whole column, like SUM(' + letter(x.i) + ').'); return x; };
  const n = x => { x = val(x); if (typeof x === 'number') return x; if (isNum(x)) return Number(x); throw new Error('“' + x + '” isn’t a number.'); };
  function expr() { let v = term(); while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) { const o = next().v; const r = term(); v = o === '+' ? n(v) + n(r) : n(v) - n(r); } return v; }
  function term() { let v = unary(); while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/')) { const o = next().v; const r = unary(); if (o === '/' && n(r) === 0) throw new Error('That divides by zero.'); v = o === '*' ? n(v) * n(r) : n(v) / n(r); } return v; }
  function unary() { if (peek() && peek().t === 'op' && peek().v === '-') { next(); return -n(unary()); } return power(); }
  function power() { let b = atom(); if (peek() && peek().t === 'op' && peek().v === '^') { next(); return Math.pow(n(b), n(unary())); } if (peek() && peek().t === 'op' && peek().v === '%') { next(); return n(b) / 100; } return b; }
  function args() { const a = []; if (peek() && peek().t === 'op' && peek().v === ')') { next(); return a; } for (;;) { a.push(expr()); const t = next(); if (!t) throw new Error('A bracket is missing.'); if (t.v === ')') return a; if (t.v !== ',') throw new Error('Separate the parts with commas.'); } }
  function atom() {
    const t = next(); if (!t) throw new Error('The formula ends too soon.');
    if (t.t === 'num' || t.t === 'str') return t.v;
    if (t.t === 'op' && t.v === '(') { const v = expr(); const c = next(); if (!c || c.v !== ')') throw new Error('A bracket is missing.'); return v; }
    if (t.t === 'id') {
      if (peek() && peek().t === 'op' && peek().v === '(') { next(); return call(t.v.toUpperCase(), args()); }
      return col(t.v);
    }
    throw new Error('Something is out of place near “' + t.v + '”.');
  }
  const R = (a, k) => { if (!a || !a.range) throw new Error('Part ' + k + ' should be a column, like ' + letter(0) + ' or ' + letter(0) + ':' + letter(0) + '.'); return a.vals; };
  function call(f, a) {
    const need = k => { if (a.length < k) throw new Error(f + ' needs more parts. Try ' + ((FN_HELP.find(x => x[0] === f) || [])[1] || f + '(…)') + '.'); };
    const list = () => a.flatMap(x => x && x.range ? nums(x.vals) : [n(x)]);
    switch (f) {
      case 'SUM': return list().reduce((s, x) => s + x, 0);
      case 'AVERAGE': { const l = list(); if (!l.length) throw new Error('There are no numbers to average.'); return l.reduce((s, x) => s + x, 0) / l.length; }
      case 'MEDIAN': { const l = list().sort((x, y) => x - y); if (!l.length) throw new Error('There are no numbers.'); const h = Math.floor(l.length / 2); return l.length % 2 ? l[h] : (l[h - 1] + l[h]) / 2; }
      case 'MIN': { const l = list(); return l.length ? Math.min(...l) : 0; }
      case 'MAX': { const l = list(); return l.length ? Math.max(...l) : 0; }
      case 'COUNT': return a.reduce((s, x) => s + (x && x.range ? nums(x.vals).length : isNum(x) ? 1 : 0), 0);
      case 'COUNTA': return a.reduce((s, x) => s + (x && x.range ? x.vals.filter(v => String(v).trim() !== '' && v !== '—').length : 1), 0);
      case 'COUNTBLANK': need(1); return R(a[0], 1).filter(v => String(v).trim() === '' || v === '—').length;
      case 'COUNTIF': { need(2); const c = crit(val(a[1])); return R(a[0], 1).filter(c).length; }
      case 'COUNTIFS': {
        need(2); if (a.length % 2) throw new Error('COUNTIFS takes pairs: a column, then what to match.');
        const pairs = []; for (let k = 0; k < a.length; k += 2) pairs.push([R(a[k], k + 1), crit(val(a[k + 1]))]);
        let c = 0; for (let r = 0; r < rows.length; r++) if (pairs.every(([v, fn]) => fn(v[r]))) c++; return c;
      }
      case 'SUMIF': case 'AVERAGEIF': {
        need(2); const v = R(a[0], 1); const c = crit(val(a[1])); const tgt = a[2] ? R(a[2], 3) : v;
        const got = []; v.forEach((x, r) => { if (c(x) && isNum(tgt[r])) got.push(Number(tgt[r])); });
        if (f === 'SUMIF') return got.reduce((s, x) => s + x, 0);
        if (!got.length) throw new Error('No rows match, so there’s nothing to average.'); return got.reduce((s, x) => s + x, 0) / got.length;
      }
      case 'AVERAGEIFS': case 'SUMIFS': {
        need(3); if ((a.length - 1) % 2) throw new Error(f + ' takes the numbers first, then pairs: a column and what to match.');
        const tgt = R(a[0], 1); const pairs = []; for (let k = 1; k < a.length; k += 2) pairs.push([R(a[k], k + 1), crit(val(a[k + 1]))]);
        const got = []; for (let r = 0; r < rows.length; r++) if (pairs.every(([v, fn]) => fn(v[r])) && isNum(tgt[r])) got.push(Number(tgt[r]));
        if (f === 'SUMIFS') return got.reduce((s, x) => s + x, 0);
        if (!got.length) throw new Error('No rows match, so there’s nothing to average.'); return got.reduce((s, x) => s + x, 0) / got.length;
      }
      case 'ROUND': { need(1); const d = a[1] == null ? 0 : n(a[1]); const p = Math.pow(10, d); return Math.round(n(a[0]) * p) / p; }
      case 'ABS': need(1); return Math.abs(n(a[0]));
      case 'SQRT': need(1); return Math.sqrt(n(a[0]));
      case 'LN': need(1); return Math.log(n(a[0]));
      case 'EXP': need(1); return Math.exp(n(a[0]));
      case 'ROWS': return rows.length;
      default: throw new Error(f + ' isn’t one of the functions here. Try COUNTIF, COUNTIFS, SUM, AVERAGE or MEDIAN.');
    }
  }
  try {
    const v = expr(); if (i < toks.length) throw new Error('Something is out of place near “' + toks[i].v + '”.');
    const out = val(v);
    if (typeof out === 'number') { if (!isFinite(out)) return { err: 'The answer isn’t a number.' }; return { value: Math.round(out * 10000) / 10000 }; }
    return { value: out };
  } catch (e) { return { err: e.message || 'I can’t read that formula.' }; }
}
function show(r) { return r.empty ? '' : r.err ? r.err : String(r.value); }

/* ---------- the grid ---------- */
function shown(cfg) {
  const s = sh(cfg.st); const cols = cfg.cols;
  let rows = cfg.rows.filter(p => Object.entries(s.f).every(([k, v]) => { const c = cols.find(x => x.key === k); return !c || v === '' || v == null || (v === BLANK ? txt(c, p).trim() === '' : txt(c, p) === v); }));
  if (s.sort && cols.find(c => c.key === s.sort.k)) { const c = cols.find(x => x.key === s.sort.k); const d = s.sort.d || 1; rows = rows.map((p, i) => [p, i]).sort((A, B) => (cmp(cmpVal(c, A[0]), cmpVal(c, B[0])) * d) || A[1] - B[1]).map(x => x[0]); }
  return rows;
}
function html(cfg) {
  const s = sh(cfg.st); const cols = cfg.cols; const rows = shown(cfg);
  // Filters that point at a column the list no longer shows are dropped.
  Object.keys(s.f).forEach(k => { if (!cols.find(c => c.key === k)) delete s.f[k]; });
  let left = 0;
  const fz = cols.map(c => { if (!c.freeze) return null; const l = left; left += c.freeze; return l; });
  const head = cols.map((c, j) => {
    const sorted = s.sort && s.sort.k === c.key; const filt = s.f[c.key] != null && s.f[c.key] !== '';
    const st = fz[j] != null ? ` style="left:${fz[j]}px;min-width:${c.freeze}px;max-width:${c.freeze}px"` : '';
    return `<th data-col="${letter(j)}" class="${fz[j] != null ? 'fz' : ''}${filt ? ' filtered' : ''}"${st} ${sorted ? `aria-sort="${s.sort.d > 0 ? 'ascending' : 'descending'}"` : ''}${c.title ? ` title="${esc(c.title)}"` : ''}><span class="thw"><button class="shh" data-sh="sort" data-k="${esc(c.key)}">${esc(c.label)}</button><button class="shf" data-sh="menu" data-k="${esc(c.key)}" aria-label="Filter ${esc(c.title || c.label)}${filt ? ' (filtered)' : ''}" aria-expanded="${s.menu === c.key}"></button></span></th>`;
  }).join('');
  const body = rows.map(p => {
    const id = cfg.rowId(p); const sel = s.sel != null && String(s.sel) === String(id);
    return `<tr class="${cfg.rowCls ? cfg.rowCls(p) : ''}${sel ? ' sel' : ''}" data-sh="row" data-r="${esc(id)}">${cols.map((c, j) => {
      const st = fz[j] != null ? ` style="left:${fz[j]}px;min-width:${c.freeze}px;max-width:${c.freeze}px"` : '';
      const cl = [c.cls ? c.cls(p) : '', fz[j] != null ? 'fz' : '', sel && s.cell === c.key ? 'cur' : ''].filter(Boolean).join(' ');
      return `<td${cl ? ` class="${cl}"` : ''}${st} data-k="${esc(c.key)}">${esc(txt(c, p))}</td>`;
    }).join('')}</tr>`;
  }).join('');
  // The filter menu for one column.
  let menu = '';
  if (s.menu) {
    const c = cols.find(x => x.key === s.menu);
    if (c) {
      const all = [...new Set(cfg.rows.map(p => txt(c, p).trim()))];
      const vals = all.filter(v => v !== '').sort((a, b) => cmp(isNum(a) ? Number(a) : a, isNum(b) ? Number(b) : b)).concat(all.includes('') ? [BLANK] : []);
      const cur = s.f[c.key];
      menu = `<div class="shmenu" role="group" aria-label="Filter ${esc(c.title || c.label)}"><b>Show rows where ${esc(c.title || c.label)} (column ${letter(cols.indexOf(c))}) is</b>
        ${vals.length <= 14 ? `<div class="row" style="gap:6px">${['', ...vals].map(v => `<button class="btn sm${(cur == null ? '' : cur) === v ? ' primary' : ''}" data-sh="pick" data-k="${esc(c.key)}" data-v="${esc(v)}" aria-pressed="${(cur == null ? '' : cur) === v}">${v === '' ? 'Anything' : v === BLANK ? '(blank)' : esc(v)}</button>`).join('')}</div>` : `<p class="small muted" style="margin:0">This column has ${vals.length} different values, too many to filter. Tap its name to sort it instead.</p>`}
        <div class="row"><button class="btn sm" data-sh="menu" data-k="">Close</button></div></div>`;
    } else s.menu = null;
  }
  // The status bar: what's showing, and the numbers for the column of the highlighted cell.
  const active = Object.entries(s.f).filter(([, v]) => v != null && v !== '');
  const chips = active.map(([k, v]) => { const c = cols.find(x => x.key === k); return `<button class="shchip" data-sh="pick" data-k="${esc(k)}" data-v="" aria-label="Remove the filter ${esc(c ? c.label : k)} = ${esc(v === BLANK ? 'blank' : v)}">${esc(c ? c.label : k)} = ${esc(v === BLANK ? '(blank)' : v)} <span aria-hidden="true">✕</span></button>`; }).join('');
  let stat = '';
  const sc = s.cell && cols.find(c => c.key === s.cell);
  if (sc) {
    const v = nums(rows.map(p => txt(sc, p)));
    stat = v.length ? `<span><b>${esc(sc.label)}</b> in the rows showing: Count ${v.length} · Average ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)} · Min ${Math.min(...v)} · Max ${Math.max(...v)} · Sum ${v.reduce((a, b) => a + b, 0)}</span>` : `<span><b>${esc(sc.label)}</b> in the rows showing: Count ${rows.filter(p => txt(sc, p).trim() !== '' && txt(sc, p) !== '—').length} filled</span>`;
  }
  const selP = s.sel != null ? cfg.rows.find(p => String(cfg.rowId(p)) === String(s.sel)) : null;
  const ref = selP && sc ? `${letter(cols.indexOf(sc))} · #${esc(cfg.rowId(selP))}` : sc ? letter(cols.indexOf(sc)) : 'fx';
  const res = evaluate(s.fx, cols, cfg.rows);
  const ex = (() => { const ci = cols.findIndex(c => /^case$/i.test(c.label)); const yi = cols.findIndex((c, j) => j > ci && c.yn); return ci >= 0 && yi >= 0 ? `=COUNTIFS(${letter(ci)}:${letter(ci)},"Y",${letter(yi)}:${letter(yi)},"Y")` : ci >= 0 ? `=COUNTIF(${letter(ci)}:${letter(ci)},"Y")` : '=COUNTA(A:A)'; })();
  const kept = s.kept.map((k, i) => { const r = evaluate(k, cols, cfg.rows); return `<li><code>${esc(k)}</code> <span class="mono">→ <b>${esc(show(r))}</b></span> <button class="linkbtn small" data-sh="unkeep" data-i="${i}" aria-label="Remove ${esc(k)}">Remove</button></li>`; }).join('');
  return `<div class="sheet">
    <div class="fxbar"><span class="namebox mono" aria-label="Selected cell">${ref}</span><label class="fxlab"><span class="sr-only">Formula</span><input type="text" class="mono" data-sh="fx" value="${esc(s.fx)}" placeholder='${esc(ex)}' autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="fxout fxhelp"></label><button class="btn sm" data-sh="keep" ${res.value != null ? '' : 'disabled'}>Keep</button></div>
    <div class="fxout" id="fxout" aria-live="polite">${res.empty ? '<span class="muted">Type a formula to count or average any column.</span>' : res.err ? `<span class="fxerr">${esc(res.err)}</span>` : `<span class="muted">Result</span> <b class="mono">${esc(res.value)}</b>`}</div>
    <details class="fxhelp" id="fxhelp" ${s.help ? 'open' : ''}><summary data-sh="help">Formula help</summary><div class="small">
      <p style="margin:0 0 6px">Formulas start with = and use the column letters above each column name. They count every row in the list, even ones a filter hides. Example: <code>${esc(ex)}</code></p>
      <ul style="margin:0;padding-left:18px">${FN_HELP.map(([, use, what]) => `<li><code>${esc(use)}</code>: ${esc(what)}</li>`).join('')}</ul>
      <p style="margin:6px 0 0">Match text like "Y", or numbers like "&gt;=24". You can do math with results: <code>=COUNTIF(A:A,"Y")/ROWS()*100</code>.</p></div></details>
    ${kept ? `<div class="kept"><span class="eyebrow">Your formulas</span><ul>${kept}</ul></div>` : ''}
    <div class="toolbar shtools">${cfg.tools || ''}${chips ? `<span class="row" style="gap:6px">${chips}<button class="linkbtn small" data-sh="clear">Clear filters</button></span>` : ''}</div>
    ${menu}
    <div class="tablewrap sheetwrap" tabindex="0" role="region" aria-label="Line list rows. Tap a column name to sort it."><table class="ll"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
    <div class="shstatus small" aria-live="polite"><span class="count">Showing ${rows.length} of ${cfg.rows.length}${cfg.countLine ? ' · ' + cfg.countLine(rows) : ''}</span>${selP && cfg.rowName ? `<span>Row: <b>#${esc(cfg.rowId(selP))} ${esc(cfg.rowName(selP))}</b></span>` : ''}${stat}</div>
    ${cfg.legend || ''}</div>`;
}

/* ---------- taps ---------- */
function bind(getSt, rerender, save) {
  if (bind.done) return; bind.done = true;
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-sh]'); if (!el) return; const st = getSt(); if (!st) return; const s = sh(st);
    const a = el.dataset.sh, k = el.dataset.k;
    if (a === 'sort') { if (s.sort && s.sort.k === k) { if (s.sort.d > 0) s.sort.d = -1; else s.sort = null; } else s.sort = { k, d: 1 }; s.cell = k; rerender(); return; }
    if (a === 'menu') { s.menu = k && s.menu !== k ? k : null; rerender(); return; }
    if (a === 'pick') { if (el.dataset.v === '') delete s.f[k]; else s.f[k] = el.dataset.v; s.menu = null; rerender(); return; }
    if (a === 'clear') { s.f = {}; s.menu = null; rerender(); return; }
    if (a === 'keep') { const v = (s.fx || '').trim(); if (v && !s.kept.includes(v)) { s.kept.push(v); if (s.kept.length > 10) s.kept.shift(); } rerender(); return; }
    if (a === 'unkeep') { s.kept.splice(+el.dataset.i, 1); rerender(); return; }
    if (a === 'help') { setTimeout(() => { const d = el.closest('details'); s.help = !!(d && d.open); save(); }, 0); return; }
    if (a === 'row') { const td = e.target.closest('td'); s.sel = el.dataset.r; s.cell = td ? td.dataset.k : s.cell; rerender(); return; }
  });
  document.addEventListener('input', e => {
    const t = e.target; if (!t.dataset || t.dataset.sh !== 'fx') return; const st = getSt(); if (!st) return; const s = sh(st);
    s.fx = t.value; save();
    const out = document.getElementById('fxout'); const keep = document.querySelector('[data-sh="keep"]');
    if (out && IC.Sheet._last) { const r = evaluate(s.fx, IC.Sheet._last.cols, IC.Sheet._last.rows); out.innerHTML = r.empty ? '<span class="muted">Type a formula to count or average any column.</span>' : r.err ? `<span class="fxerr">${esc(r.err)}</span>` : `<span class="muted">Result</span> <b class="mono">${esc(r.value)}</b>`; if (keep) keep.disabled = r.value == null; }
  });
  document.addEventListener('keydown', e => {
    const t = e.target; if (!t.dataset || t.dataset.sh !== 'fx' || e.key !== 'Enter') return; e.preventDefault();
    const btn = document.querySelector('[data-sh="keep"]'); if (btn && !btn.disabled) btn.click();
  });
}
// The case calls this instead of html() so the formula bar can recompute as the student types.
function render(cfg) { IC.Sheet._last = { cols: cfg.cols, rows: cfg.rows }; return html(cfg); }
IC.Sheet = { html: render, bind, evaluate, letter, shown };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
