/* fx.js: cursor vector field, pause button, hidden matrix rain (type "matrix" or the Konami code) */
(function () {
  'use strict';
  var A = window.A, $ = A.$, TAU = A.TAU, clamp = A.clamp, STATIC = A.STATIC, SHOT = A.SHOT;

  /* ---------- pause button ---------- */
  var pb = $('#pauseBtn');
  if (A.RM && !SHOT) pb.style.display = 'none';
  pb.addEventListener('click', function () {
    var p = !A.paused; A.setPaused(p);
    pb.setAttribute('aria-pressed', String(p));
    pb.setAttribute('aria-label', A.tr(p ? 'resume' : 'pause'));
    pb.querySelector('.tip').textContent = A.tr(p ? 'resume' : 'pause');
  });
  A.onLang(function () { var p = A.paused && pb.getAttribute('aria-pressed') === 'true'; pb.setAttribute('aria-label', A.tr(p ? 'resume' : 'pause')); pb.querySelector('.tip').textContent = A.tr(p ? 'resume' : 'pause'); });
  if (A.STATIC) { document.documentElement.classList.add('paused'); }

  /* ---------- cursor vector field (fine pointers only) ---------- */
  var fine = (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) || /[?&]fine\b/.test(location.search);
  if (fine && !STATIC) {
    var cv = document.createElement('canvas'); cv.id = 'field'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var mx = -999, my = -999, act = 0, trail = [], S = 46;
    var fm = A.makeCanvas(cv, function (m, t, dt) {
      var c = m.ctx, w = m.w, h = m.h;
      act = Math.max(0, act - dt * 0.9);
      for (var q = trail.length - 1; q >= 0; q--) { trail[q].a -= dt * 1.6; if (trail[q].a <= 0) trail.splice(q, 1); }
      if (act <= 0 && !trail.length) return false;
      var R = 190, x0 = Math.max(0, Math.floor((mx - R) / S)), x1 = Math.ceil((mx + R) / S), y0 = Math.max(0, Math.floor((my - R) / S)), y1 = Math.ceil((my + R) / S);
      c.lineCap = 'round';
      for (var gy = y0; gy <= y1; gy++) for (var gx = x0; gx <= x1; gx++) {
        var px = gx * S + S / 2, py = gy * S + S / 2, dx = mx - px, dy = my - py, d = Math.hypot(dx, dy);
        if (d > R || d < 6) continue;
        var k = (1 - d / R), a = k * k * 0.55 * Math.min(1, act * 2 + 0.25), L = 5 + 15 * k, ux = dx / d, uy = dy / d;
        c.strokeStyle = 'rgba(88,196,221,' + a.toFixed(3) + ')'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(px - ux * L / 2, py - uy * L / 2); c.lineTo(px + ux * L / 2, py + uy * L / 2);
        c.moveTo(px + ux * L / 2, py + uy * L / 2); c.lineTo(px + ux * (L / 2 - 4) - uy * 3, py + uy * (L / 2 - 4) + ux * 3);
        c.moveTo(px + ux * L / 2, py + uy * L / 2); c.lineTo(px + ux * (L / 2 - 4) + uy * 3, py + uy * (L / 2 - 4) - ux * 3);
        c.stroke();
      }
      for (var i = 0; i < trail.length; i++) {
        c.fillStyle = 'rgba(255,213,74,' + (trail[i].a * 0.7).toFixed(2) + ')'; c.beginPath(); c.arc(trail[i].x, trail[i].y, 2 + trail[i].a * 2, 0, TAU); c.fill();
      }
      return true;
    }, 0, { anim: false });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY; act = 1;
      if (!trail.length || Math.hypot(trail[trail.length - 1].x - mx, trail[trail.length - 1].y - my) > 14) { trail.push({ x: mx, y: my, a: 1 }); if (trail.length > 14) trail.shift(); }
      fm.invalidate();
    }, { passive: true });
  }

  /* ---------- hidden matrix rain: blue and yellow, 8 seconds ---------- */
  var rainOn = false;
  function rain() {
    if (rainOn) return; rainOn = true;
    var cv2 = document.createElement('canvas'); cv2.id = 'rain'; cv2.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv2);
    var CH = '01-+ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ−αΔ', cols = [], FS = 16, born = performance.now(), TLEN = 16;
    function hash(a, b) { var x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); }
    var rm = A.makeCanvas(cv2, function (m, t, dt) {
      var c = m.ctx, w = m.w, h = m.h, n = Math.ceil(w / FS), age = (performance.now() - born) / 1000;
      while (cols.length < n) cols.push({ y: -Math.random() * 30, v: 9 + Math.random() * 14 });
      var fade = age < 0.6 ? age / 0.6 : age > 7.2 ? Math.max(0, 1 - (age - 7.2) / 0.8) : 1;
      c.fillStyle = 'rgba(4,8,12,' + (0.78 * fade).toFixed(2) + ')'; c.fillRect(0, 0, w, h);
      c.font = '15px "Courier New",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var frame = Math.floor(age * 9);
      for (var i = 0; i < n; i++) {
        var col = cols[i]; col.y += col.v * dt; if (col.y * FS - TLEN * FS > h) col.y = -Math.random() * 12;
        for (var k = 0; k < TLEN; k++) {
          var row = Math.floor(col.y) - k; if (row < 0 || row * FS > h) continue;
          var g = CH.charAt(Math.floor(hash(i + frame * (k === 0 ? 1 : 0) , row) * CH.length));
          var a = (1 - k / TLEN) * fade;
          c.fillStyle = k === 0 ? 'rgba(255,213,74,' + fade.toFixed(2) + ')' : k < 3 ? 'rgba(255,236,160,' + (a * 0.9).toFixed(2) + ')' : 'rgba(88,196,221,' + (a * 0.85).toFixed(2) + ')';
          c.fillText(g, i * FS + FS / 2, row * FS + FS / 2);
        }
      }
      if (age > 8) { rm.vis = false; var ix = A.modules.indexOf(rm); if (ix >= 0) A.modules.splice(ix, 1); cv2.remove(); rainOn = false; return false; }
      return true;
    }, 0, { anim: true });
    // a static (reduced motion) viewer still gets the frame, held for a moment
    if (A.STATIC) setTimeout(function () { var ix = A.modules.indexOf(rm); if (ix >= 0) A.modules.splice(ix, 1); cv2.remove(); rainOn = false; }, 3000);
    A.rainOn = function () { return rainOn; };
  }
  A.rain = rain;
  var typed = '', KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], ki = 0, taps = 0, tapT = 0;
  window.addEventListener('keydown', function (e) {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && e.key.length === 1) { /* typing in a field is not a command */ return; }
    var k = e.key;
    if (k.length === 1) { typed = (typed + k.toLowerCase()).slice(-6); if (typed.slice(-6) === 'matrix') { typed = ''; rain(); } }
    var want = KON[ki]; if (k === want || k.toLowerCase() === want) { ki++; if (ki === KON.length) { ki = 0; rain(); } } else ki = (k === KON[0]) ? 1 : 0;
  });
  // touch: tap the logo five times
  var brand = $('#brand');
  if (brand) brand.addEventListener('click', function () {
    var n = performance.now(); taps = (n - tapT < 900) ? taps + 1 : 1; tapT = n; if (taps >= 5) { taps = 0; rain(); }
  });

  /* ---------- hooks for the test script ---------- */
  A.probe = function () {
    return { raf: A.stats.raf, frames: JSON.parse(JSON.stringify(A.stats.frames)), errors: A.stats.errors.slice(), paused: A.paused, t: A.t };
  };
})();
