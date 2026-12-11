/* Live app demo under the homepage headline (Hudson, Dec 10, 2026: "a live user-like experience of using the app
   directly below the top of the screen"). A small working copy of the app's layout with SAMPLE data only (Keyridge Demo
   Realty, 123 Sample Lane, 48 Magnolia Ct, the Rivera family, Taylor Brooks, Alex, Jordan Ellis). Nothing is sent
   anywhere: every button only changes this mock-up. Shows only what the real app does today. */
(function () {
  var root = document.getElementById('lv');
  if (!root) return;
  var screen = root.querySelector('.lv-screen');
  var tabs = root.querySelectorAll('.lv-tab');
  var toastEl = root.querySelector('.lv-toast');

  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d; }
  function fmt(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function wk(d) { return d.toLocaleDateString('en-US', { weekday: 'short' }); }
  var today = new Date();
  var hello = today.getHours() < 12 ? 'Good morning' : today.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  var deals = {
    sample: {
      addr: '123 Sample Lane', who: 'The Rivera family', side: 'Buyer', stage: 'Under contract', pct: 45,
      dates: [
        ['Binding Agreement Date', -6, true], ['Earnest money due', -4, true], ['Due diligence ends', 0, false],
        ['Appraisal due', 7, false], ['Financing contingency ends', 14, false], ['Closing', 30, false]
      ]
    },
    magnolia: {
      addr: '48 Magnolia Ct', who: 'Jordan Ellis', side: 'Seller', stage: 'Closing soon', pct: 85,
      dates: [
        ['Binding Agreement Date', -24, true], ['Due diligence ended', -10, true], ['Appraisal came in', -3, true],
        ['Final walkthrough', 8, false], ['Closing', 9, false]
      ]
    }
  };
  var confirmed = {};

  function toast(t) {
    toastEl.textContent = t; toastEl.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 1800);
  }
  function setTab(name) {
    [].forEach.call(tabs, function (b) { b.setAttribute('aria-selected', b.getAttribute('data-t') === name ? 'true' : 'false'); });
  }
  function show(html, tab) {
    screen.classList.remove('in'); void screen.offsetWidth;
    screen.innerHTML = html; screen.scrollTop = 0; screen.classList.add('in');
    if (tab) setTab(tab);
    root.classList.add('used');
  }
  function back(to, label) { return '<button class="lv-back" data-go="' + to + '">‹ ' + label + '</button>'; }

  var views = {
    today: function () {
      show(
        '<p class="lv-date">' + today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + '</p>' +
        '<h4 class="lv-h">' + hello + ', Alex</h4>' +
        '<p class="lv-sec">Needs you today</p>' +
        '<button class="lv-card hot" data-go="deal:sample"><span class="lv-dot"></span><span><b>Due diligence ends today</b><small>123 Sample Lane · The Rivera family</small></span><em>›</em></button>' +
        '<button class="lv-card" data-go="lead"><span class="lv-dot blue"></span><span><b>New lead: Taylor Brooks</b><small>Asked about 48 Magnolia Ct · reply ready</small></span><em>›</em></button>' +
        '<button class="lv-card" data-go="deal:magnolia"><span class="lv-dot green"></span><span><b>Closing in 9 days</b><small>48 Magnolia Ct · Jordan Ellis</small></span><em>›</em></button>' +
        '<p class="lv-sec">Coming up</p>' +
        '<div class="lv-row"><span>Appraisal due</span><small>' + wk(addDays(7)) + ' ' + fmt(addDays(7)) + '</small></div>' +
        '<div class="lv-row"><span>Final walkthrough</span><small>' + wk(addDays(8)) + ' ' + fmt(addDays(8)) + '</small></div>' +
        '<div class="lv-row"><span>Financing contingency ends</span><small>' + wk(addDays(14)) + ' ' + fmt(addDays(14)) + '</small></div>',
        'today');
    },
    deals: function () {
      var h = '<h4 class="lv-h">Deals</h4><p class="lv-sub">2 active</p>';
      Object.keys(deals).forEach(function (k) {
        var d = deals[k];
        h += '<button class="lv-deal" data-go="deal:' + k + '"><span class="lv-dtop"><b>' + d.addr + '</b><i>' + d.stage + '</i></span>' +
          '<small>' + d.side + ' · ' + d.who + '</small><span class="lv-bar"><span style="width:' + d.pct + '%"></span></span></button>';
      });
      h += '<button class="lv-add" data-go="add">+ Add a deal from a contract</button>';
      show(h, 'deals');
    },
    deal: function (k) {
      var d = deals[k];
      var h = back('deals', 'Deals') + '<h4 class="lv-h">' + d.addr + '</h4><p class="lv-sub">' + d.side + ' · ' + d.who + '</p>' +
        '<p class="lv-sec">Dates from the contract</p>';
      d.dates.forEach(function (r, i) {
        var id = k + i, done = r[2] || confirmed[id], when = addDays(r[1]);
        h += '<div class="lv-date-row' + (r[1] === 0 ? ' due' : '') + '"><span><b>' + r[0] + '</b><small>' + fmt(when) + (r[1] === 0 ? ' · today' : '') + '</small></span>' +
          (done ? '<span class="lv-ok">✓ Confirmed</span>' : '<button class="lv-confirm" data-confirm="' + id + '" data-k="' + k + '">Confirm</button>') + '</div>';
      });
      h += '<p class="lv-note">Keyridge read these from the signed contract. You check and confirm each one.</p>' +
        '<button class="lv-primary" data-go="client:' + k + '">See the client’s page</button>';
      show(h, 'deals');
    },
    add: function () {
      show(back('deals', 'Deals') + '<h4 class="lv-h">Add a deal</h4>' +
        '<div class="lv-drop"><b>Purchase and Sale Agreement.pdf</b><small>Reading the contract…</small><span class="lv-bar"><span class="lv-grow"></span></span></div>' +
        '<p class="lv-note">Upload or forward the signed contract. Keyridge lists the address, the people and every date for you to confirm.</p>' +
        '<button class="lv-primary" data-go="deal:sample">See the result</button>', 'deals');
    },
    lead: function () {
      show(back('today', 'Today') + '<h4 class="lv-h">Taylor Brooks</h4><p class="lv-sub">New lead · from your website</p>' +
        '<div class="lv-bubble">Hi! Is 48 Magnolia Ct still available? Could I see it this weekend?</div>' +
        '<p class="lv-sec">Your reply, ready to send</p>' +
        '<div class="lv-draft" contenteditable="true" spellcheck="false">Hi Taylor, thanks for reaching out! 48 Magnolia Ct is still available. I can show it Saturday at 11 or Sunday at 2. Which works better for you?<br><br>Alex · Keyridge Demo Realty</div>' +
        '<button class="lv-primary" data-send="1">Send reply</button>' +
        '<p class="lv-note">You can edit it first. Nothing is ever sent without you.</p>', 'today');
    },
    clients: function () {
      show('<h4 class="lv-h">Clients</h4><p class="lv-sub">3 people</p>' +
        '<button class="lv-card" data-go="client:sample"><span class="lv-av">MR</span><span><b>The Rivera family</b><small>Buying 123 Sample Lane</small></span><em>›</em></button>' +
        '<button class="lv-card" data-go="client:magnolia"><span class="lv-av">JE</span><span><b>Jordan Ellis</b><small>Selling 48 Magnolia Ct</small></span><em>›</em></button>' +
        '<button class="lv-card" data-go="lead"><span class="lv-av">TB</span><span><b>Taylor Brooks</b><small>New lead · reply ready</small></span><em>›</em></button>', 'clients');
    },
    client: function (k) {
      var d = deals[k], first = k === 'sample' ? 'Maya' : 'Jordan', close = k === 'sample' ? 30 : 9;
      var steps = k === 'sample'
        ? [['Under contract', 1], ['Inspection and due diligence', 1], ['Appraisal', 0], ['Loan approval', 0], ['Closing day', 0]]
        : [['Listed', 1], ['Under contract', 1], ['Appraisal', 1], ['Final walkthrough', 0], ['Closing day', 0]];
      var h = back('clients', 'Clients') + '<div class="lv-portal"><p class="lv-ptag">Private page · no password</p>' +
        '<h4 class="lv-h">Hi ' + first + ', here’s what happens next</h4>' +
        '<div class="lv-count"><b>' + close + '</b><span>days to closing<br><small>' + d.addr + '</small></span></div>';
      steps.forEach(function (s) { h += '<div class="lv-step' + (s[1] ? ' done' : '') + '"><i></i>' + s[0] + '</div>'; });
      h += '<div class="lv-warn"><b>Wire fraud warning</b>Always call your attorney at a number you know before sending money. We will never email you new wiring instructions.</div></div>';
      show(h, 'clients');
    },
    ask: function () {
      show('<h4 class="lv-h">Ask Keyridge</h4><p class="lv-sub">Answers from your own deals</p>' +
        '<button class="lv-chip" data-q="0">When is the appraisal due on 123 Sample Lane?</button>' +
        '<button class="lv-chip" data-q="1">What’s left before closing on 48 Magnolia Ct?</button>' +
        '<button class="lv-chip" data-q="2">Who is the lender on 123 Sample Lane?</button>' +
        '<div class="lv-answer" aria-live="polite"></div>', 'ask');
    }
  };
  var answers = [
    function () { return 'The appraisal is due ' + wk(addDays(7)) + ', ' + fmt(addDays(7)) + ', 7 days from today. I’ll remind you 2 days before.'; },
    function () { return 'Two things: the final walkthrough on ' + fmt(addDays(8)) + ' and closing on ' + fmt(addDays(9)) + '. Everything else is done.'; },
    function () { return 'Sample Home Loans. Your loan officer is on the deal’s People list, with a drafted intro email ready to send.'; }
  ];

  function go(to) { var p = to.split(':'); views[p[0]](p[1]); }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
    if (t.hasAttribute('data-t')) return go(t.getAttribute('data-t'));
    if (t.hasAttribute('data-go')) return go(t.getAttribute('data-go'));
    if (t.hasAttribute('data-confirm')) {
      confirmed[t.getAttribute('data-confirm')] = 1;
      var ok = document.createElement('span'); ok.className = 'lv-ok pop'; ok.textContent = '✓ Confirmed';
      t.replaceWith(ok); toast('Date confirmed. Reminder set.'); return;
    }
    if (t.hasAttribute('data-send')) { t.textContent = '✓ Sent'; t.disabled = true; toast('Reply sent to Taylor (sample)'); return; }
    if (t.hasAttribute('data-q')) {
      var box = screen.querySelector('.lv-answer'), txt = answers[+t.getAttribute('data-q')](), i = 0;
      [].forEach.call(screen.querySelectorAll('.lv-chip'), function (c) { c.classList.toggle('on', c === t); });
      clearInterval(views.typing); box.textContent = ''; box.classList.add('on');
      views.typing = setInterval(function () { box.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(views.typing); }, 14);
    }
  });

  views.today();
  screen.classList.remove('in');
})();

