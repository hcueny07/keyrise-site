/* Spanish on the client's private link, chosen by the agent (Dec 6, RHM-D; needs schema-81).
   Include on portal.html after the main script: <script src="portal-i18n.js" defer></script>
   1. Asks client_prefs(t) which language the agent picked for this client. If it differs from what the page is
      showing and the client hasn't picked one themselves (the English/Español button), it switches once.
   2. When the page is in Spanish, translates the words the main page's dictionary doesn't cover yet (closing
      checklist, document requests, partner updates, the wire-fraud pin, packets) from i18n-es.json, which is
      generated from the app's supabase/functions/_shared/es.json (node scripts/gen_es.mjs <website folder>).
   Quiet when schema-81 isn't applied yet. Never changes dates: they're the agent-confirmed ones from the page. */
(function () {
  var BASE = 'https://ovwsmktnufozcyaqaqfz.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_IvKFJC5hSi_ydgtLY5wk-A_FeJHikgb';
  var hash = new URLSearchParams(location.hash.slice(1));
  var token = hash.get('t');
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var shown = get('vinto-lang') || (/^es/i.test(navigator.language || '') ? 'es' : 'en');

  // The client's own pick always wins over the agent's.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('#langBtn')) set('vinto-lang-chosen', '1');
  }, true);

  if (token && /^[A-Za-z0-9_.-]{32,64}$/.test(token) && !get('vinto-lang-chosen')) {
    fetch(BASE + 'client_prefs', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (p) {
        var want = p && (p.lang === 'es' || p.lang === 'en') ? p.lang : null;
        if (!want || want === shown) return;
        var once = 'vinto-lang-auto-' + token.slice(0, 8);
        try { if (sessionStorage.getItem(once)) return; sessionStorage.setItem(once, '1'); } catch (e) { return; }
        set('vinto-lang', want);
        location.reload();
      })
      .catch(function () {});
  }

  if (shown !== 'es') return;
  var DICT = {}, PATS = [];
  function tx(s) {
    var k = s.trim();
    if (!k) return s;
    if (DICT[k]) return s.replace(k, DICT[k]);
    for (var i = 0; i < PATS.length; i++) if (PATS[i][0].test(k)) return s.replace(k, k.replace(PATS[i][0], PATS[i][1]));
    // "Appraisal received · Not clear to close yet": translate each part.
    if (k.indexOf(' · ') > 0) { var parts = k.split(' · '), out = parts.map(function (x) { return tx(x); }); if (out.join('|') !== parts.join('|')) return s.replace(k, out.join(' · ')); }
    return s;
  }
  function run(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var v = tx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  }
  fetch('i18n-es.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j) return;
      var add = function (o) { for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) DICT[k] = o[k]; };
      add(j.labels || {}); add(j.portal || {});
      // The app writes straight quotes in some places and curly ones in others: accept both.
      for (var k in DICT) if (/’/.test(k)) DICT[k.replace(/’/g, "'")] = DICT[k];
      for (var p in j.patterns || {}) PATS.push([new RegExp(p), j.patterns[p]]);
      var app = document.getElementById('app');
      run(app);
      if (app && window.MutationObserver) new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === 'characterData') { var v = tx(m.target.nodeValue); if (v !== m.target.nodeValue) m.target.nodeValue = v; }
          else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 3) { var v2 = tx(n.nodeValue); if (v2 !== n.nodeValue) n.nodeValue = v2; } else if (n.nodeType === 1) run(n); });
        });
      }).observe(app, { childList: true, subtree: true, characterData: true });
    })
    .catch(function () {});
})();
