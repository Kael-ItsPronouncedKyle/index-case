// Small helpers the scripted playthroughs share.
function rr(a, n1, c, n0) { return (a / n1) / (c / n0); }
function katz(a, n1, c, n0) { const r = rr(a, n1, c, n0); const se = Math.sqrt(1 / a - 1 / n1 + 1 / c - 1 / n0); return { lo: Math.exp(Math.log(r) - 1.96 * se), hi: Math.exp(Math.log(r) + 1.96 * se) }; }
function or(a, b, c, d) { return (a * d) / (b * c); }
function woolf(a, b, c, d) { const o = or(a, b, c, d); const se = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d); return { lo: Math.exp(Math.log(o) - 1.96 * se), hi: Math.exp(Math.log(o) + 1.96 * se) }; }
// strata: [[a, b, c, d], ...] with a = exposed cases, b = exposed non-cases, c = unexposed cases, d = unexposed non-cases
function mhRR(strata) { let n = 0, m = 0; strata.forEach(([a, b, c, d]) => { const N = a + b + c + d; if (!N) return; n += a * (c + d) / N; m += c * (a + b) / N; }); return n / m; }
function mhOR(strata) { let n = 0, m = 0; strata.forEach(([a, b, c, d]) => { const N = a + b + c + d; if (!N) return; n += a * d / N; m += b * c / N; }); return n / m; }
function median(xs) { const s = xs.slice().sort((a, b) => a - b); if (!s.length) return NaN; const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function nums(t) { return (t.match(/-?\d+(\.\d+)?/g) || []).map(Number); }
function assert(ok, what) { if (!ok) throw new Error('step failed: ' + what); }
// Open every mail that holds a reply choice and answer it with the profile's pick (or the first option).
function answerTraps(g, pick, log) {
  for (let round = 0; round < 3; round++) {
    g.act('open', { id: 'mail' });
    const ids = g.qa('[data-act="mail"]').map(b => b.dataset.id);
    let answered = 0;
    for (const id of ids) {
      g.act('mail', { id });
      const radios = g.qa('input[data-trap]'); if (!radios.length) continue;
      const tid = radios[0].dataset.trap;
      const want = pick[tid]; if (want === null) continue; const r = radios.find(x => x.value === want) || radios[0];
      g.check(r); g.act('trap', { id: tid }); answered++;
      if (log) log.push(`${tid}: ${r.value}`);
    }
    if (!answered) break;
  }
}
module.exports = { rr, katz, or, woolf, mhRR, mhOR, median, nums, assert, answerTraps };
