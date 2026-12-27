// Loads a built Index Case page in jsdom (no browser needed) and gives small helpers to play it.
const fs = require('fs'), path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const ROOT = path.join(__dirname, '..');

function open(page, query, opts = {}) {
  const file = path.join(ROOT, page === 'picker' ? 'index.html' : page + '/index.html');
  const html = fs.readFileSync(file, 'utf8');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(e.message || String(e)));
  vc.on('error', e => errors.push(String(e)));
  const url = 'https://index-case.test/' + (page === 'picker' ? '' : page + '/') + (query || '');
  const dom = new JSDOM(html, {
    url, runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      if (opts.storage) for (const [k, v] of Object.entries(opts.storage)) w.localStorage.setItem(k, v);
      w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = function () {};
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      w.CSS = w.CSS || {}; w.CSS.escape = w.CSS.escape || (s => String(s).replace(/["\\\]\[]/g, '\\$&'));
      // expose the case's live state through the hot-reload hook the cases already support
      w.claude = { hot: { snapshot(fn) { w.__getS = fn; } } };
      w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
    }
  });
  const w = dom.window, d = w.document;
  const api = {
    dom, w, d, errors,
    S: () => (w.__getS ? w.__getS().S : null),
    q: sel => d.querySelector(sel), qa: sel => [...d.querySelectorAll(sel)],
    text: () => d.getElementById('win') ? d.getElementById('win').textContent : d.body.textContent,
    html: () => d.getElementById('win') ? d.getElementById('win').innerHTML : d.body.innerHTML,
    click(sel) { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('no element ' + sel); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return el; },
    act(act, extra) { let sel = `[data-act="${act}"]`; if (extra) for (const [k, v] of Object.entries(extra)) sel += `[data-${k}="${v}"]`; return api.click(sel); },
    has(act, extra) { let sel = `[data-act="${act}"]`; if (extra) for (const [k, v] of Object.entries(extra)) sel += `[data-${k}="${v}"]`; return !!d.querySelector(sel); },
    type(sel, value) { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('no field ' + sel); el.value = value; el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); return el; },
    // for each multiple-choice answer picked: was it the longest or the shortest option on screen? (run.js uses this)
    picks: [],
    check(sel, on = true) { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('no box ' + sel); if (el.type === 'radio') { const L = [...d.querySelectorAll('input[type="radio"]')].filter(x => x.name === el.name).map(x => [x, (x.closest('label') || x).textContent.trim().length]); const mine = (L.find(x => x[0] === el) || [0, 0])[1]; if (L.length > 1 && !/^def-/.test(el.name)) api.picks.push({ name: el.name, longest: L.every(x => x[0] === el || x[1] < mine), shortest: L.every(x => x[0] === el || x[1] > mine) }); } el.checked = on; el.dispatchEvent(new w.Event('change', { bubbles: true })); el.dispatchEvent(new w.Event('input', { bubbles: true })); return el; },
    select(sel, value) { const el = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!el) throw new Error('no select ' + sel); el.value = value; el.dispatchEvent(new w.Event('change', { bubbles: true })); return el; },
    close() { w.close(); }
  };
  return api;
}
module.exports = { open, ROOT };
