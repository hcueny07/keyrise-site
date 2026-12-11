/* "Documents from your agent" on the client's private link (Dec 6, RHM-D; needs schema-81 and the packet-download
   function). Include on portal.html after the main script: <script src="portal-packets.js" defer></script>
   Lists the agent's packets shared on this deal (client_packets(t)): a buyer guide, what to expect at closing, a
   vendor list. Each opens through packet-download, which checks the link again and hands out a 10-minute link to
   the PDF. Quiet when nothing is shared or schema-81 isn't applied yet. */
(function () {
  var SB = 'https://ovwsmktnufozcyaqaqfz.supabase.co';
  var KEY = 'sb_publishable_IvKFJC5hSi_ydgtLY5wk-A_FeJHikgb';
  var hash = new URLSearchParams(location.hash.slice(1));
  var token = hash.get('t');
  var demo = hash.get('demo');
  if (!token && !demo) return;
  var es = (function () { try { var s = localStorage.getItem('vinto-lang'); if (s) return s === 'es'; } catch (e) {} return /^es/i.test(navigator.language || ''); })();
  var W = es
    ? { eyebrow: 'Documentos de tu agente', h: 'Guías y papeles para guardar', open: 'Abrir', note: 'Archivos PDF que tu agente compartió contigo.' }
    : { eyebrow: 'Documents from your agent', h: 'Guides and papers to keep', open: 'Open', note: 'PDFs your agent shared with you.' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function card(list) {
    var rows = list.map(function (p) {
      var href = p.id === 'sample' ? '#' : SB + '/functions/v1/packet-download?t=' + encodeURIComponent(token) + '&p=' + encodeURIComponent(p.id);
      return '<div class="row" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)">' +
        '<div style="min-width:0"><b>' + esc(p.name) + '</b></div>' +
        '<a class="btn" style="margin-top:0;padding:9px 16px;font-size:14px;text-decoration:none" target="_blank" rel="noopener" href="' + href + '">' + W.open + '</a></div>';
    }).join('');
    return '<section class="card" id="packetsCard"><div class="eyebrow">' + W.eyebrow + '</div><h2>' + W.h + '</h2><p class="sub">' + W.note + '</p><div style="margin-top:8px">' + rows + '</div></section>';
  }
  function place(html) {
    if (document.getElementById('packetsCard')) return;
    var app = document.getElementById('app');
    var before = document.getElementById('qaCard') || document.getElementById('teamCard');
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var el = holder.firstChild;
    if (before && before.parentNode) before.parentNode.insertBefore(el, before);
    else if (app) app.appendChild(el);
  }
  function load() {
    if (demo) {
      place(card([{ id: 'sample', name: 'Buyer guide: Keyridge Demo Realty' }, { id: 'sample', name: 'What to expect at closing' }]));
      return;
    }
    fetch(SB + '/rest/v1/rpc/client_packets', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (list) { if (list && list.length) place(card(list.slice(0, 12))); })
      .catch(function () {});
  }
  // Wait for the portal's own cards to draw (up to 10 seconds), then add ours.
  var tries = 0;
  (function wait() {
    var app = document.getElementById('app');
    if (app && !app.querySelector('.center') && app.children.length) return load();
    if (++tries < 40) setTimeout(wait, 250);
  })();
})();
