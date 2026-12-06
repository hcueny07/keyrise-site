/* Shared by the agent-facing pages (Dec 6): one place for the Vinto portal address, a "Sign in" button in every
   header, and the same footer everywhere. Client pages (portal, party, open house…) don't load this.
   When app.vintorealty.com is live (Hudson's guide step 5), change PORTAL below, and the static fallback hrefs
   (grep -l vinto-app.netlify.app *.html). */
(function () {
  var PORTAL = 'https://vinto-app.netlify.app';
  window.VINTO_PORTAL = PORTAL;

  // Links that point into the portal: <a data-portal="/path">.
  [].forEach.call(document.querySelectorAll('a[data-portal]'), function (a) {
    a.href = PORTAL + (a.getAttribute('data-portal') || '/');
  });

  var css = document.createElement('style');
  css.textContent =
    '.vs-signin{font:600 15px/1 Inter,system-ui,sans-serif;color:#0D0D0D;text-decoration:none;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,16,8,.14);background:#fff;white-space:nowrap;margin-right:10px;display:inline-flex;align-items:center;gap:6px}' +
    '.vs-signin:hover{border-color:#C9A24B}.vs-signin:focus-visible{outline:2px solid #3DA9FF;outline-offset:2px}' +
    '.vs-foot{display:flex;flex-wrap:wrap;gap:6px 18px}.vs-foot a{color:inherit}' +
    '@media (max-width:420px){.vs-signin{padding:9px 12px;font-size:13px;margin-right:6px}}';
  document.head.appendChild(css);

  // Header: a Sign in button just before the page's main button (or at the end of the bar).
  var header = document.querySelector('header.top');
  if (header && !header.querySelector('.vs-signin')) {
    var a = document.createElement('a');
    a.className = 'vs-signin';
    a.href = PORTAL;
    a.textContent = 'Sign in';
    a.setAttribute('aria-label', 'Sign in to your Vinto portal');
    var main = header.querySelector('.btn-black, .btn-gold, .btn');
    if (main && main.parentNode) main.parentNode.insertBefore(a, main);
    else (header.querySelector('.bar, .wrap, nav') || header).appendChild(a);
  }

  // Footer: the same links on every page.
  var nav = document.querySelector('footer nav');
  var root = location.pathname.split('/').pop() === '404.html' ? '/' : '';
  if (nav) {
    var links = [
      ['Product', root + './'],
      ['Help', root + 'support.html'],
      ['Integrations', root + 'integrations.html'],
      ['For brokers', root + 'brokers.html'],
      ['Sign in', PORTAL],
      ['Privacy', root + 'privacy.html'],
      ['Terms', root + 'terms.html'],
      ['Contact', 'mailto:support@vintorealty.com']
    ];
    nav.classList.add('vs-foot');
    nav.textContent = '';
    links.forEach(function (l) {
      var x = document.createElement('a');
      x.href = l[1];
      x.textContent = l[0];
      nav.appendChild(x);
      // Pages that may not be live yet (Integrations from the platforms work, Terms once written): shown only when
      // they exist, so the footer never links to a missing page.
      if (/integrations\.html|terms\.html/.test(l[1])) {
        x.hidden = true;
        fetch(l[1], { method: 'HEAD' }).then(function (r) { if (r.ok && !/404/.test(r.url)) x.hidden = false; }).catch(function () {});
      }
    });
  }
})();
