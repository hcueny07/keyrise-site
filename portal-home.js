/* "Your home" on a past client's private link (Dec 5, roadmap #12: the past-client engine).
   Include on portal.html after the main script: <script src="portal-home.js" defer></script>
   It waits for the portal to draw, then (closed homes only) asks client_home_report(t) (schema-75) and adds one card:
   the area's price trend (percent only, FHFA index; never a dollar value), the next home anniversary, this month's
   home tip, and in January-March for buyers the homestead reminder with their county's Georgia DOR page.
   Quiet when schema-75 isn't applied yet or the home isn't closed. Tips and county links mirror
   app/supabase/functions/_shared/homeReport.ts and touchPlan.ts (keep in step). */
(function () {
  var BASE = 'https://ovwsmktnufozcyaqaqfz.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_IvKFJC5hSi_ydgtLY5wk-A_FeJHikgb';
  var hash = new URLSearchParams(location.hash.slice(1));
  var token = hash.get('t');
  var demo = /demo=/.test(location.hash);
  if (!token && !demo) return;
  var TIPS = [
    'Check the attic and crawl space for leaks after cold snaps, and keep faucets dripping on freezing nights.',
    'Replace the HVAC filter and test smoke and carbon monoxide alarms.',
    'Clean gutters after the spring pollen and storms, and check the roof for loose shingles.',
    'Schedule the air conditioning check-up before Georgia summer heat arrives.',
    'Look for termite signs (mud tubes, wood damage) and book a pest inspection if you see any.',
    'Test the sump pump and make sure downspouts carry water away from the foundation.',
    'Check the dishwasher and washing machine hoses: replace anything cracked or bulging.',
    'Flush the water heater to clear sediment and keep it running efficiently.',
    'Re-caulk windows and doors before the weather cools.',
    'Have the furnace or heat pump serviced, and clean the dryer vent.',
    'Disconnect garden hoses and cover outdoor faucets before the first freeze.',
    'Check holiday lights and cords, and keep live trees watered and away from heat.'
  ];
  var COUNTY = { fulton: 'Fulton', cobb: 'Cobb', dekalb: 'DeKalb', gwinnett: 'Gwinnett', cherokee: 'Cherokee', forsyth: 'Forsyth', clayton: 'Clayton', henry: 'Henry' };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var day = function (k) { var p = String(k).split('-'); return MONTHS[Number(p[1]) - 1] + ' ' + Number(p[2]) + ', ' + p[0]; };

  function card(r) {
    var month = (Number(r.month) || new Date().getMonth() + 1) - 1;
    var html = '<section class="card" id="homeReportCard"><div class="eyebrow">Your home</div><h2>This month at <em>home</em></h2>';
    var v = r.value;
    if (v && typeof v.pct === 'number') html += '<p class="sub">Home prices in ' + esc(v.area) + ' are ' + (v.pct >= 0 ? 'up' : 'down') + ' about ' + esc(Math.abs(v.pct)) + '% since you bought (FHFA House Price Index, through ' + esc(v.through) + '). That’s the whole area, not your home: ask your agent for a real market analysis anytime.</p>';
    if (r.nextAnniversary) html += '<p class="sub"><b>Your next home anniversary:</b> ' + esc(day(r.nextAnniversary)) + '.</p>';
    html += '<p class="sub"><b>' + MONTHS[month] + ' home tip:</b> ' + esc(TIPS[month]) + '</p>';
    if (r.homestead) {
      var c = COUNTY[String(r.homestead.county || '')];
      var url = c ? 'https://dor.georgia.gov/county-property-tax-facts-' + r.homestead.county : 'https://dor.georgia.gov/property-tax-homestead-exemptions';
      html += '<p class="sub"><b>Homestead exemption:</b> it can lower your property taxes. Apply with ' + (c ? esc(c) + ' County' : 'your county') + ' by ' + esc(day(r.homestead.fileBy)) + '. <a href="' + url + '" target="_blank" rel="noopener">Where to apply</a> (Georgia Department of Revenue).</p>';
    }
    return html + '</section>';
  }

  function place(html) {
    if (document.getElementById('homeReportCard')) return;
    var after = document.getElementById('afterCard');
    var app = document.getElementById('app');
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var el = holder.firstChild;
    if (after && after.parentNode) after.parentNode.insertBefore(el, after.nextSibling);
    else if (app) app.appendChild(el);
  }

  function load() {
    if (demo) {
      // The sample portal (#demo=...) shows a closed buyer's card with sample numbers.
      if (!/demo=(closed|past|after)/.test(location.hash)) return;
      place(card({ month: new Date().getMonth() + 1, nextAnniversary: '2027-06-10', value: { pct: 4.3, area: 'metro Atlanta', through: '2026 Q3' }, homestead: { fileBy: '2027-04-01', county: 'fulton' } }));
      return;
    }
    fetch(BASE + 'client_home_report', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (r) { if (r && r.closedOn) place(card(r)); })
      .catch(function () {});
  }

  // Wait for the portal's own cards to draw (up to 10 seconds), then add ours.
  var tries = 0;
  (function wait() {
    var app = document.getElementById('app');
    if (app && app.querySelector('section.card')) return load();
    if (++tries < 40) setTimeout(wait, 250);
  })();
})();
