/* carousel.js: "See it working" carousel (scroll-snap, arrows, dots, swipe, keyboard). Slides outside the view are clipped,
   so their canvases stop drawing by themselves (core.js only renders canvases that intersect the viewport). */
(function () {
  'use strict';
  var A = window.A, $ = A.$, $$ = A.$$, clamp = A.clamp;
  var track = $('#carTrack'); if (!track) return;
  var slides = $$('.slide', track), dots = $('#carDots'), prev = $('#carPrev'), next = $('#carNext'), idx = 0, tick = false;
  function titles() { return slides.map(function (s) { return s.querySelector('h3').textContent; }); }
  function build() {
    var t = titles();
    dots.innerHTML = '';
    t.forEach(function (name, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', name); b.title = name;
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    mark();
  }
  function mark() {
    $$('button', dots).forEach(function (b, i) { b.setAttribute('aria-selected', String(i === idx)); });
    prev.disabled = idx === 0; next.disabled = idx === slides.length - 1;
    slides.forEach(function (s, i) { s.setAttribute('aria-label', (i + 1) + ' / ' + slides.length); });
  }
  function go(i) { i = clamp(i, 0, slides.length - 1); idx = i; mark(); track.scrollTo({ left: i * track.clientWidth, behavior: A.STATIC ? 'auto' : 'smooth' }); }
  function sync() { tick = false; var i = clamp(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)), 0, slides.length - 1); if (i !== idx) { idx = i; mark(); } }
  track.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(sync); } }, { passive: true });
  prev.addEventListener('click', function () { go(idx - 1); });
  next.addEventListener('click', function () { go(idx + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.target !== track) return;   // arrows inside sliders and canvases keep their own meaning
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
  });
  if (!A.SHOT) window.addEventListener('resize', function () { track.scrollLeft = idx * track.clientWidth; });
  A.onLang(build);
  build();
  A.carousel = { index: function () { return idx; }, go: go, count: slides.length };
})();
