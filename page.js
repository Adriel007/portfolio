/* page.js: progress bar, nav, reveal, counters, stroke-written titles, camera HUD */
(function () {
  'use strict';
  var A = window.A, $ = A.$, $$ = A.$$, clamp = A.clamp, lerp = A.lerp, SHOT = A.SHOT, STATIC = A.STATIC;
  var prog = $('#progress'), navLinks = $$('#nav a'), line = $('#expList'), grid = $('#gridbg');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var hudX = $('#hudX'), hudY = $('#hudY');
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY, doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    var cur = -1, vh = window.innerHeight, i;
    for (i = 0; i < sections.length; i++) {   // all reads first, then all writes: one layout at most
      if (sections[i] && sections[i].getBoundingClientRect().top < vh * 0.4) cur = i;
    }
    var p = 0;
    if (line) {
      var r = line.getBoundingClientRect();
      var horiz = false;
      p = horiz ? (vh * 0.85 - r.top) / (vh * 0.35) : (vh * 0.7 - r.top) / r.height;
    }
    prog.style.transform = 'scaleX(' + clamp(y / max, 0, 1).toFixed(4) + ')';
    navLinks.forEach(function (a, k) { a.classList.toggle('on', k === cur); });
    if (line) line.style.setProperty('--p', clamp(p, 0, 1).toFixed(3));
    // "camera": the background grid pans slower than the page, and the HUD reads its coordinates
    if (grid && !A.paused) grid.style.transform = 'translate3d(0,' + (-(y * 0.18) % 56).toFixed(1) + 'px,0)';
    if (hudX) { hudX.textContent = (y / 120).toFixed(2); hudY.textContent = (y / max * 10).toFixed(2); }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  /* titles that write themselves: stroke first, fill after (see .write in the css) */
  $$('h2.write').forEach(function (h) { h.setAttribute('data-t', h.textContent); });

  function fmt(v, d) { return A.num(v.toFixed(d)); }
  function runCounter(el) {
    var from = parseFloat(el.dataset.from), to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    if (STATIC) { el.textContent = fmt(to, dec); return; }
    var t0 = performance.now(), dur = 1500;
    (function step(n) {
      var k = clamp((n - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(lerp(from, to, e), dec);
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to, dec);
    })(t0);
  }
  A.onLang(function () { $$('.cnt').forEach(function (c) { c.textContent = fmt(parseFloat(c.dataset.to), parseInt(c.dataset.dec || '0', 10)); }); });
  var reveals = $$('.reveal'), scenes = $$('.scene');
  if (SHOT || !('IntersectionObserver' in window)) {
    reveals.forEach(function (r) { r.classList.add('in'); });
    scenes.forEach(function (s) { s.classList.add('cam'); });
    $$('.cnt').forEach(function (c) { c.textContent = fmt(parseFloat(c.dataset.to), parseInt(c.dataset.dec || '0', 10)); });
    if (line) line.style.setProperty('--p', '1');
    if (prog) prog.style.transform = 'scaleX(0.37)';
    if (navLinks[0]) navLinks[0].classList.add('on');
    if (hudX) { hudX.textContent = '4.20'; hudY.textContent = '1.50'; }
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.cnt', e.target).forEach(runCounter);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (r) { io.observe(r); });
    var cam = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('cam'); cam.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    scenes.forEach(function (s) { cam.observe(s); });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }
})();
