/* Index Case pilot data, shared by every case. Load after export.js.
   1) Time in each app: each case calls IC.Pilot.track(S) whenever it redraws. The time since the last
      redraw goes to the app that was open. A gap over 10 minutes counts as 10 (the student was away),
      and time with the tab hidden doesn't count.
   2) A short exit survey on the debrief. Each case's ICExport.annotate(fields) adds the answers
      to the run's saved record, so they land in the CSV. Answering is optional.
   Like everything else, it stays in the browser until the student hands in the file. */
(function (IC) {
'use strict';
const CAP = 10 * 60 * 1000;
let hiddenAt = null, hiddenTotal = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (hiddenAt) { hiddenTotal += Date.now() - hiddenAt; hiddenAt = null; }
});
function track(S) {
  if (!S || !S.level || S.scored) { if (S) { S._tApp = null; S._tAt = null; } return; }
  const t = Date.now();
  S.time = S.time || {};
  if (S._tApp && S._tAt) {
    let d = t - S._tAt - hiddenTotal;
    if (d > 0) S.time[S._tApp] = (S.time[S._tApp] || 0) + Math.min(d, CAP);
  }
  hiddenTotal = 0;
  S._tApp = S.app; S._tAt = t;
}
// CSV fields from the run's state. appNames maps app keys to the names students see.
function cols(S, appNames) {
  const t = S.time || {}; const keys = Object.keys(t).filter(k => t[k] > 0);
  const min = ms => Math.round(ms / 6000) / 10;
  const total = keys.reduce((a, k) => a + t[k], 0);
  keys.sort((a, b) => t[b] - t[a]);
  return {
    time_by_app: keys.length ? keys.map(k => `${(appNames && appNames[k]) || k} ${min(t[k])}`).join('; ') : null,
    active_minutes: keys.length ? min(total) : null,
    link_level: IC.Link && IC.Link.level ? IC.Link.NAMES[IC.Link.level] : null,
    data_mode: IC.Link ? IC.Link.dataMode() : null,
    survey_difficulty: S.survey ? S.survey.difficulty || null : null,
    survey_stuck: S.survey ? S.survey.stuck || null : null,
    survey_comment: S.survey ? S.survey.comment || null : null
  };
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// stuckOptions: [[value, label], ...], the parts of this case.
function surveyHTML(S, stuckOptions) {
  const v = S.survey || {};
  if (v.saved) return `<section class="food" aria-labelledby="pilot-h" style="padding:14px 16px;max-width:760px"><h2 id="pilot-h" style="font-size:17px;margin:0">Thanks for the feedback</h2><p class="small muted" style="margin:4px 0 0">Your answers are in your results file.</p></section>`;
  const diff = [['1', '1, easy'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5, very hard']];
  return `<section class="food" aria-labelledby="pilot-h" style="padding:16px;display:flex;flex-direction:column;gap:12px;max-width:760px">
    <div><span class="eyebrow">Optional, about one minute</span><h2 id="pilot-h" style="font-size:17px;margin-top:4px">Three questions about this case</h2>
    <p class="small muted" style="margin:4px 0 0">Your answers go in your results file and help your instructor see where the case needs work. They don’t change your score.</p></div>
    <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">How hard was it?</legend><div class="row">${diff.map(([k, l]) => `<label class="small" style="display:flex;gap:6px;align-items:center"><input type="radio" name="pilot-diff" value="${k}"${v.difficulty === k ? ' checked' : ''}>${l}</label>`).join('')}</div></fieldset>
    <label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">Where did you get stuck the longest?<select id="pilot-stuck"><option value="">Choose one</option>${stuckOptions.map(([k, l]) => `<option value="${esc(l)}"${v.stuck === l ? ' selected' : ''}>${esc(l)}</option>`).join('')}<option value="Nowhere"${v.stuck === 'Nowhere' ? ' selected' : ''}>Nowhere in particular</option></select></label>
    <label style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px">Was anything confusing or broken?<textarea id="pilot-comment" rows="3" maxlength="600">${esc(v.comment || '')}</textarea></label>
    <div class="row"><button class="btn" data-act="pilotsave">Save my answers</button></div>
  </section>`;
}
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-act="pilotsave"]'); if (!el || !window.ICExport || !window.ICExport.annotate) return;
  const r = document.querySelector('input[name="pilot-diff"]:checked');
  const s = document.getElementById('pilot-stuck'), c = document.getElementById('pilot-comment');
  const fields = { difficulty: r ? r.value : '', stuck: s ? s.value : '', comment: c ? c.value.trim().slice(0, 600) : '', saved: true };
  window.ICExport.annotate(fields);
});

IC.Pilot = { track, cols, surveyHTML };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
