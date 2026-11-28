// Password lock for the whole site (Vercel Routing Middleware, free on the Hobby plan).
//
// Off until the SITE_PASSWORD environment variable is set in the Vercel project
// (Settings > Environment Variables), followed by a redeploy. While it is unset, every page
// opens as before. The password never lives in this repository.
//
// Visitors get the browser's own sign-in box. The username can be anything unless
// SITE_USERNAME is also set; only the password is checked. To turn the lock off again,
// delete SITE_PASSWORD and redeploy.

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

export default function middleware(request) {
  const env = (globalThis.process && globalThis.process.env) || {};
  const password = env.SITE_PASSWORD;
  if (!password) return carryOn();

  // Vercel's own analytics script and its page-view reports stay open.
  const path = new URL(request.url).pathname;
  if (path.startsWith('/_vercel/')) return carryOn();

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
