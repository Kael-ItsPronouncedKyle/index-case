// Many-dataset check: node tests/seeds.js <case> <level> <runs>. One process per case and level keeps memory flat.
const [kase, lv, n] = [process.argv[2], process.argv[3], +process.argv[4] || 10];
const play = require('./play-' + kase).play;
const out = { runs: 0, fails: {}, scores: { good: [], sloppy: [] }, badText: 0 };
for (let i = 0; i < n; i++) for (const profile of ['good', 'sloppy']) {
  try {
    const r = play(lv, { profile }); out.runs++; out.scores[profile].push(r.score);
    const t = r.g.d.getElementById('win').textContent;
    if (/\b(NaN|undefined|Infinity|null)\b/.test(t) || r.g.errors.length) out.badText++;
    if (profile === 'good' && r.score < 95) out.fails['good scored ' + r.score + ' (' + r.S.seed + ')'] = 1;
    r.g.close();
  } catch (e) { const k = profile + ': ' + e.message.slice(0, 90); out.fails[k] = (out.fails[k] || 0) + 1; }
}
const rng = a => a.length ? Math.min(...a) + '-' + Math.max(...a) : '';
console.log(`${kase}/${lv}: ${out.runs} runs, good ${rng(out.scores.good)}, sloppy ${rng(out.scores.sloppy)}, odd text ${out.badText}`, Object.keys(out.fails).length ? JSON.stringify(out.fails) : '');
