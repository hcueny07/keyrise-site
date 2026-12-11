/* The journey on the client's private link (Dec 6; Hudson: "the app tracks every step of the process from the first
   conversation to the last"). Include on portal.html after the main script: <script src="portal-journey.js" defer></script>
   Reads client_journey(t) (schema-79): { side: 'Buyer'|'Seller', step }. Shows nine steps with "You are here" and
   what happens next, in plain words for the client (never a price). Quiet when schema-79 isn't applied yet.
   The steps mirror app/src/journey.ts: keep the keys and order in step. */
(function () {
  var BASE = 'https://ovwsmktnufozcyaqaqfz.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_IvKFJC5hSi_ydgtLY5wk-A_FeJHikgb';
  var hash = new URLSearchParams(location.hash.slice(1));
  var token = hash.get('t');
  var demo = /demo=/.test(location.hash);
  if (!token && !demo) return;

  var BUYER = [
    ['first', 'We talked', 'Your agent learns what you want, your timing and how you’ll pay.'],
    ['consult', 'Your plan', 'You and your agent agree on budget, must-haves, the areas you like and how the process works.'],
    ['agreement', 'Buyer agreement signed', 'Georgia requires this before touring. It says what your agent does for you and how they’re paid.'],
    ['preapproved', 'Pre-approved', 'Your lender confirms how much you can borrow, so your offers are taken seriously. Send the letter to your agent.'],
    ['touring', 'Touring homes', 'You see homes together. Tell your agent what you liked and what you didn’t: it sharpens the search.'],
    ['offer', 'Offer made', 'Your agent sends your offer and works out the terms with the seller’s side. Keep your phone close.'],
    ['contract', 'Under contract', 'Dates start counting: inspection, appraisal, financing. This page lists each one and what you need to do.'],
    ['closing', 'Closing', 'Final walkthrough, then signing with the closing attorney. Never wire money from emailed instructions: call the attorney first.'],
    ['after', 'Home sweet home', 'Keep your closing papers safe. Your agent is still here for questions, referrals and a value check anytime.']
  ];
  var SELLER = [
    ['first', 'We talked', 'Your agent learns your timing, your goals and the home.'],
    ['appointment', 'Pricing and plan', 'Your agent shows you the price range, what you could net, and the plan to sell.'],
    ['agreement', 'Listing agreement signed', 'You hire your agent to sell the home. It sets the dates and how they’re paid.'],
    ['prep', 'Getting ready', 'Photos, any touch-ups, the disclosure and the sign. Your agent counts every step back from the go-live date.'],
    ['live', 'On the market', 'Showings and feedback. Your agent sends you an update every week.'],
    ['offers', 'Reviewing offers', 'Your agent lines offers up side by side with what you’d net from each, so you can choose.'],
    ['contract', 'Under contract', 'Dates start counting: the buyer’s inspection, appraisal and financing. This page lists each one.'],
    ['closing', 'Closing', 'Sign with the closing attorney and hand over the keys. Never wire money from emailed instructions: call the attorney first.'],
    ['after', 'Sold', 'Keep your closing papers. Your agent is here for your next move and for anyone you refer.']
  ];

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function card(j) {
    var steps = j.side === 'Buyer' ? BUYER : SELLER;
    var at = 0;
    for (var i = 0; i < steps.length; i++) if (steps[i][0] === j.step) at = i;
    var html = '<section class="card" id="journeyCard"><div class="eyebrow">Your ' + (j.side === 'Buyer' ? 'home search' : 'home sale') + ', step by step</div>' +
      '<h2><span>Step ' + (at + 1) + ' of ' + steps.length + ':</span> <em>' + esc(steps[at][1]) + '</em></h2>' +
      '<div class="jbar" aria-hidden="true">' + steps.map(function (s, k) { return '<i class="' + (k < at ? 'done' : k === at ? 'now' : '') + '"></i>'; }).join('') + '</div>' +
      '<p class="sub"><b>What happens now:</b> ' + esc(steps[at][2]) + '</p>';
    if (at < steps.length - 1) html += '<p class="sub"><b>Next:</b> <span>' + esc(steps[at + 1][1]) + '</span></p>';
    html += '<details class="jall"><summary>See every step</summary><ol>' + steps.map(function (s, k) {
      return '<li class="' + (k < at ? 'done' : k === at ? 'now' : '') + '"><b>' + esc(s[1]) + (k === at ? ' · you are here' : '') + '</b><span>' + esc(s[2]) + '</span></li>';
    }).join('') + '</ol></details></section>';
    return html;
  }

  function style() {
    if (document.getElementById('journeyStyle')) return;
    var st = document.createElement('style');
    st.id = 'journeyStyle';
    st.textContent = '#journeyCard h2{line-height:1.08}#journeyCard .jbar{display:flex;gap:4px;margin:14px 0 4px}#journeyCard .jbar i{flex:1;height:6px;border-radius:3px;background:#E6E3DA}' +
      '#journeyCard .jbar i.done{background:#12234A}#journeyCard .jbar i.now{background:#3D64B0;box-shadow:0 0 8px rgba(61,100,176,.6)}' +
      '#journeyCard .jall{margin-top:10px}#journeyCard .jall summary{cursor:pointer;color:var(--gold,#1F3D7A);font-weight:600}' +
      '#journeyCard .jall ol{margin:10px 0 0;padding-left:20px}#journeyCard .jall li{margin:8px 0}#journeyCard .jall li span{display:block;color:var(--muted,#55595A);font-size:14px}' +
      '#journeyCard .jall li.done b{color:var(--muted,#55595A)}#journeyCard .jall li.now b{color:var(--gold,#1F3D7A)}';
    document.head.appendChild(st);
  }

  function place(html) {
    if (document.getElementById('journeyCard')) return;
    style();
    var wrap = document.querySelector('#app main .wrap');
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var el = holder.firstChild;
    if (wrap) wrap.insertBefore(el, wrap.firstChild);
  }

  function load() {
    if (demo) {
      var seller = /demo=seller/.test(location.hash);
      var closed = /demo=(closed|past|after)/.test(location.hash);
      place(card({ side: seller ? 'Seller' : 'Buyer', step: closed ? 'after' : seller ? 'live' : 'contract' }));
      return;
    }
    fetch(BASE + 'client_journey', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.step) place(card(j)); })
      .catch(function () {});
  }

  // Wait for the portal's own cards to draw (up to 10 seconds), then add ours at the top.
  var tries = 0;
  (function wait() {
    var app = document.getElementById('app');
    if (app && app.querySelector('main .wrap')) return load();
    if (++tries < 40) setTimeout(wait, 250);
  })();
})();
