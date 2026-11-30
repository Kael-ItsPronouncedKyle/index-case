/* Index Case: the Mail app's inbox, shared by every case. Load after export.js.
   On a laptop the inbox and the open message sit side by side. On a phone the inbox fills the window;
   tapping a message opens it on its own, and "Inbox" goes back. Tags show what still needs a reply,
   what you've answered and what carries a file; tabs narrow the list to Needs reply or Unread.
   IC.Mailbox.html({ ms, S, extra, esc }) where ms is the case's message list (newest first),
   S the case state (read, mailOpen, mailView, mailTab) and extra(m) the case's buttons or reply form
   for one message. A message "needs a reply" while its extra() still holds a Send reply button. */
(function (IC) {
'use strict';
function phone() { try { return !!(window.matchMedia && matchMedia('(max-width: 900px)').matches); } catch (e) { return false; } }
const needs = h => /data-act="(trap|push)"/.test(h);
function html(o) {
  const { ms, S, extra, esc } = o;
  if (!ms.find(m => m.id === S.mailOpen)) S.mailOpen = ms[0].id;
  const tab = S.mailTab || 'all'; const reading = S.mailView === 'read';
  const m = ms.find(x => x.id === S.mailOpen);
  if (!phone() || reading) S.read[m.id] = true;
  const ex = {}; ms.forEach(x => { ex[x.id] = extra(x); });
  const nNeed = ms.filter(x => needs(ex[x.id])).length, nUnread = ms.filter(x => !S.read[x.id]).length;
  const list = ms.filter(x => tab === 'need' ? needs(ex[x.id]) : tab === 'unread' ? !S.read[x.id] : true);
  const tags = x => {
    const t = [];
    if (needs(ex[x.id])) t.push('<span class="mtag need">Needs reply</span>');
    else if (x.trap || x.push) t.push('<span class="mtag done">Replied</span>');
    if (x.attach) t.push('<span class="mtag file"><span aria-hidden="true">📎</span> File</span>');
    return t.length ? `<span class="mtags">${t.join('')}</span>` : '';
  };
  const items = list.map(x => `<button class="mitem ${S.read[x.id] ? '' : 'unread'}" data-act="mail" data-id="${x.id}" ${x.id === m.id ? 'aria-current="true"' : ''}><span class="from"><b>${S.read[x.id] ? '' : '<span class="dot" aria-hidden="true"></span>'}${esc(x.from)}</b><span class="small muted">${x.time}</span></span><span class="subj">${esc(x.subj)}</span><span class="prev">${esc(x.body[x.body.length - 1])}</span>${tags(x)}<span class="sr-only">${S.read[x.id] ? '' : 'Unread.'}</span></button>`).join('')
    || `<p class="mempty">${tab === 'need' ? 'Nothing needs a reply right now.' : 'You’ve opened every message.'}</p>`;
  const tabBtn = (v, label, n) => `<button class="mtab" data-act="mailtab" data-v="${v}" aria-pressed="${tab === v}">${label}${n != null ? ` <span class="mono">${n}</span>` : ''}</button>`;
  const tabs = `<div class="mtabs" role="group" aria-label="Show">${tabBtn('all', 'All', ms.length)}${tabBtn('need', 'Needs reply', nNeed)}${tabBtn('unread', 'Unread', nUnread)}</div>`;
  const reader = `<article class="mread"><button class="mback" data-act="inbox"><span aria-hidden="true">←</span> Inbox</button><h1 style="font-size:22px">${esc(m.subj)}</h1><div class="who"><span class="av" style="background:${m.av}">${m.ini}</span><div><div style="font-weight:600">${esc(m.from)}</div><div class="small muted">to you · ${m.time}</div></div></div>${tags(m)}${m.body.map(p => `<p>${esc(p)}</p>`).join('')}${ex[m.id]}</article>`;
  return { right: `${nUnread} unread`, body: `<div class="mail${reading ? ' reading' : ''}"><div class="mlist" id="inbox">${tabs}${items}</div>${reader}</div>` };
}
IC.Mailbox = { html, phone, needs };
})(typeof IC !== 'undefined' ? IC : (window.IC = window.IC || {}));
