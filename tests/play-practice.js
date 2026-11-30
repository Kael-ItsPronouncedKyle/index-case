// Plays the practice case start to finish through its buttons, and checks the line list's formula bar.
const { open } = require('./harness');
function play() {
  const problems = []; const fail = m => problems.push('practice: ' + m);
  const g = open('practice', '?back=banquet');
  g.act('mail', { id: 'p2' }); g.check('input[data-trap][value="lead"]'); g.act('trap', { id: 'p2' });
  if (!/one person’s theory is a lead/i.test(g.text())) fail('no feedback on the coworker reply');
  g.act('open', { id: 'forms' });
  g.check('[data-def="anyOf"][value="vomiting"]'); g.check('[data-def="anyOf"][value="diarrhea"]'); g.select('#winH', '12');
  g.act('lock'); if (!/10<\/b> of the 24/.test(g.html())) fail('the recommended definition should give 10 cases');
  g.act('open', { id: 'll' });
  const heads = g.qa('table.ll thead th').map(t => t.textContent.trim());
  const L = i => String.fromCharCode(65 + i);
  const ci = heads.indexOf('Case'), ei = heads.indexOf('Egg'); if (ci < 0 || ei < 0) fail('line list columns: ' + heads.join(','));
  g.type('[data-sh="fx"]', `=COUNTIFS(${L(ci)}:${L(ci)},"Y",${L(ei)}:${L(ei)},"Y")`);
  const out = g.q('#fxout').textContent; if (!/\b9\b/.test(out)) fail('formula bar shows ' + out);
  g.click('[data-sh="sort"]'); // tapping a column name sorts it and must not break anything
  g.type('[data-bind="count"]', '9'); g.act('count'); if (!/Right: 9/.test(g.text())) fail('count step');
  g.act('open', { id: 'graph' }); g.act('bin', { w: 1 }); g.check('input[name="shape"][value="point"]'); g.act('curve');
  if (!/one sharp peak/.test(g.text())) fail('curve step');
  g.act('open', { id: 'tables' }); g.type('[data-bind="ar"]', '64.3'); g.select('[data-bind="vehicle"]', 'eggs'); g.act('tab');
  if (!/Practice done/.test(g.text())) fail('table step');
  const back = g.q('a.btn.primary[href*="banquet"]'); if (!back) fail('no link back to the Banquet');
  if (g.errors.length) fail('page errors: ' + g.errors.slice(0, 3).join(' | '));
  g.close();
  return problems;
}
module.exports = { play };
