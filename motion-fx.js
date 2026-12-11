/* Motion effects for getkeyridge.com (Dec 5, 2026). Uses Motion (motion.dev, MIT, vendor/motion.mini.js) for
   in-view triggers, the phone screen hand-offs and the hover lift; the rest is CSS in motion-fx.css.
   Nothing here moves for people who turn motion off. */
(function () {
  var M = window.Motion;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var ease = [0.2, 0.7, 0.2, 1];
  if (!M || still) return;
  document.documentElement.classList.add('fx');

  // Motion's small build animates but does not keep the last frame; keep it ourselves.
  function go(el, frames, opts) {
    var c = M.animate(el, frames, opts);
    var last = {};
    Object.keys(frames).forEach(function (k) { var v = frames[k]; last[k] = Array.isArray(v) ? v[v.length - 1] : v; });
    (c.finished || c).then(function () { Object.keys(last).forEach(function (k) { el.style[k] = last[k]; }); }, function () {});
    return c;
  }

  // ---------- Headlines arrive word by word (blur-fade) ----------
  function split(el) {
    var i = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement('span'); w.className = 'fx-w'; w.textContent = p;
            w.style.transition = 'opacity .8s cubic-bezier(.2,.7,.2,1),filter .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)';
            w.style.transitionDelay = (i++ * 0.07).toFixed(2) + 's';
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    })(el);
    el.classList.add('fx-words');
    el.classList.remove('reveal');
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  }
  var heads = $$('.hero h1, .ch h2, #pricing h2, .fhead h2, .last .bcard h2');
  heads.forEach(split);
  heads.forEach(function (h) { M.inView(h, function () { h.classList.add('fx-in'); }, { amount: 0.5 }); });

  // ---------- Number ticker on the black stats strip ----------
  var nums = $$('.strip b');
  if (nums.length) {
    M.inView(nums[0].closest('.strip'), function () {
      nums.forEach(function (b, k) {
        var end = b.textContent.trim();
        var m = end.match(/^(\$?)(\d+)$/);
        if (!m) return;
        var pre = m[1], to = +m[2];
        // $0 counts down from the monthly price; the others count up.
        var from = pre && to === 0 ? 11.99 : to === 0 ? 9 : 0, t0 = null, dur = 1400 + k * 150;
        function frame(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
          var v = from + (to - from) * e;
          b.textContent = pre + (from % 1 && p < 1 ? v.toFixed(2) : Math.round(v));
          if (p < 1) requestAnimationFrame(frame); else b.textContent = end;
        }
        requestAnimationFrame(frame);
      });
    }, { amount: 0.6 });
  }

  // ---------- Border beam on the black hero and pricing cards ----------
  $$('.hero .bcard, #pricing .bcard').forEach(function (c) {
    var s = document.createElement('span'); s.className = 'fx-beam'; s.setAttribute('aria-hidden', 'true'); c.appendChild(s);
  });
  // Stagger the button shimmers so they never sweep in step.
  $$('.btn-gold').forEach(function (b, k) { b.style.setProperty('--sd', (1.2 + k * 0.9).toFixed(1) + 's'); });

  // ---------- Animated beam diagram (chapter 02) ----------
  $$('.fx-flow').forEach(function (f) { M.inView(f, function () { f.classList.add('fx-on'); }, { amount: 0.45 }); });

  // ---------- Phone screen hand-off in the story: the new screen rises and sharpens ----------
  var screens = $$('#scr .s');
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function (list) {
      list.forEach(function (m) {
        var el = m.target;
        var was = (m.oldValue || '').split(' ').includes('on'), now = el.classList.contains('on');
        // Dec 5 fix: the animation used to leave opacity 1 on the screen it showed, so scrolling back UP the story the
        // later screens stayed on top. Stop and clear it whenever a screen hands off, so the CSS (.s / .s.on) decides.
        if (was && !now) { if (el._fx && el._fx.stop) el._fx.stop(); el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; }
        if (now && !was) {
          el._fx = M.animate(el, { opacity: [0, 1], transform: ['translateY(18px) scale(.985)', 'none'], filter: ['blur(6px)', 'blur(0px)'] }, { duration: 0.75, ease: ease });
          var done = function () { if (el.classList.contains('on')) { el.style.opacity = ''; el.style.transform = ''; el.style.filter = ''; } };
          if (el._fx && el._fx.finished && el._fx.finished.then) el._fx.finished.then(done, done); else if (el._fx && el._fx.then) el._fx.then(done, done);
        }
      });
    });
    screens.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }); });
  }

  // ---------- Hover lift on cards (pointer devices only) ----------
  if (matchMedia('(hover: hover)').matches) {
    $$('.bcard, .qs details, .strip').forEach(function (c) {
      c.classList.add('fx-lift');
      var up = c.classList.contains('strip') ? -3 : -5;
      c.addEventListener('pointerenter', function () { go(c, { transform: ['translateY(0px)', 'translateY(' + up + 'px)'] }, { duration: 0.35, ease: ease }); });
      c.addEventListener('pointerleave', function () { go(c, { transform: ['translateY(' + up + 'px)', 'translateY(0px)'] }, { duration: 0.45, ease: ease }); });
    });
  }
})();
