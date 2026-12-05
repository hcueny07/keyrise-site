/* "Book a demo" form (Dec 3, 2026). Any [data-plan="demo"], [data-plan="brokerage"], [data-demo] or #cta button
   opens this form instead of an email. It posts to the demo-request function, which saves the request and emails
   Hudson; he replies to set a time. If the script or the network fails, the button's own email link still works. */
(function () {
  var ENDPOINT = 'https://ovwsmktnufozcyaqaqfz.supabase.co/functions/v1/demo-request';
  var KEY = 'sb_publishable_IvKFJC5hSi_ydgtLY5wk-A_FeJHikgb';
  var css = '' +
    '.vd-back{position:fixed;inset:0;background:rgba(11,15,20,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;z-index:1000;padding:18px}' +
    '.vd-back.on{display:flex}' +
    '.vd{width:100%;max-width:480px;max-height:calc(100vh - 36px);overflow:auto;background:#FFFFFF;color:#0B0F14;border:1px solid #E4E7EC;border-radius:22px;padding:28px 26px 24px;font:16px/1.5 "Inter",-apple-system,"Helvetica Neue",Arial,sans-serif;box-shadow:0 30px 80px rgba(11,15,20,.25)}' +
    '.vd h3{margin:0 0 6px;font-size:24px;letter-spacing:-.01em}.vd p.vd-sub{margin:0 0 18px;color:#4A5361;font-size:15px}' +
    '.vd label{display:block;font-size:13px;font-weight:600;color:#2B323B;margin:12px 0 6px}.vd label span{font-weight:400;color:#5F6875}' +
    '.vd input,.vd textarea{width:100%;box-sizing:border-box;background:#FFFFFF;color:#0B0F14;border:1px solid #D3D8DF;border-radius:12px;padding:12px 14px;font:inherit;font-size:16px;outline:none}' +
    '.vd input:focus,.vd textarea:focus{border-color:#3DA9FF;box-shadow:0 0 0 4px rgba(61,169,255,.15)}' +
    '.vd textarea{min-height:76px;resize:vertical}.vd .vd-row{display:flex;gap:12px}.vd .vd-row>div{flex:1}' +
    '.vd .vd-trap{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.vd .vd-actions{display:flex;gap:10px;margin-top:20px;align-items:center}' +
    '.vd button{border:0;border-radius:999px;padding:13px 22px;font:inherit;font-weight:600;cursor:pointer}' +
    '.vd .vd-send{background:#0B0F14;color:#fff;flex:1}.vd .vd-send[disabled]{opacity:.6;cursor:default}' +
    '.vd .vd-x{background:transparent;color:#4A5361}' +
    '.vd .vd-err{color:#B42318;font-size:14px;margin-top:12px;min-height:1em}' +
    '.vd .vd-done{text-align:center;padding:18px 4px 6px}.vd .vd-done b{display:block;font-size:22px;margin-bottom:8px}' +
    '@media (max-width:480px){.vd .vd-row{display:block}.vd{padding:24px 18px 20px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var back = document.createElement('div');
  back.className = 'vd-back';
  back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-labelledby', 'vd-title');
  back.innerHTML = '<form class="vd" novalidate>' +
    '<h3 id="vd-title">Talk to us</h3>' +
    '<p class="vd-sub">Tell us a little about you or your office. Hudson will email you within one business day.</p>' +
    '<label for="vd-name">Your name</label><input id="vd-name" name="name" autocomplete="name" required maxlength="120">' +
    '<div class="vd-row"><div><label for="vd-email">Email</label><input id="vd-email" name="email" type="email" autocomplete="email" required maxlength="200"></div>' +
    '<div><label for="vd-phone">Phone <span>(optional)</span></label><input id="vd-phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div></div>' +
    '<div class="vd-row"><div><label for="vd-org">Your brokerage or team</label><input id="vd-org" name="organization" autocomplete="organization" required maxlength="160"></div>' +
    '<div><label for="vd-agents">Number of agents</label><input id="vd-agents" name="agents" inputmode="numeric" maxlength="40"></div></div>' +
    '<label for="vd-note">Best times, or anything else <span>(optional)</span></label><textarea id="vd-note" name="note" maxlength="2000"></textarea>' +
    '<div class="vd-trap" aria-hidden="true"><label for="vd-web">Website</label><input id="vd-web" name="website" tabindex="-1" autocomplete="off"></div>' +
    '<div class="vd-err" role="alert"></div>' +
    '<div class="vd-actions"><button type="submit" class="vd-send">Send request</button><button type="button" class="vd-x">Cancel</button></div>' +
    '</form>';
  document.body.appendChild(back);
  var form = back.querySelector('form'), err = back.querySelector('.vd-err'), send = back.querySelector('.vd-send'), lastFocus = null, sent = false;

  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    back.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { var f = form.querySelector('input'); if (f) f.focus(); }, 30);
  }
  function close() {
    back.classList.remove('on');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  back.addEventListener('click', function (e) { if (e.target === back || e.target.closest('.vd-x')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && back.classList.contains('on')) close(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sent) return close();
    var d = {}; [].forEach.call(form.elements, function (el) { if (el.name) d[el.name] = el.value.trim(); });
    if (!d.name) { err.textContent = 'Please add your name.'; return form.name.focus(); }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { err.textContent = 'That email doesn’t look right.'; return form.email.focus(); }
    if (!d.organization) { err.textContent = 'Please add your brokerage or team.'; return form.organization.focus(); }
    d.page = (location.pathname || '/').slice(0, 80);
    err.textContent = ''; send.disabled = true; send.textContent = 'Sending…';
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error((res.j && res.j.error) || 'fail');
        sent = true;
        form.innerHTML = '<div class="vd-done"><b>Thanks, ' + String(d.name).split(' ')[0].replace(/[<>&"]/g, '') + '!</b>' +
          '<p class="vd-sub">Hudson will email you at ' + String(d.email).replace(/[<>&"]/g, '') + ' within one business day to set up a time.</p>' +
          '<div class="vd-actions"><button type="submit" class="vd-send">Done</button></div></div>';
      })
      .catch(function (ex) {
        send.disabled = false; send.textContent = 'Send request';
        err.textContent = ex && ex.message && ex.message !== 'fail' && ex.message !== 'Failed to fetch' ? ex.message : 'Couldn’t send that right now. Please email support@vintorealty.com.';
      });
  });

  [].forEach.call(document.querySelectorAll('[data-plan="demo"],[data-plan="brokerage"],[data-demo],#cta'), function (a) {
    a.addEventListener('click', open);
  });
  window.VintoDemo = { open: open };
})();
