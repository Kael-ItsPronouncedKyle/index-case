// Checks the password lock in middleware.js: open while SITE_PASSWORD is unset, locked once it is set.
// Usage: node tests/middleware-test.js
const fs = require('fs'); const path = require('path'); const os = require('os');

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'middleware.js'), 'utf8');
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mw-')), 'middleware.mjs');
  fs.writeFileSync(tmp, src);
  const mw = (await import('file://' + tmp)).default;
  const problems = []; const fail = m => { problems.push(m); console.log('FAIL', m); };
  const req = (p, auth) => new Request('https://index-case.vercel.app' + p, { headers: auth ? { authorization: auth } : {} });
  const basic = (u, p) => 'Basic ' + Buffer.from(u + ':' + p, 'utf8').toString('base64');
  const passes = r => r.status === 200 && r.headers.get('x-middleware-next') === '1';

  delete process.env.SITE_PASSWORD; delete process.env.SITE_USERNAME;
  for (const p of ['/', '/banquet/', '/instructor/', '/robots.txt']) if (!passes(mw(req(p)))) fail(`unset: ${p} should open`);

  process.env.SITE_PASSWORD = 'pä55 word:x';
  let r = mw(req('/banquet/'));
  if (r.status !== 401) fail(`set: no password should get 401, got ${r.status}`);
  if (!/^Basic /.test(r.headers.get('www-authenticate') || '')) fail('set: 401 should ask for Basic sign-in');
  if (r.headers.get('x-middleware-next')) fail('set: 401 must not carry on');
  if (mw(req('/', basic('student', 'wrong'))).status !== 401) fail('set: wrong password should get 401');
  if (mw(req('/', basic('student', 'pä55 word:'))).status !== 401) fail('set: near-miss password should get 401');
  if (mw(req('/', 'Basic !!!notbase64')).status !== 401) fail('set: junk header should get 401');
  if (!passes(mw(req('/hotel/', basic('anyone', 'pä55 word:x'))))) fail('set: right password should open');
  if (!passes(mw(req('/_vercel/insights/script.js')))) fail('set: analytics script should stay open');
  const prev = (src.match(/const PREVIEW = '([^']*)'/) || [])[1];
  const built = (fs.readFileSync(path.join(__dirname, '..', 'build.sh'), 'utf8').match(/^PREVIEW=(\S+)/m) || [])[1];
  if (prev) {
    if ('/' + built + '/' !== prev) fail(`test copy path differs: middleware ${prev}, build.sh ${built}`);
    for (const p of [prev, prev + 'banquet/', prev.slice(0, -1)]) if (!passes(mw(req(p)))) fail(`set: test copy ${p} should open`);
    if (mw(req(prev.slice(0, -2) + '/')).status !== 401) fail('set: a near-miss test copy path should get 401');
    if (mw(req('/instructor/' + prev)).status !== 401) fail('set: test copy path elsewhere in the URL should get 401');
    const st = await mw(req(prev + 'lock-status')).text();
    if (!/is set/.test(st) || /pä55/.test(st)) fail('lock-status should say set and never show the password');
    if (fs.existsSync(path.join(__dirname, '..', built, 'instructor'))) fail('test copy must not include the instructor page');
  }

  process.env.SITE_USERNAME = 'jenn';
  if (mw(req('/', basic('anyone', 'pä55 word:x'))).status !== 401) fail('username set: wrong username should get 401');
  if (!passes(mw(req('/', basic('jenn', 'pä55 word:x'))))) fail('username set: right pair should open');

  delete process.env.SITE_PASSWORD; delete process.env.SITE_USERNAME;
  process.env.INSTRUCTOR_PASSWORD = 'teach-only';
  if (mw(req('/instructor/')).status !== 401) fail('instructor lock: no password should get 401');
  if (mw(req('/instructor/', basic('x', 'pä55 word:x'))).status !== 401) fail('instructor lock: the student password should not open it');
  if (!passes(mw(req('/instructor/', basic('x', 'teach-only'))))) fail('instructor lock: right password should open');
  if (!passes(mw(req('/banquet/')))) fail('instructor lock alone: cases stay open');
  delete process.env.INSTRUCTOR_PASSWORD;
  console.log(problems.length ? `${problems.length} lock problem(s)` : 'password lock: all checks passed');
  process.exit(problems.length ? 1 : 0);
})();
