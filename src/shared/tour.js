/* Index Case: tips for first-time players, and the offer of the practice case. Load after link.js.
   Tips: the first time a student opens each app, a short note at the top of the window says what the
   app is for. "Got it" hides that note; "Turn tips off" hides them all. "Tips" in the taskbar shows the
   note for the open app again. The start screen has the on/off switch and the practice-case offer.
   An instructor can set the starting point for a class in the link: tips=off (tips start off; students
   can still turn them on) and practice=off (no practice-case offer). Nothing here is scored or saved
   with a run; the switch and the dismissed notes live in this browser only. */
(function (IC) {
'use strict';
const K_ON = 'ic-tips', K_SEEN = 'ic-tips-seen';
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
let q; try { q = new URLSearchParams(location.search); } catch (e) { q = new URLSearchParams(''); }
const linkTips = (q.get('tips') || '').toLowerCase(), linkPractice = (q.get('practice') || '').toLowerCase();
function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function on() { const v = get(K_ON); if (v === 'on') return true; if (v === 'off') return false; return linkTips !== 'off'; }
function setOn(v) { put(K_ON, v ? 'on' : 'off'); }
function seen() { try { return JSON.parse(get(K_SEEN) || '{}'); } catch (e) { return {}; } }
function markSeen(kase, app, v) { const s = seen(); (s[kase] = s[kase] || {})[app] = v; put(K_SEEN, JSON.stringify(s)); }
const practiceOff = () => linkPractice === 'off';

// What each app is for. A case can replace any of these.
const TIPS = {
  desk: ['Your desk', 'The bar along the bottom opens your apps. Your case clock and to-do list sit at the top on a phone and at the right on a bigger screen. Tap Next on the list to open the app you need.'],
  mail: ['Mail', 'Start with the oldest messages. A Needs reply tag means someone is waiting on a decision from you, and that decision counts. The tabs show only what still needs a reply, or what you haven’t opened.'],
  forms: ['Case definition', 'Decide who counts as a case before you call anyone. For each sign, choose Must have, Counts toward or Not used, set the time window, then lock it. Every count after that uses it.'],
  phone: ['Phone', 'Pick how to ask each question. Open questions let people remember on their own; leading ones put words in their mouths.'],
  ll: ['Line list', 'This works like a spreadsheet. Tap a column name to sort it, the funnel to filter it, and a row to highlight it. The formula bar takes formulas such as =COUNTIF(B:B,"Y").'],
  graph: ['Epi curve', 'The game draws the curve from your line list. You pick a bin width that shows the shape honestly, then say what the shape means.'],
  lab: ['Lab portal', 'Results post here when they’re ready. Check them against your case definition.'],
  tables: ['Analysis', 'The software built this table from your line list. Work one row by hand so you know what the numbers mean, then say what the table shows.'],
  brief: ['Briefing', 'Your briefing pulls in your own findings. Choose what to tell the health officer and send it before the deadline on your case clock.'],
  debrief: ['After-action review', 'Your score and what each choice cost or earned. The biggest point losses are at the top.']
};
function tip(kase, app, over) {
  if (!on()) return '';
  const s = seen()[kase] || {};
  if (!s.desk && app !== 'debrief') app = 'desk';
  if (s[app]) return '';
  const t = (over && over[app]) || TIPS[app]; if (!t) return '';
  const order = Object.keys(TIPS); const n = order.indexOf(app) + 1;
  return `<div class="tip" role="note" aria-label="Tip: ${esc(t[0])}"><div><span class="eyebrow">Tip${n > 0 ? ` ${n} of ${order.length}` : ''} · ${esc(t[0])}</span><p>${esc(t[1])}</p></div><div class="row"><button class="btn sm primary" data-tour="ok" data-app="${esc(app)}">Got it</button><button class="btn sm" data-tour="off">Turn tips off</button></div></div>`;
}
// The switch and the practice offer, for the start screen.
function startHTML(kase) {
  const pr = practiceOff() ? '' : (() => {
    const p = new URLSearchParams(location.search); p.delete('tips'); p.set('back', kase);
    return `<div class="note practice"><b>New to outbreak cases?</b> Try the practice case first. It takes about 5 minutes, walks you through every app with hints, and isn’t scored. <a class="btn sm" href="../practice/?${esc(p.toString())}">Open the practice case</a></div>`;
  })();
  return `<div class="tourstart">${pr}<label class="tipswitch"><input type="checkbox" data-tour="toggle" ${on() ? 'checked' : ''}> Show a tip the first time I open each app</label></div>`;
}
function trayHTML() { return `<button class="trayb" data-tour="again" aria-label="Show the tip for this app">Tips</button>`; }
function bind(kase, getApp, rerender, toast) {
  if (bind.done) return; bind.done = true;
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-tour]'); if (!el) return; const a = el.dataset.tour;
    if (a === 'ok') { markSeen(kase, el.dataset.app, true); rerender(); return; }
    if (a === 'off') { setOn(false); rerender(); if (toast) toast('Tips are off. Tap Tips in the bar to see one again.'); return; }
    if (a === 'again') { setOn(true); markSeen(kase, getApp() || 'desk', false); rerender(); const t = document.querySelector('.tip'); if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'nearest' }); } return; }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.tour === 'toggle') { setOn(t.checked); if (t.checked) { const s = seen(); delete s[kase]; put(K_SEEN, JSON.stringify(s)); } } });
}
IC.Tour = { on, setOn, tip, startHTML, trayHTML, bind, practiceOff, TIPS };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
