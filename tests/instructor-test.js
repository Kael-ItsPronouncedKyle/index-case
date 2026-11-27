// Checks the instructor page: links, loading CSVs, flags, re-marking, gradebook output.
const { open } = require('./harness');
const fs = require('fs');
module.exports = async function (csvTexts) {
  const g = open('instructor', '');
  const problems = [];
  const link = g.q('#lk1').textContent;
  if (!/banquet\/\?level=mph$/.test(link)) problems.push('default Banquet link is ' + link);
  g.select('#l-level', 'epi'); g.select('#l-data', 'word'); g.type('#l-word', 'sec 2!'); g.select('#l-tries', '1');
  const l2 = g.q('#lk3').textContent; if (!/mainstreet\/\?level=epi&data=sec2&tries=1$/.test(l2)) problems.push('custom link ' + l2);
  // load files through the page's own loader
  const files = csvTexts.map((t, i) => ({ name: 'f' + i + '.csv', text: async () => t }));
  const input = g.q('#files'); Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new g.w.Event('change', { bubbles: true }));
  await new Promise(r => setTimeout(r, 50));
  const rows = g.qa('#scores tbody tr');
  if (!rows.length) problems.push('no score rows: ' + g.q('#load-status').textContent);
  const status = g.q('#load-status').textContent;
  return { g, problems, rows: rows.length, status };
};
