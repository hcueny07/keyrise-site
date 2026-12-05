/* "Watch how it works" (Dec 4, 2026). Any [data-watch] button opens the walkthrough video in a player on the page
   (no new tab). It tries the new ~10-minute walkthrough first and falls back to the shorter how-to video, so the
   button works before and after the new file lands. Closes on Esc, the backdrop or the close button, and pauses. */
(function () {
  var css = '' +
    '.vw-back{position:fixed;inset:0;z-index:1100;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(5,8,8,.86);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}' +
    '.vw-back.on{display:flex}' +
    '.vw{position:relative;width:min(1100px,100%);}' +
    '.vw video{display:block;width:100%;max-height:calc(100vh - 110px);aspect-ratio:16/9;background:#000;border-radius:18px;box-shadow:0 40px 100px -30px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.1),0 0 90px -30px rgba(61,169,255,.45)}' +
    '.vw-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;color:#F4F3EF;font:600 16px/1.3 "Inter",-apple-system,Helvetica,Arial,sans-serif}' +
    '.vw-x{border:0;border-radius:999px;padding:9px 16px;background:rgba(255,255,255,.12);color:#fff;font:600 15px/1 "Inter",-apple-system,Helvetica,Arial,sans-serif;cursor:pointer}' +
    '.vw-x:hover{background:rgba(61,169,255,.25)}.vw-x:focus-visible{outline:3px solid #3DA9FF;outline-offset:3px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var back = document.createElement('div');
  back.className = 'vw-back';
  back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', 'How Vinto works, video');
  back.innerHTML = '<div class="vw"><div class="vw-top"><span>How Vinto works</span><button type="button" class="vw-x">Close ✕</button></div>' +
    '<video controls playsinline preload="none" poster="video/vinto-how-it-works.jpg">' +
    '<source src="video/vinto-how-it-works.mp4" type="video/mp4">' +
    '<source src="video/vinto-how-to.mp4" type="video/mp4">' +
    'Your browser can’t play this video. <a href="video/vinto-how-to.mp4">Download it</a>.</video></div>';
  document.body.appendChild(back);
  var video = back.querySelector('video'), x = back.querySelector('.vw-x'), last = null;

  function open(e) {
    if (e) e.preventDefault();
    last = document.activeElement;
    back.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    x.focus();
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }
  function close() {
    if (!back.classList.contains('on')) return;
    video.pause();
    back.classList.remove('on');
    document.documentElement.style.overflow = '';
    if (last && last.focus) last.focus();
  }
  back.addEventListener('click', function (e) { if (e.target === back || e.target === x) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  [].forEach.call(document.querySelectorAll('[data-watch]'), function (a) { a.addEventListener('click', open); });
  window.VintoWatch = { open: open, close: close };
  // vintorealty.com/#how (linked from the trial pages and emails) opens the walkthrough right away.
  if (location.hash === '#how') open();
})();
