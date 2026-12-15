/* practice.js: "Does it fit?" before/after slider (54 GB does not fit in a 15 GB notebook, 7 GB does) */
(function () {
  'use strict';
  var A = window.A, $ = A.$;
  var range = $('#fitRange'); if (!range) return;
  var fill = $('#fitFill'), out = $('#fitOut'), msg = $('#fitMsg'), go = $('#fitGo'), SCALE = 60, LAPTOP = 15, touched = false, raf = 0;
  var T = {
    pt: { no: 'Não cabe: {0} GB é mais que os 15 GB do notebook.', ok: 'Cabe: {0} GB é menos que os 15 GB do notebook.' },
    en: { no: 'Does not fit: {0} GB is more than the 15 GB laptop.', ok: 'Fits: {0} GB is less than the 15 GB laptop.' }
  };
  function paint() {
    var v = Math.round(parseFloat(range.value));
    fill.style.width = (v / SCALE * 100).toFixed(1) + '%';
    var fits = v <= LAPTOP;
    fill.className = 'fitfill ' + (fits ? 'ok' : 'no');
    out.textContent = v + ' GB';
    msg.textContent = T[A.lang][fits ? 'ok' : 'no'].replace('{0}', v);
    msg.className = 'fitmsg ' + (fits ? 'ok' : 'no');
  }
  function tween(to, ms) {
    cancelAnimationFrame(raf);
    if (A.STATIC) { range.value = to; paint(); return; }
    var from = parseFloat(range.value), t0 = performance.now();
    (function step(n) {
      var k = A.clamp((n - t0) / ms, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      range.value = from + (to - from) * e; paint();
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  range.addEventListener('input', function () { touched = true; cancelAnimationFrame(raf); paint(); });
  go.addEventListener('click', function () { touched = true; tween(parseFloat(range.value) > 30 ? 7 : 54, 2600); });
  A.onLang(paint);
  paint();
  /* play the shrink once, when the block first comes into view (unless the visitor already touched it) */
  if (!A.STATIC && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); setTimeout(function () { if (!touched) tween(7, 3200); }, 900); }
    }, { threshold: 0.6 });
    io.observe($('#fit'));
  }
  A.fit = { value: function () { return parseFloat(range.value); } };
})();
