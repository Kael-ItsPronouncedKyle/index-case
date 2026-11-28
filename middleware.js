// Password lock for the whole site (Vercel Routing Middleware, free on the Hobby plan).
//
// Off until the SITE_PASSWORD environment variable is set in the Vercel project
// (Settings > Environment Variables), followed by a redeploy. While it is unset, every page
// opens as before. The password never lives in this repository.
//
// Visitors get the browser's own sign-in box. The username can be anything unless
// SITE_USERNAME is also set; only the password is checked. To turn the lock off again,
// delete SITE_PASSWORD and redeploy.
//
// INSTRUCTOR_PASSWORD (optional) puts a separate password on /instructor/ only.

// Same response that next() from @vercel/functions builds: carry on to the page as normal.
function carryOn() {
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}

// Compare without stopping at the first wrong character.
function same(a, b) {
  a = String(a); b = String(b);
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function decode(b64) {
  try {
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch (e) { return null; }
}

function ask(realm, text) {
  return new Response(text, {
    status: 401,
    headers: {
      'WWW-Authenticate': `Basic realm="${realm}", charset="UTF-8"`,
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function sentPassword(request) {
  const m = (request.headers.get('authorization') || '').match(/^Basic\s+(.+)$/i);
  if (!m) return null;
  const pair = decode(m[1].trim());
  if (pair === null) return null;
  const cut = pair.indexOf(':');
  return { user: cut < 0 ? pair : pair.slice(0, cut), pass: cut < 0 ? '' : pair.slice(cut + 1) };
}

// A test copy of the picker and the three cases (no instructor page), built by build.sh, that opens
// without the password so the live site can be checked while the lock is on. Anyone with this
// path can play the test copy. To remove it, delete this line, the PREVIEW lines in build.sh and
// the folder, then push.
const PREVIEW = '/check-vc32yf3ienjzb2ef3ogupb4dphi7/';

export default function middleware(request) {
  const env = (globalThis.process && globalThis.process.env) || {};
  const path = new URL(request.url).pathname;

  // Optional second lock on the instructor page (INSTRUCTOR_PASSWORD), so students who have the
  // site password still can't open it. Off until that variable is set.
  if (env.INSTRUCTOR_PASSWORD && /^\/instructor(\/|$)/.test(path)) {
    const got = sentPassword(request);
    if (got && same(got.pass, env.INSTRUCTOR_PASSWORD)) return carryOn();
    return ask('Index Case instructors', 'This page is for instructors. Ask the course lead for the instructor password.');
  }

  // Lock check page inside the test copy: says whether this code runs and whether SITE_PASSWORD
  // reached it. It never shows the password.
  if (PREVIEW && path === PREVIEW + 'lock-status') {
    return new Response('Lock code is running. SITE_PASSWORD is ' + (env.SITE_PASSWORD ? 'set' : 'not set') + '.\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const password = env.SITE_PASSWORD;
  if (!password) return carryOn();

  // Vercel's own analytics script and its page-view reports stay open.
  if (path.startsWith('/_vercel/')) return carryOn();
  if (PREVIEW && (path.startsWith(PREVIEW) || path + '/' === PREVIEW)) return carryOn();

  const auth = request.headers.get('authorization') || '';
  const m = auth.match(/^Basic\s+(.+)$/i);
  if (m) {
    const pair = decode(m[1].trim());
    if (pair !== null) {
      const cut = pair.indexOf(':');
      const user = cut < 0 ? pair : pair.slice(0, cut);
      const pass = cut < 0 ? '' : pair.slice(cut + 1);
      const wantUser = env.SITE_USERNAME;
      if (same(pass, password) && (!wantUser || same(user, wantUser))) return carryOn();
    }
  }

  return new Response('This site needs a password. Ask your instructor for it.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Index Case", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
