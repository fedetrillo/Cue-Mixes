// closeout.js: when LUNA closes this page (window closed, Add On unloaded or LUNA quitting),
// close every connection the page opened to LUNA, so nothing keeps running or holding memory.
(function () {
  'use strict';
  let done = false;
  function closeAll() {
    if (done) return; done = true;
    try {
      const clients = (window.Luna && typeof Luna.clients === 'function') ? Luna.clients() : [];
      for (const c of clients) { try { c.close(); } catch (e) { /* already closed */ } }
    } catch (e) { /* nothing to close */ }
  }
  window.addEventListener('pagehide', closeAll);
  window.addEventListener('beforeunload', closeAll);
})();

// Life log, for support: when this page loaded, when it was hidden and shown, and whether it
// kept running while closed. Kept in this Add On's own storage (last 60 events), and added to
// the Alt-click report. A page LUNA really unloads on close shows a new "load" each time it is
// opened again and no "alive" lines while it was closed.
(function () {
  'use strict';
  const KEY = 'addon.lifelog';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { list = []; }
  const inst = (location.search.match(/add_on_inst=([^&]+)/) || [])[1] || '';
  const add = (ev) => {
    list.push(`${new Date().toISOString().slice(5, 19)} ${ev}`);
    if (list.length > 60) list = list.slice(-60);
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* full or blocked */ }
  };
  add(`load inst=${inst.slice(0, 8)} ${navigator.platform}`);
  document.addEventListener('visibilitychange', () => add(document.visibilityState));
  window.addEventListener('pagehide', () => add('pagehide'));
  // While hidden, one line a minute proves the page is still running after its window closed.
  setInterval(() => { if (document.visibilityState === 'hidden') add('alive (hidden)'); }, 60000);
  window.AddOnLife = { log: () => list.slice() };
})();
