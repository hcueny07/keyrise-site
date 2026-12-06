/* Shared by the agent-facing pages (Dec 6): one place for the Vinto portal address, the header "Sign in" button and
   the same footer everywhere. Client pages (portal, party, open house…) don't load this.

   THE PORTAL SWITCH (Dec 6 audit). The computer portal is not open to agents yet, so nothing on the site may send an
   agent to a login wall. When Hudson says "portal live", change the one line below to true. That alone brings back
   the header Sign in button, the footer Sign in link, every block marked data-portal-on (the "On your computer"
   sections, the upload-page note, the set-password hint) and hides the data-portal-off stand-ins
   ("Open the Vinto app on your iPhone"). Links into the portal are <a data-portal="/path">; their href comes from
   PORTAL below, so the address lives only here. */
(function () {
  var PORTAL_LIVE = false;                       // <- flip to true when the portal is live
  var PORTAL = 'https://app.vintorealty.com';    // the portal address (only used when PORTAL_LIVE is true)
  window.VINTO_PORTAL = PORTAL_LIVE ? PORTAL : '';

  // Links that point into the portal: <a data-portal="/path">.
  [].forEach.call(document.querySelectorAll('a[data-portal]'), function (a) {
    a.href = PORTAL + (a.getAttribute('data-portal') || '/');
  });
  // Portal-only blocks and their stand-ins. The HTML ships in the "not live" state, so pages are right even without JS.
  [].forEach.call(document.querySelectorAll('[data-portal-on]'), function (el) { el.hidden = !PORTAL_LIVE; });
  [].forEach.call(document.querySelectorAll('[data-portal-off]'), function (el) { el.hidden = PORTAL_LIVE; });

  var css = document.createElement('style');
  css.textContent =
    '[data-portal-on][hidden],[data-portal-off][hidden]{display:none!important}' +
    '.vs-signin{font:600 15px/1 Inter,system-ui,sans-serif;color:#0D0D0D;text-decoration:none;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,16,8,.14);background:#fff;white-space:nowrap;margin-right:10px;display:inline-flex;align-items:center;gap:6px;flex:none}' +
    '.vs-signin:hover{border-color:#C9A24B}.vs-signin:focus-visible{outline:2px solid #3DA9FF;outline-offset:2px}' +
    '.vs-foot{display:flex;flex-wrap:wrap;gap:6px 18px}.vs-foot a{color:inherit}' +
    '@media (max-width:420px){.vs-signin{padding:9px 12px;font-size:13px;margin-right:6px}}' +
    // Small phones: the header already has the logo, Help and the main button; Sign in stays in the footer there.
    '@media (max-width:460px){header.top .vs-signin{display:none}}';
  document.head.appendChild(css);

  // Header: a Sign in button just before the page's main button (or at the end of the bar). Only when the portal is live.
  var header = document.querySelector('header.top');
  if (PORTAL_LIVE && header && !header.querySelector('.vs-signin')) {
    var a = document.createElement('a');
    a.className = 'vs-signin';
    a.href = PORTAL;
    a.textContent = 'Sign in';
    a.setAttribute('aria-label', 'Sign in to your Vinto portal');
    var main = header.querySelector('.btn-black, .btn-gold, .btn');
    if (main && main.parentNode) main.parentNode.insertBefore(a, main);
    else (header.querySelector('.bar, .wrap, nav') || header).appendChild(a);
    // If the bar has no room (small phones, mid-size windows on the text pages), drop the button rather than let the
    // main button clip or overlap. Sign in is always in the footer too.
    var bar = header.querySelector('.bar, .wrap') || header;
    var fit = function () {
      a.style.display = '';
      var edge = bar.getBoundingClientRect().right + 1;
      var over = [].some.call(bar.querySelectorAll('a, button'), function (el) { return el.getBoundingClientRect().right > edge; });
      if (over) a.style.display = 'none';
    };
    fit();
    addEventListener('resize', fit);
    addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  // Footer: the same links on every page.
  var nav = document.querySelector('footer nav');
  var root = location.pathname.split('/').pop() === '404.html' ? '/' : '';
  if (nav) {
    var links = [
      ['Product', root + './'],
      ['Help', root + 'support.html'],
      ['For brokers', root + 'brokers.html'],
      PORTAL_LIVE ? ['Sign in', PORTAL] : null,
      ['Agent stats', root + 'georgia-agent-stats.html'],
      ['Privacy', root + 'privacy.html'],
      ['Terms', root + 'terms.html'],
      ['Contact', 'mailto:support@vintorealty.com']
    ];
    nav.classList.add('vs-foot');
    nav.textContent = '';
    links.forEach(function (l) {
      if (!l) return;
      var x = document.createElement('a');
      x.href = l[1];
      x.textContent = l[0];
      nav.appendChild(x);
    });
  }
})();