// Color + light/dark switcher: all four real screenshots change together (Hudson, Dec 10). Match phone lives in the app, not here.
(function () {
  var sw = document.querySelector('.rsw'), md = document.querySelector('.rmode');
  var imgs = [].slice.call(document.querySelectorAll('.rrow img[data-s]'));
  if (!sw || !md || !imgs.length) return;
  var color = 'blue', mode = 'light', warmed = {};
  function url(m, c, s) { return 'img/shots/all/' + m + '-' + c + '-' + s + '.jpg'; }
  function warm(c) { if (warmed[c]) return; warmed[c] = 1; ['light', 'dark'].forEach(function (m) { imgs.forEach(function (im) { new Image().src = url(m, c, im.getAttribute('data-s')); }); }); }
  function paint() {
    imgs.forEach(function (im) {
      var next = url(mode, color, im.getAttribute('data-s'));
      if (im.getAttribute('src') === next) return;
      im.style.opacity = '.3';
      setTimeout(function () { im.src = next; im.style.opacity = '1'; }, 160);
    });
  }
  function pick(group, b) { [].forEach.call(group.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }
  sw.addEventListener('click', function (e) { var b = e.target.closest('button[data-c]'); if (!b) return; pick(sw, b); color = b.getAttribute('data-c'); warm(color); paint(); });
  md.addEventListener('click', function (e) { var b = e.target.closest('button[data-m]'); if (!b) return; pick(md, b); mode = b.getAttribute('data-m'); paint(); });
  sw.addEventListener('pointerover', function (e) { var b = e.target.closest('button[data-c]'); if (b) warm(b.getAttribute('data-c')); });
  warm('blue');
})();

// Feature-card clips: play while on screen, pause when off (saves battery; some browsers skip muted autoplay).
(function () {
  var vids = document.querySelectorAll('.fshot video');
  if (!vids.length) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!('IntersectionObserver' in window)) { [].forEach.call(vids, play); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
  }, { threshold: 0.25 });
  [].forEach.call(vids, function (v) { v.muted = true; io.observe(v); });
})();

// Top menu follows the page: the link for the section on screen gets the blue underline.
(function () {
  var links = [].slice.call(document.querySelectorAll('.links a[href^="#"]'));
  var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if (!links.length) return;
  function pick() {
    var mid = innerHeight * 0.4, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid && s.getBoundingClientRect().bottom > mid) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', function () { requestAnimationFrame(pick); }, { passive: true });
  addEventListener('resize', pick); pick();
})();
