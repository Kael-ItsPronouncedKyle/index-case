/* Index Case: the symptom rows of the case-definition form, shared by every case.
   One row per sign, with three choices: Must have, Counts toward, Not used. The inputs keep the
   names the cases already read (data-def="required" / "anyOf", value = the sign), so the case's
   own scoring and saved runs work as before; "none" takes the sign out of both lists. */
(function (IC) {
'use strict';
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// list: the signs; label(s): their names; d: the case's S.def; dis: 'disabled' once locked; minSel: the "at least N" select.
function html(list, label, d, dis, minSel, title) {
  const rows = list.map(s => {
    const cur = d.required.includes(s) ? 'required' : d.anyOf.includes(s) ? 'anyOf' : 'none';
    const opt = (v, t) => `<label class="seg${cur === v ? ' on' : ''}"><input type="radio" name="def-${esc(s)}" data-def="${v}" value="${esc(s)}" ${cur === v ? 'checked' : ''} ${dis}><span>${t}</span></label>`;
    return `<div class="defrow" role="radiogroup" aria-label="${esc(label(s))}"><span class="defname">${esc(label(s))}</span><span class="segs">${opt('required', 'Must have')}${opt('anyOf', 'Counts toward')}${opt('none', 'Not used')}</span></div>`;
  }).join('');
  const nReq = d.required.length, nAny = d.anyOf.length;
  return `<fieldset class="defset"><legend>${esc(title || 'Signs and results')}</legend>
    <p class="small muted" style="margin:0 0 8px">A case has every sign marked Must have, plus at least the number below of the signs marked Counts toward.</p>
    <div class="defrows">${rows}</div>
    <div class="row" style="margin-top:12px"><span>Plus at least</span>${minSel}<span>of the Counts toward signs</span><span class="muted small">(0 means none needed)</span></div>
    <p class="small" style="margin:8px 0 0" aria-live="polite">Now: <b>${nReq}</b> Must have, <b>${nAny}</b> Counts toward.</p></fieldset>`;
}
// The change handler for those radios. Returns true when it handled the event.
function change(t, def) {
  if (!t.dataset || !t.dataset.def || t.type !== 'radio') return false;
  if (!t.checked) return true;
  const v = t.value;
  ['required', 'anyOf'].forEach(g => { const i = def[g].indexOf(v); if (i >= 0) def[g].splice(i, 1); });
  if (t.dataset.def === 'required' || t.dataset.def === 'anyOf') def[t.dataset.def].push(v);
  return true;
}
// Phones: tables marked "stack" show each row as a card; this copies each column's name onto its cells.
function stack(root) {
  (root || document).querySelectorAll('table.stack').forEach(t => {
    const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!heads[i]) return; td.setAttribute('data-label', heads[i]); if (!td.querySelector(':scope > .v') && td.childNodes.length) { const v = document.createElement('span'); v.className = 'v'; while (td.firstChild) v.appendChild(td.firstChild); td.appendChild(v); } }));
  });
}
IC.DefRows = { html, change };
IC.Stack = stack;
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
