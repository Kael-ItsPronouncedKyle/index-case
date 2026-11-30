/* Index Case: who is playing. Load after export.js.
   Each student types a name or ID before picking a level. Their run, first scores and tries are saved
   under that name in this browser, so classmates sharing a lab computer each keep their own.
   "Not you?" in the notepad saves the current run and hands the computer to the next person.
   Runs saved before this existed (no name) move to the first name typed in that browser. */
(function (IC) {
'use strict';
const X = IC.Export;
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function slug(n) { return String(n || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
function current() { return (X.getStudent() || '').trim(); }
function migrate(KEY, s) {
  try {
    const ls = localStorage; if (ls.getItem(KEY + '-who-migrated')) return;
    const run = ls.getItem(KEY), att = ls.getItem(KEY + '-attempts');
    if (run && !ls.getItem(KEY + '-who-' + s)) ls.setItem(KEY + '-who-' + s, run);
    if (att && !ls.getItem(KEY + '-who-' + s + '-attempts')) ls.setItem(KEY + '-who-' + s + '-attempts', att);
    ls.removeItem(KEY); ls.removeItem(KEY + '-attempts'); ls.setItem(KEY + '-who-migrated', '1');
  } catch (e) {}
}
function pick(n) { return slug(n == null ? current() : n); }
function runKey(KEY, n) { const s = pick(n); if (!s) return KEY; migrate(KEY, s); return KEY + '-who-' + s; }
function attemptsKey(KEY, n) { const s = pick(n); if (!s) return KEY + '-attempts'; migrate(KEY, s); return KEY + '-who-' + s + '-attempts'; }
function saved(KEY, n) { try { return JSON.parse(localStorage.getItem(runKey(KEY, n)) || 'null'); } catch (e) { return null; } }
// The name field on the start screen.
function fieldHTML() {
  const n = current();
  return `<div style="max-width:760px;display:flex;flex-direction:column;gap:6px"><label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">Your name or student ID<input type="text" id="ic-who" autocomplete="off" spellcheck="false" value="${esc(n)}" style="max-width:320px"></label><p class="small muted" style="margin:0">Your run is saved under this name in this browser, so classmates on the same computer each keep their own.${n ? ` Not ${esc(n)}? Type your own name before you start.` : ''}</p></div>`;
}
// Read the start-screen field (or the saved name) and make it the current player.
function take() { const i = document.getElementById('ic-who'); const v = (i ? i.value : current()).trim().slice(0, 80); if (v) X.setStudent(v); return v; }
function clear() { X.setStudent(''); }
function lineHTML(name) { return name ? `<div class="wholine small">Playing as <b>${esc(name)}</b>. <button class="linkbtn" data-act="notme">Not you?</button></div>` : ''; }
// Phones and narrow windows: the side panel is hidden, so show its clock, deadline and to-do list above the window.
function mobile(side) {
  const mn = document.getElementById('mnotes'); if (!mn || !side) return;
  const q = sel => side.querySelector(sel);
  const big = q('.clockcard .big'), due = q('.clockcard .muted'), late = q('.clockcard .late');
  const items = [...side.querySelectorAll('.notepad li')];
  const now = items.find(li => li.classList.contains('now')); const go = now && now.dataset.app; const done = items.filter(li => li.classList.contains('done')).length;
  const pad = q('.notepad'), who = q('.wholine'), rs = q('[data-act="restart"]');
  const rsHTML = rs ? (() => { const c = rs.cloneNode(true); c.removeAttribute('style'); return c.outerHTML; })() : '';
  const prev = mn.querySelector('details'); const open = prev ? prev.open : false;
  const lab = q('.clockcard .eyebrow');
  mn.innerHTML = `<div class="mn-top"><span class="eyebrow">${lab ? esc(lab.textContent) : 'Case clock'}</span><span class="mono mn-time">${big ? esc(big.textContent) : ''}</span><span class="small">${due ? esc(due.textContent) : ''}</span>${late ? `<span class="small mn-late">${esc(late.textContent)}</span>` : ''}</div>`
    + (items.length ? `<details class="mn-list"${open ? ' open' : ''}><summary><span>Next: <b>${now ? esc(now.textContent) : 'everything on your list is done'}</b></span><span class="muted small">${done} of ${items.length} done</span></summary><div class="mn-body">${pad ? pad.outerHTML : ''}${who ? who.outerHTML : ''}${rsHTML}</div></details>`
    + (go ? `<button class="btn sm primary mn-go" data-act="open" data-id="${esc(go)}">Go to the next step</button>` : '') : (who ? who.outerHTML : ''));
}
IC.Who = { slug, current, runKey, attemptsKey, saved, fieldHTML, take, clear, lineHTML, mobile };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
