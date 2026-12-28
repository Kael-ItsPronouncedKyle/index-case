/* Index Case: what students write (bottom line, limitations, defense of a call). Load after export.js.
   The game does NOT score writing: matching words can't tell a good answer from a wrong one that uses the
   right terms. Instead the review shows the student's words next to a strong answer and a few things to
   check, and the instructor marks the writing from the results file.
   What the game still does with the words:
     enough(text, n)      at least n different words, so a box can't be filled with one word repeated
     risk(text, rules)    a plain-language heads-up when a line reads like advice that could make people
                          sick, or names the wrong source. It never changes the score, it can be wrong,
                          and it goes into the results file so the instructor reads that answer first. */
(function (IC) {
'use strict';
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function words(t) { return String(t || '').toLowerCase().replace(/[’']/g, '').match(/[a-z0-9\u00C0-\u024F]+/g) || []; }
function enough(t, n) { return new Set(words(t)).size >= n; }
// A clause with one of these is telling people NOT to do something, or adds a condition; leave it alone.
const NEG = /\b(no|not|never|none|nobody|nothing|don.?t|doesn.?t|didn.?t|won.?t|can.?t|cannot|isn.?t|aren.?t|wasn.?t|weren.?t|shouldn.?t|mustn.?t|stop|stopped|avoid|without|skip|instead|rather|unless|until|after|once|when|if|before|closed?|closing|shut|throw|thrown|discard|ban|banned|hold off|keep .{0,30} off)\b/i;
function clauses(t) { return String(t || '').split(/[.;!?\n]+|\bbut\b|,\s*(?:and|so)\b/i).map(x => x.trim()).filter(Boolean); }
// rules: [[RegExp, what it reads like], ...]. One line per rule at most.
function risk(t, rules) {
  const cs = clauses(t); const out = [];
  rules.forEach(([re, say]) => { if (cs.some(c => re.test(c) && !NEG.test(c)) && !out.includes(say)) out.push(say); });
  return out;
}
/* items: [{ label, text, model, checks: [...], flags: [...] }] */
function reviewHTML(items) {
  const list = items.filter(x => x.text);
  if (!list.length) return '';
  return `<h2 style="font-size:17px;margin-top:6px">What you wrote</h2><p class="small muted" style="margin:0;max-width:66ch">The game doesn’t score your writing, so it isn’t in the total above. Compare your words with a strong answer. Your instructor can read and mark yours from the results file.</p>` +
    list.map(x => `<section class="food written" style="padding:14px 16px;display:grid;gap:10px;max-width:66ch"><h3 style="font-size:15px;margin:0">${esc(x.label)}</h3>
      <div><span class="eyebrow">Yours</span><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.text)}</div></div>
      ${(x.flags || []).map(f => `<div class="note warn"><b>Read this one again.</b> ${esc(f)}</div>`).join('')}
      <div><span class="eyebrow">A strong answer</span><div>${esc(x.model)}</div></div>
      <div><span class="eyebrow">Does yours</span><ul style="margin:4px 0 0;padding-left:20px;display:grid;gap:2px">${x.checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></section>`).join('');
}
// The line shown when a message was never answered: what a good reply was, and why.
function unansweredHTML(t) {
  const best = t.opts.reduce((a, b) => b[2] > a[2] ? b : a);
  const reply = /[.!?…]$/.test(best[1]) ? best[1] : best[1] + '.';
  return `You never replied. A good reply: “${esc(reply)}” ${esc(best[4].replace(/^Right\.\s*/, ''))}`;
}
// "an 8%", "an 11%", "an 18%", "a 15%"
const anum = n => (/^8|^1[18]$/.test(String(n)) ? 'an ' : 'a ') + n;
// An answer choice set inside a sentence: only its first letter drops to lower case.
const midSentence = t => t ? t[0].toLowerCase() + t.slice(1) : '';
const NOTE = 'The game doesn’t score what you write. Your review shows a strong answer next to yours, and your instructor can read and mark your words.';
IC.Written = { NOTE, anum, midSentence, enough, risk, reviewHTML, unansweredHTML };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
