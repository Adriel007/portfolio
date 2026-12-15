/* core: shared plumbing. One scheduler, one virtual clock, pause switch, visibility gating. */
(function () {
  'use strict';
  var A = window.A = {};
  A.SHOT = /[?&]shot\b/.test(location.search);
  A.RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  A.STATIC = A.SHOT || A.RM;          // no ambient animation, frames drawn on demand
  A.paused = A.STATIC;                // virtual clock frozen
  A.t = 0;                            // virtual seconds (does not advance while paused)
  A.TAU = Math.PI * 2;
  A.C = { blue: '#58c4dd', yel: '#ffd54a', red: '#fc6255', green: '#83c167', teal: '#5cd0b3', mute: '#9aa7b4', ink: '#eef3f7' };
  A.SERIF = '"Latin Modern Roman","CMU Serif","STIX Two Text",Cambria,Georgia,"Times New Roman",serif';
  A.SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  A.$ = function (s, r) { return (r || document).querySelector(s); };
  A.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  A.smooth = function (x) { x = A.clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  A.lerp = function (a, b, t) { return a + (b - a) * t; };
  // seeded PRNG so every load (and every screenshot) is identical
  A.rng = function (seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  A.gauss = function (r) { var u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(A.TAU * v); };

  if (A.SHOT) document.documentElement.classList.add('shot');

  var modules = [], raf = 0, last = 0, nid = 0;
  A.stats = { raf: 0, frames: {}, errors: [] };
  A.modules = modules;

  function renderOne(m, dt) {
    if (!m.w) return false;
    m.ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
    m.ctx.clearRect(0, 0, m.w, m.h);
    A.stats.frames[m.id] = (A.stats.frames[m.id] || 0) + 1;
    return !!m.draw(m, A.STATIC ? m.shotT : A.t, dt);
  }

  function frame(ts) {
    raf = 0;
    var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    if (!A.paused && !A.STATIC) A.t += dt;
    A.stats.raf++;
    var need = false;
    for (var i = 0; i < modules.length; i++) {
      var m = modules[i];
      if (!m.vis) continue;                                  // off screen: nothing runs
      var ambient = m.anim && !A.paused && !A.STATIC;
      if (ambient || m.dirty || m.busy) {
        m.dirty = false;
        m.busy = renderOne(m, dt);
        if (ambient || m.busy) need = true;
      }
    }
    if (A.onFrame) A.onFrame(dt);
    if (A.onFrame && A.keepFrame) need = true;
    if (need) raf = requestAnimationFrame(frame); else last = 0;
  }
  A.wake = function () { if (!raf) raf = requestAnimationFrame(frame); };
  A.setPaused = function (p) {
    A.paused = !!p;
    document.documentElement.classList.toggle('paused', A.paused);
    if (!A.paused) A.wake();
    modules.forEach(function (m) { m.dirty = true; });
    A.wake();
  };

  /* makeCanvas(el, draw(m,t,dt)->busy, shotT, {onResize, anim:true|false}) */
  A.makeCanvas = function (el, drawFn, shotT, opts) {
    opts = opts || {};
    var m = { id: el.id || ('c' + (nid++)), el: el, ctx: el.getContext('2d'), w: 0, h: 0, dpr: 1,
      vis: A.STATIC, dirty: true, busy: false, anim: opts.anim !== false, draw: drawFn, shotT: shotT || 0 };
    function size() {
      var r = el.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w === m.w && h === m.h && dpr === m.dpr) return;
      m.w = w; m.h = h; m.dpr = dpr;
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      if (opts.onResize) opts.onResize(m);
      m.dirty = true; A.wake();
    }
    m.invalidate = function () { m.dirty = true; if (m.vis) A.wake(); };
    m.render = function () { return renderOne(m, 0.016); };
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(el);
    window.addEventListener('resize', size);
    if (!A.STATIC && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var v = es[0].isIntersecting;
        if (v && !m.vis) { m.dirty = true; m.vis = true; A.wake(); } else m.vis = v;
      }, { rootMargin: '60px' }).observe(el);
    } else if (!A.STATIC) m.vis = true;
    size();
    modules.push(m);
    if (A.STATIC) { m.render(); }
    else A.wake();
    return m;
  };

  window.addEventListener('error', function (e) { A.stats.errors.push(String(e.message)); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) A.wake(); });
})();
