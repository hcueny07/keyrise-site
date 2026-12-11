/* Shared by the agent-facing pages (Dec 6): one place for the Keyridge portal address, the header "Sign in" button and
   the same footer everywhere. Client pages (portal, party, open house…) don't load this.

   THE PORTAL SWITCH (Dec 6 audit). The computer portal is not open to agents yet, so nothing on the site may send an
   agent to a login wall. When Hudson says "portal live", change the one line below to true. That alone brings back
   the header Sign in button, the footer Sign in link, every block marked data-portal-on (the "On your computer"
   sections, the upload-page note, the set-password hint) and hides the data-portal-off stand-ins
   ("Open the Keyridge app on your iPhone"). Links into the portal are <a data-portal="/path">; their href comes from
   PORTAL below, so the address lives only here.

   GOOGLE ANALYTICS (approved Dec 6). Paste the GA4 measurement ID (looks like G-XXXXXXXXXX) into GA_ID below. While it
   is empty nothing loads and no cookie notice shows. Once it is set, each visitor sees a small notice (Accept / Decline,
   remembered in this browser) and Google's tag loads only after Accept. Client pages don't load this file, so they
   never get analytics. The allowed Google hosts are already in _headers. */
(function () {
  var GA_ID = '';                                // <- paste the GA4 measurement ID here, e.g. 'G-XXXXXXXXXX'
  var PORTAL_LIVE = true;                        // <- flip to true when the portal is live
  var PORTAL = 'https://app.getkeyridge.com';    // the portal address (only used when PORTAL_LIVE is true)
  var APPSTORE_LIVE = false;                     // <- flip to true the day Apple approves the app (then publish)
  var APPSTORE = 'https://apps.apple.com/app/id6838211530';
  [].forEach.call(document.querySelectorAll('[data-appstore-on]'), function (el) { el.hidden = !APPSTORE_LIVE; });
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
    '[data-portal-on][hidden],[data-portal-off][hidden],[data-appstore-on][hidden]{display:none!important}' +
    '.vs-signin.vs-off{display:none!important}' +
    '.vs-signin{font:600 15px/1 Inter,system-ui,sans-serif;color:#0D0D0D;text-decoration:none;padding:11px 16px;border-radius:999px;border:1px solid rgba(20,16,8,.14);background:#fff;white-space:nowrap;margin-right:10px;display:inline-flex!important;align-items:center;gap:6px;flex:none}' +
    '.vs-signin:hover{border-color:#3D64B0}.vs-signin:focus-visible{outline:2px solid #3DA9FF;outline-offset:2px}' +
    '.vs-foot{display:flex;flex-wrap:wrap;gap:6px 18px}.vs-foot a{color:inherit}' +
    '@media (max-width:420px){.vs-signin{padding:9px 12px;font-size:13px;margin-right:6px}}' +
    // Small phones: Sign in stays in the header (existing agents need it, Hudson Dec 10), just more compact.
    '@media (max-width:460px){header.top .vs-signin{padding:8px 11px;font-size:13px;margin-right:6px}}' +
    // Crowded phone bars (set by fit() below): Help moves to the footer, then the wordmark drops beside the logo mark.
    'header.top.vs-tight .mhelp,header.top.vs-tight .vs-dl{display:none!important}header.top.vs-tighter .brand span{display:none!important}';
  document.head.appendChild(css);

  // Header: a Sign in button just before the page's main button (or at the end of the bar), on every page (Hudson,
  // Dec 10: existing agents need it at the top). Goes to the portal once it's live, until then to the Sign in page.
  var header = document.querySelector('header.top');
  if (header) {
    var a = header.querySelector('.vs-signin');
    // Once the portal is live, every Sign in button (header, Start and ROI pages) goes straight to the sign-in screen.
    if (PORTAL_LIVE) [].forEach.call(document.querySelectorAll('a.vs-signin'), function (x) { x.href = PORTAL; });
    // Download: its own button in the top bar, always shown (Hudson, Dec 10). Goes to the App Store once
    // APPSTORE_LIVE is true; until Apple approves, to the trial page (the trial's welcome email has the app link).
    if (!header.querySelector('.vs-dl')) {
      var dl = document.createElement('a');
      dl.className = 'vs-signin vs-dl';
      dl.href = APPSTORE_LIVE ? APPSTORE : 'start.html';
      dl.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a1 1 0 0 1 1 1v9.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4l3.3 3.3V4a1 1 0 0 1 1-1zM5 19h14a1 1 0 1 1 0 2H5a1 1 0 1 1 0-2z"/></svg>Download';
      dl.setAttribute('aria-label', APPSTORE_LIVE ? 'Download Keyridge on the App Store' : 'Get the Keyridge app');
      var anchor = header.querySelector('.vs-signin') || header.querySelector('.btn-black, .btn-gold, .btn');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(dl, anchor);
    }
    if (!a) {
      a = document.createElement('a');
      a.className = 'vs-signin';
      a.href = PORTAL_LIVE ? PORTAL : '/signin';
      a.textContent = 'Sign in';
      a.setAttribute('aria-label', 'Sign in to Keyridge');
      var main = header.querySelector('.btn-black, .btn-gold, .btn');
      if (main && main.parentNode) main.parentNode.insertBefore(a, main);
      else (header.querySelector('.bar, .wrap, nav') || header).appendChild(a);
    }
    // If the bar has no room (small phones, mid-size windows on the text pages), drop the button rather than let the
    // main button clip or overlap. Sign in is always in the footer too.
    var bar = header.querySelector('.bar, .wrap, .inner') || header;
    var fit = function () {
      // Sign in stays at the top for existing agents (Hudson, Dec 10). If the bar is crowded, first move Help to the
      // footer, then drop the wordmark beside the logo mark; only if it still can't fit does Sign in fall back to the footer.
      a.classList.remove('vs-off'); header.classList.remove('vs-tight', 'vs-tighter');
      var brand = header.querySelector('.brand');
      var crowded = function () {
        var edge = bar.getBoundingClientRect().right + 1;
        if ([].some.call(bar.querySelectorAll('a, button'), function (el) { return el.getBoundingClientRect().right > edge; })) return true;
        if (!brand) return false;
        var br = brand.getBoundingClientRect().right + 6;
        return [].some.call(bar.querySelectorAll('a, button'), function (el) {
          if (el === brand || brand.contains(el)) return false;
          var r = el.getBoundingClientRect(); return r.width > 0 && r.left < br && r.right > br - 6;
        });
      };
      if (crowded()) header.classList.add('vs-tight');
      if (crowded()) header.classList.add('vs-tighter');
      if (crowded()) a.classList.add('vs-off');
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
      ['Start free trial', root + 'start.html'],
      ['Sign in', root + 'signin.html'],         // a real page (iPhone + computer), so Google can list it under the site
      ['For brokers', root + 'brokers.html'],
      ['Help', root + 'support.html'],
      ['Works with your tools', root + 'integrations.html'],
      ['Agent stats', root + 'georgia-agent-stats.html'],
      ['Privacy', root + 'privacy.html'],
      ['Terms', root + 'terms.html'],
      ['Contact', 'mailto:support@getkeyridge.com']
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

  // Analytics with consent. Nothing here runs while GA_ID is empty.
  var CHOICE = 'vinto-analytics';                 // localStorage: 'yes' or 'no'
  function getChoice() { try { return localStorage.getItem(CHOICE); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(CHOICE, v); } catch (e) {} }
  var gaLoaded = false;
  function loadGA() {
    if (gaLoaded || !/^G-[A-Z0-9]+$/.test(GA_ID)) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    // Send the page address without private bits: keep only utm_ campaign tags from the query, never the #part.
    var q = new URLSearchParams(location.search), keep = new URLSearchParams();
    q.forEach(function (v, k) { if (/^utm_/.test(k)) keep.append(k, v); });
    var page = location.origin + location.pathname + (keep.toString() ? '?' + keep.toString() : '');
    window.gtag('config', GA_ID, { page_location: page });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }
  function showNotice() {
    if (document.getElementById('vs-consent')) return;
    var box = document.createElement('div');
    box.id = 'vs-consent';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML = '<p>We use Google Analytics cookies to see how people find this site, only if you allow it. <a href="' + root + 'privacy.html">Privacy Policy</a></p>' +
      '<div class="vs-c-btns"><button type="button" data-v="no">Decline</button><button type="button" data-v="yes" class="vs-c-yes">Accept</button></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button[data-v]');
      if (!b) return;
      setChoice(b.getAttribute('data-v'));
      box.remove();
      if (b.getAttribute('data-v') === 'yes') loadGA();
    });
    document.body.appendChild(box);
  }
  if (GA_ID) {
    var cc = document.createElement('style');
    cc.textContent =
      '#vs-consent{position:fixed;z-index:9999;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));margin:0 auto;max-width:560px;display:flex;align-items:center;gap:14px 18px;flex-wrap:wrap;' +
      'background:#fff;color:#0D0D0D;border:1px solid #E6E0D3;border-radius:16px;box-shadow:0 10px 30px rgba(20,16,8,.12);padding:14px 16px;font:400 14px/1.45 Inter,system-ui,sans-serif}' +
      '#vs-consent p{margin:0;flex:1 1 260px;color:#0D0D0D}#vs-consent a{color:#0B6BD3;text-decoration:underline;white-space:nowrap}' +
      '#vs-consent .vs-c-btns{display:flex;gap:8px;margin-left:auto}' +
      '#vs-consent button{font:600 14px/1 Inter,system-ui,sans-serif;padding:11px 16px;border-radius:999px;cursor:pointer;border:1px solid rgba(20,16,8,.18);background:#fff;color:#0D0D0D}' +
      '#vs-consent button.vs-c-yes{background:#0D0D0D;border-color:#0D0D0D;color:#fff}' +
      '#vs-consent button:focus-visible,#vs-consent a:focus-visible{outline:2px solid #3DA9FF;outline-offset:2px}' +
      '@media print{#vs-consent{display:none}}';
    document.head.appendChild(cc);
    var choice = getChoice();
    if (choice === 'yes') loadGA();
    else if (choice !== 'no') showNotice();
  }
  // "Change your choice" links (privacy page). Hidden until analytics is switched on.
  [].forEach.call(document.querySelectorAll('[data-cookie-choice]'), function (a) {
    a.hidden = !GA_ID;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      try { localStorage.removeItem(CHOICE); } catch (x) {}
      showNotice();
    });
  });
})();
