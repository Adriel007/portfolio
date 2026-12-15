/* ternary.js: hero weight matrix, ternarization lab (histogram + 3D cloud), multiplication-free matmul lab */
(function () {
  'use strict';
  var A = window.A, $ = A.$, $$ = A.$$, clamp = A.clamp, lerp = A.lerp, smooth = A.smooth, TAU = A.TAU, C = A.C, SERIF = A.SERIF, SANS = A.SANS;
  var STATIC = A.STATIC, SHOT = A.SHOT, makeCanvas = A.makeCanvas;
  var RGB = { blue: [88, 196, 221], red: [252, 98, 85], grey: [154, 167, 180], yel: [255, 213, 74] };
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')'; }
  function mix(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function sgn(v) { return v > 0 ? 1 : v < 0 ? -1 : 0; }
  function fmtI(v) { return v > 0 ? '+' + v : v < 0 ? '−' + (-v) : '0'; }

  /* ================= HERO: weight matrix that collapses ================= */
  (function hero() {
    var cv = $('#heroMat'); if (!cv) return;
    var info = $('#matInfo');
    var R = 10, K = 16, TH = 0.3, i, j;
    var rnd = A.rng(11), W = [], Q = [];
    for (i = 0; i < R; i++) { W.push([]); Q.push([]); for (j = 0; j < K; j++) {
      var v = clamp(A.gauss(rnd) * 0.52, -0.98, 0.98); v = Math.round(v * 100) / 100; W[i].push(v); Q[i].push(Math.abs(v) < TH ? 0 : sgn(v));
    } }
    var g = 0, gT = 1, hold = 1.1, hi = -1, hj = -1, hv = new Float32Array(R * K), px = -1, py = -1, ring = [];
    info.textContent = A.tr('heroInfo'); A.onLang(function () { if (hi < 0) info.textContent = A.tr('heroInfo'); });
    if (STATIC) g = SHOT ? 0.62 : 1;
    var geo = { cell: 20, ox: 0, oy: 0, gap: 2 };

    var m = makeCanvas(cv, function (m, t, dt) {
      var c = m.ctx, w = m.w, h = m.h, busy = false;
      var cell = Math.min(w / K, h / R), ox = (w - cell * K) / 2, oy = (h - cell * R) / 2, gap = Math.max(1.5, cell * 0.1);
      geo.cell = cell; geo.ox = ox; geo.oy = oy;
      if (!STATIC) {
        if (Math.abs(g - gT) < 0.001) { g = gT; if (!A.paused) { hold -= dt; if (hold <= 0) { gT = 1 - gT; hold = 3.4; } } }
        else { g += Math.sign(gT - g) * dt / 2.7; g = clamp(g, 0, 1); busy = true; }
      }
      var showNum = cell >= 28, showTern = cell >= 19;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = (showNum ? Math.round(cell * 0.34) : 10) + 'px ' + SERIF;
      for (i = 0; i < R; i++) for (j = 0; j < K; j++) {
        var idx = i * K + j, d = (i / (R - 1) * 0.45 + j / (K - 1) * 0.55);
        var mm = smooth(g * 1.75 - d * 0.75);
        var target = (i === hi && j === hj) ? 1 : 0;
        if (!STATIC) { var dd = Math.hypot(i - hi, j - hj); target = hi < 0 ? 0 : Math.max(0, 1 - dd / 3.2) * (dd === 0 ? 1 : 0.55); hv[idx] += (target - hv[idx]) * Math.min(1, dt * 12); if (Math.abs(target - hv[idx]) > 0.01) busy = true; }
        var hvv = hv[idx];
        var w0 = W[i][j], q0 = Q[i][j];
        // colours: float = tint by |w|, ternary = solid
        var cf = w0 >= 0 ? RGB.blue : RGB.red, af = 0.1 + 0.8 * Math.pow(Math.abs(w0), 0.8);
        var ct = q0 > 0 ? RGB.blue : q0 < 0 ? RGB.red : RGB.grey, at = q0 === 0 ? 0.1 : 0.95;
        var col = mix(cf, ct, mm), a = lerp(af, at, mm) * (0.9 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.9 - (i + j) * 0.6)));
        var s = cell - gap, x = ox + j * cell + gap / 2 - hvv * cell * 0.1, y = oy + i * cell + gap / 2 - hvv * cell * 0.1, sz = s + hvv * cell * 0.2;
        c.fillStyle = rgba(col, Math.min(1, a + hvv * 0.25));
        rr(c, x, y, sz, sz, Math.max(2, cell * 0.14)); c.fill();
        // wave front
        var wf = Math.pow(Math.sin(Math.PI * mm), 3);
        if (wf > 0.05) { c.strokeStyle = rgba(RGB.yel, wf * 0.85); c.lineWidth = 1.4; rr(c, x, y, sz, sz, Math.max(2, cell * 0.14)); c.stroke(); }
        if (hvv > 0.35) { c.strokeStyle = 'rgba(255,255,255,' + (hvv * 0.7).toFixed(2) + ')'; c.lineWidth = 1.5; rr(c, x, y, sz, sz, Math.max(2, cell * 0.14)); c.stroke(); }
        if (showNum) {
          var val = lerp(w0, q0, mm);
          c.fillStyle = q0 === 0 && mm > 0.9 ? 'rgba(154,167,180,0.75)' : 'rgba(238,243,247,' + (0.55 + 0.4 * Math.abs(val)).toFixed(2) + ')';
          c.fillText(mm > 0.92 ? fmtI(q0) : (val < 0 ? '−' : '') + Math.abs(val).toFixed(1).replace(/^0/, ''), x + sz / 2, y + sz / 2 + 1);
        } else if (showTern && mm > 0.92) {
          c.fillStyle = q0 === 0 ? 'rgba(154,167,180,0.7)' : 'rgba(6,8,12,0.85)';
          c.fillText(q0 === 0 ? '0' : q0 > 0 ? '+' : '−', x + sz / 2, y + sz / 2 + 1);
        }
      }
      // click ripples
      for (var r = ring.length - 1; r >= 0; r--) {
        var age = (A.STATIC ? 0.4 : (performance.now() - ring[r].t0) / 700);
        if (age >= 1) { ring.splice(r, 1); continue; }
        c.strokeStyle = 'rgba(255,213,74,' + (0.7 * (1 - age)).toFixed(2) + ')'; c.lineWidth = 2;
        c.beginPath(); c.arc(ring[r].x, ring[r].y, age * Math.max(w, h) * 0.5, 0, TAU); c.stroke(); busy = true;
      }
      return busy;
    }, 0, {});

    function cellAt(e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      var jj = Math.floor((x - geo.ox) / geo.cell), ii = Math.floor((y - geo.oy) / geo.cell);
      return (ii >= 0 && ii < R && jj >= 0 && jj < K) ? [ii, jj] : null;
    }
    function setHover(p) {
      var ni = p ? p[0] : -1, nj = p ? p[1] : -1;
      if (ni === hi && nj === hj) return;
      hi = ni; hj = nj;
      if (p) {
        var w0 = W[hi][hj], q0 = Q[hi][hj];
        info.textContent = 'W[' + hi + ',' + hj + '] = ' + (w0 < 0 ? '−' : '') + A.num(Math.abs(w0).toFixed(2)) + '   →   ' + fmtI(q0) + (q0 === 0 ? '  ' + A.tr('cellZero') : '');
      } else info.textContent = A.tr('heroInfo');
      m.invalidate();
    }
    cv.addEventListener('pointermove', function (e) { setHover(cellAt(e)); });
    cv.addEventListener('pointerleave', function () { setHover(null); });
    cv.addEventListener('pointerdown', function (e) {
      var p = cellAt(e); setHover(p);
      gT = 1 - gT; hold = 8;
      if (STATIC) g = gT;
      var r = cv.getBoundingClientRect(); ring.push({ x: e.clientX - r.left, y: e.clientY - r.top, t0: performance.now() });
      m.invalidate();
    });
    cv.tabIndex = 0;
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); gT = 1 - gT; hold = 8; if (STATIC) g = gT; m.invalidate(); } });
    A.hero = { state: function () { return { g: g, gT: gT }; } };
  })();

  /* ================= LAB: ternarization with histogram + cloud ================= */
  (function lab() {
    var hc = $('#histCanvas'), cc = $('#cloudCanvas'), slider = $('#thr'); if (!hc || !cc || !slider) return;
    var N = 900, rnd = A.rng(5), wv = new Float32Array(N), yv = new Float32Array(N), zv = new Float32Array(N), i;
    for (i = 0; i < N; i++) { wv[i] = A.gauss(rnd); yv[i] = clamp(A.gauss(rnd) * 0.55, -1.5, 1.5); zv[i] = clamp(A.gauss(rnd) * 0.55, -1.5, 1.5); }
    var NB = 49, LO = -3, HI = 3, bins = new Float32Array(NB), maxBin = 0;
    for (i = 0; i < N; i++) { var b = Math.floor((wv[i] - LO) / (HI - LO) * NB); if (b >= 0 && b < NB) bins[b]++; }
    for (i = 0; i < NB; i++) maxBin = Math.max(maxBin, bins[i]);
    var thr = parseFloat(slider.value), alpha = 0, zeros = 0, rms = 0;
    var k = STATIC ? 1 : 0, kT = 1, yaw = 0.6, pitch = 0.35, dYaw = 0, dPitch = 0, drag = null, spin = true;
    var oThr = $('#thrOut'), oZ = $('#tZero'), oA = $('#tAlpha'), oE = $('#tErr');
    var bC = $('#collapseBtn'), bR = $('#releaseBtn');

    function stats() {
      var s = 0, n = 0, z = 0, e = 0;
      for (i = 0; i < N; i++) { var a = Math.abs(wv[i]); if (a > thr) { s += a; n++; } else z++; }
      alpha = n ? s / n : 0; zeros = z / N;
      for (i = 0; i < N; i++) { var a2 = Math.abs(wv[i]); var q = a2 > thr ? sgn(wv[i]) * alpha : 0; e += (wv[i] - q) * (wv[i] - q); }
      rms = Math.sqrt(e / N);
      oThr.textContent = A.num(thr.toFixed(2)); oZ.textContent = Math.round(zeros * 100) + '%'; oA.textContent = A.num(alpha.toFixed(2)); oE.textContent = A.num(rms.toFixed(2));
      slider.value = thr;
    }
    function setBtn() { bC.classList.toggle('on', kT === 1); bR.classList.toggle('on', kT === 0); }
    var stamp = -1;
    function step(dt) {
      if (A.stats.raf === stamp && !STATIC) return false; stamp = A.stats.raf;
      var busy = false;
      if (!STATIC) {
        if (Math.abs(k - kT) > 0.001) { k += Math.sign(kT - k) * dt / 1.6; k = clamp(k, 0, 1); busy = true; } else k = kT;
      } else k = kT;
      return busy;
    }
    function changed() { hm.invalidate(); cm.invalidate(); }

    var hm = makeCanvas(hc, function (m, t, dt) {
      var busy = step(dt), c = m.ctx, w = m.w, h = m.h;
      var padL = 12, padR = 12, padT = 30, padB = 40;
      var X = function (v) { return padL + (v - LO) / (HI - LO) * (w - padL - padR); };
      var base = h - padB, H = base - padT;
      // axis + ticks
      c.strokeStyle = 'rgba(88,196,221,0.09)'; c.lineWidth = 1; c.beginPath();
      for (var gx = -3; gx <= 3; gx++) { c.moveTo(Math.round(X(gx)) + 0.5, padT); c.lineTo(Math.round(X(gx)) + 0.5, base); }
      c.stroke();
      c.strokeStyle = 'rgba(88,196,221,0.4)'; c.beginPath(); c.moveTo(padL, base + 0.5); c.lineTo(w - padR, base + 0.5); c.stroke();
      c.fillStyle = C.mute; c.font = '12px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'top';
      for (var tk = -3; tk <= 3; tk += (w < 420 ? 3 : 1)) c.fillText(String(tk), X(tk), base + 6);
      // gap shading
      c.fillStyle = 'rgba(255,213,74,0.07)'; c.fillRect(X(-thr), padT, X(thr) - X(-thr), H);
      // float histogram
      var bw = (w - padL - padR) / NB;
      var fa = 1 - smooth(k);
      for (i = 0; i < NB; i++) {
        var cx = LO + (i + 0.5) / NB * (HI - LO), hh = bins[i] / maxBin * H * 0.62;
        var inGap = Math.abs(cx) <= thr, col = inGap ? mix(RGB.blue, RGB.grey, 0.0) : RGB.blue;
        var cl = cx > 0 ? RGB.blue : RGB.red;
        var cc2 = mix(RGB.blue, inGap ? RGB.grey : cl, smooth(k));
        c.fillStyle = rgba(cc2, (0.28 + 0.5 * (inGap ? 0.4 : 1)) * (0.25 + 0.75 * fa));
        c.fillRect(padL + i * bw + 0.5, base - hh, Math.max(1, bw - 1), hh);
        void col;
      }
      // ternary spikes: three levels, height = fraction of weights
      var fk = smooth(k);
      if (fk > 0.01) {
        var nNeg = 0, nPos = 0; for (i = 0; i < N; i++) { if (wv[i] > thr) nPos++; else if (wv[i] < -thr) nNeg++; }
        var levels = [[-alpha, nNeg / N, RGB.red, '−α'], [0, zeros, RGB.grey, '0'], [alpha, nPos / N, RGB.blue, '+α']];
        var sw = Math.max(10, Math.min(34, (w - padL - padR) * 0.07));
        levels.forEach(function (L) {
          var x0 = X(L[0]), hh2 = L[1] * H * 0.95 * fk;
          c.fillStyle = rgba(L[2], L[0] === 0 ? 0.55 : 0.95);
          c.fillRect(x0 - sw / 2, base - hh2, sw, hh2);
          c.strokeStyle = rgba(L[2], fk); c.lineWidth = 1.4; c.strokeRect(x0 - sw / 2, base - hh2, sw, hh2);
          c.fillStyle = 'rgba(238,243,247,' + fk.toFixed(2) + ')'; c.font = 'italic 15px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'bottom';
          c.fillText(L[3] + (sw < 26 && L[0] !== 0 ? ' ' + Math.round(L[1] * 100) + '%' : ''), x0, base - hh2 - 4);
          if (hh2 > 22 && sw >= 26) { c.font = '12px ' + SANS; c.fillStyle = 'rgba(6,8,12,0.9)'; c.textBaseline = 'top'; if (L[0] !== 0) c.fillText(Math.round(L[1] * 100) + '%', x0, base - hh2 + 6); }
        });
      }
      // threshold handles
      [-1, 1].forEach(function (sd) {
        var x = X(sd * thr);
        c.setLineDash([4, 4]); c.strokeStyle = C.yel; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, padT - 8); c.lineTo(x, base); c.stroke(); c.setLineDash([]);
        c.fillStyle = C.yel; c.beginPath(); c.moveTo(x, padT - 10); c.lineTo(x - 6, padT - 20); c.lineTo(x + 6, padT - 20); c.closePath(); c.fill();
      });
      c.font = 'italic 14px ' + SERIF; c.fillStyle = C.yel; c.textAlign = 'center'; c.textBaseline = 'bottom';
      if (thr > 0.25) c.fillText('Δ', X(0), padT - 8 + 12 - 12 + 6);
      c.fillStyle = C.mute; c.font = '12px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'top';
      c.fillText(A.tr('wval'), padL + 2, h - 16);
      c.textAlign = 'right'; c.fillText(k < 0.5 ? A.tr('wfloat') : A.tr('wtern'), w - padR - 2, h - 16);
      return busy;
    }, 0, { anim: false });

    var cm = makeCanvas(cc, function (m, t, dt) {
      var busy = step(dt), c = m.ctx, w = m.w, h = m.h;
      if (!STATIC && !drag && spin && !A.paused) yaw += dt * 0.32;
      var cy = Math.cos(yaw + dYaw), sy = Math.sin(yaw + dYaw), cp = Math.cos(pitch + dPitch), sp = Math.sin(pitch + dPitch);
      var sc = Math.min(w / 7.4, h / 4.4), cxm = w / 2, cym = h / 2 + 4, F = 7;
      var fk = smooth(k), proj = [];
      function P(x, y, z) {
        var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        var y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        var f = F / (F + z2 * 0.9 + 1.2);
        return [cxm + x1 * sc * f, cym + y1 * sc * f, f, z2];
      }
      // floor grid on the x-z plane
      c.strokeStyle = 'rgba(88,196,221,0.10)'; c.lineWidth = 1; c.beginPath();
      for (var gi = -3; gi <= 3; gi++) {
        var a1 = P(gi, 1.3, -1.6), a2 = P(gi, 1.3, 1.6); c.moveTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]);
        var b1 = P(-3, 1.3, gi * 0.53), b2 = P(3, 1.3, gi * 0.53); c.moveTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]);
      }
      c.stroke();
      // x axis
      var o1 = P(-3.2, 0, 0), o2 = P(3.2, 0, 0);
      c.strokeStyle = 'rgba(88,196,221,0.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(o1[0], o1[1]); c.lineTo(o2[0], o2[1]); c.stroke();
      // points
      var al = alpha;
      for (i = 0; i < N; i++) {
        var w0 = wv[i], aw = Math.abs(w0), q = aw > thr ? sgn(w0) * al : 0, xx = lerp(w0, q, fk);
        var p = P(xx, yv[i], zv[i]);
        var cls = aw > thr ? (w0 > 0 ? RGB.blue : RGB.red) : RGB.grey;
        var col = mix([170, 200, 215], cls, fk);
        var depth = clamp(0.35 + (p[2] - 0.7) * 1.3, 0.22, 1);
        c.fillStyle = rgba(col, depth * (cls === RGB.grey && fk > 0.5 ? 0.55 : 0.92));
        var s = 1.5 + 1.9 * p[2] * (w < 420 ? 0.8 : 1);
        c.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
      }
      // cluster labels
      if (fk > 0.2) {
        c.font = 'italic 15px ' + SERIF; c.textAlign = 'center'; c.textBaseline = 'middle';
        [[-al, '−1', RGB.red], [0, '0', RGB.grey], [al, '+1', RGB.blue]].forEach(function (L) {
          var p2 = P(L[0], -1.55, 0); c.fillStyle = rgba(L[2], fk); c.fillText(L[1], p2[0], p2[1]);
        });
      }
      c.fillStyle = C.mute; c.font = '12px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'top';
      c.fillText(A.tr('rotate'), 10, h - 18);
      return busy;
    }, 0.8, { anim: true });

    slider.addEventListener('input', function () { thr = parseFloat(slider.value); stats(); changed(); });
    bC.addEventListener('click', function () { kT = 1; if (STATIC) k = 1; setBtn(); changed(); });
    bR.addEventListener('click', function () { kT = 0; if (STATIC) k = 0; setBtn(); changed(); });
    // drag the yellow lines on the histogram
    var dragH = false;
    function fromH(e) {
      var r = hc.getBoundingClientRect(), v = LO + ((e.clientX - r.left) - 12) / (r.width - 24) * (HI - LO);
      thr = clamp(Math.round(Math.abs(v) * 100) / 100, 0, 2); stats(); changed();
    }
    hc.addEventListener('pointerdown', function (e) { dragH = true; try { hc.setPointerCapture(e.pointerId); } catch (x) {} fromH(e); });
    hc.addEventListener('pointermove', function (e) { if (dragH) fromH(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { hc.addEventListener(n, function () { dragH = false; }); });
    // drag the cloud to rotate
    cc.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: dYaw, pitch: dPitch }; try { cc.setPointerCapture(e.pointerId); } catch (x) {} });
    cc.addEventListener('pointermove', function (e) {
      if (!drag) return;
      dYaw = drag.yaw + (e.clientX - drag.x) * 0.01; dPitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.01, -1.2, 1.2); cm.invalidate();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { cc.addEventListener(n, function () { drag = null; }); });
    stats(); setBtn(); A.onLang(stats);
    A.tern = { get: function () { return { thr: thr, k: k, kT: kT, zeros: zeros, alpha: alpha, rms: rms }; } };
  })();

  /* ================= MATMUL: y = W x without multiplications ================= */
  (function matmul() {
    var grid = $('#mmGrid'), fx = $('#mmFx'), stage = $('#mmStage'); if (!grid || !fx) return;
    var R = 4, K = 6, i, j;
    var rnd = A.rng(23), Wf = [], Wt = [];
    for (i = 0; i < R; i++) { Wf.push([]); Wt.push([]); for (j = 0; j < K; j++) {
      var v = Math.round(clamp(A.gauss(rnd) * 0.75, -1.5, 1.5) * 10) / 10; if (Math.abs(v) < 0.1) v = 0.2;
      Wf[i].push(v); Wt[i].push(Math.abs(v) < 0.4 ? 0 : sgn(v));
    } }
    var x = [3, -2, 5, 1, -4, 2], xr = A.rng(99);
    var mode = 'tern', userTouched = false, started = false;
    var cells = [], xcs = [], ycs = [], pos = null;
    // build DOM
    function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
    for (j = 0; j < K; j++) { var xe = el('div', 'xc'); xcs.push(xe); grid.appendChild(xe); }
    grid.appendChild(el('div', 'corner'));
    for (i = 0; i < R; i++) {
      cells.push([]);
      for (j = 0; j < K; j++) {
        var b = el('button', 'cell'); b.type = 'button'; b.dataset.i = i; b.dataset.j = j; cells[i].push(b); grid.appendChild(b);
      }
      var ye = el('div', 'yc', '0'); ycs.push(ye); grid.appendChild(ye);
    }
    var cnt = $('#mmCount');
    function paintW() {
      for (i = 0; i < R; i++) for (j = 0; j < K; j++) {
        var b = cells[i][j];
        if (mode === 'tern') {
          var q = Wt[i][j]; b.textContent = fmtI(q); b.className = 'cell ' + (q > 0 ? 'p' : q < 0 ? 'n' : 'z'); b.disabled = false;
          b.setAttribute('aria-label', A.tr('cellAria', i + 1, j + 1, q > 0 ? A.tr('plus1') : q < 0 ? A.tr('minus1') : A.tr('zero')));
        } else {
          var f = Wf[i][j]; b.textContent = (f < 0 ? '−' : '') + A.num(Math.abs(f).toFixed(1)); b.className = 'cell f ' + (f > 0 ? 'p' : 'n'); b.disabled = true;
          b.setAttribute('aria-label', A.tr('cellAriaF', i + 1, j + 1, A.num(f.toFixed(1))));
        }
      }
      for (j = 0; j < K; j++) xcs[j].textContent = (x[j] < 0 ? '−' : '') + Math.abs(x[j]);
    }
    function wv(i2, j2) { return mode === 'tern' ? Wt[i2][j2] : Wf[i2][j2]; }
    var ops = [];
    for (i = 0; i < R; i++) for (j = 0; j < K; j++) ops.push([i, j]);
    function dur(o) { return mode === 'tern' && Wt[o[0]][o[1]] === 0 ? 0.05 : 0.17; }
    function term(o) { return wv(o[0], o[1]) * x[o[1]]; }
    function fmtV(v) { var s = mode === 'tern' ? String(Math.abs(v)) : A.num(Math.abs(v).toFixed(1)); return (v < 0 ? '−' : '') + s; }
    var run = { k: 0, p: 0 }, lastK = -1, flash = [0, 0, 0, 0], idleTimer = 0;
    function partial(kk) {
      var acc = [0, 0, 0, 0], ad = 0, sb = 0, sk = 0, mu = 0;
      for (var q = 0; q < kk && q < ops.length; q++) {
        var o = ops[q], wq = wv(o[0], o[1]);
        acc[o[0]] += term(o);
        if (mode === 'tern') { if (wq > 0) ad++; else if (wq < 0) sb++; else sk++; } else { mu++; ad++; }
      }
      return { acc: acc, ad: ad, sb: sb, sk: sk, mu: mu };
    }
    function show(kk) {
      var s = partial(kk);
      for (var r = 0; r < R; r++) ycs[r].textContent = fmtV(mode === 'tern' ? Math.round(s.acc[r]) : Math.round(s.acc[r] * 10) / 10);
      if (mode === 'tern') cnt.innerHTML = '<span class="pill big0"><b>' + s.mu + '</b> ' + A.tr('pMul') + '</span><span class="pill pp"><b>' + s.ad + '</b> ' + A.tr('pAdd') + '</span><span class="pill pn"><b>' + s.sb + '</b> ' + A.tr('pSub') + '</span><span class="pill pz"><b>' + s.sk + '</b> ' + A.tr('pSkip') + '</span>';
      else cnt.innerHTML = '<span class="pill bigm"><b>' + s.mu + '</b> ' + A.tr('pMul') + '</span><span class="pill pp"><b>' + s.ad + '</b> ' + A.tr('pAdd') + '</span><span class="pill pz">' + A.tr('pFloat') + '</span>';
    }
    function measure() {
      var sr = stage.getBoundingClientRect(); pos = { x: [], y: [], cell: [], sw: sr.width, sh: sr.height };
      xcs.forEach(function (e) { var r = e.getBoundingClientRect(); pos.x.push([r.left - sr.left + r.width / 2, r.top - sr.top + r.height / 2]); });
      ycs.forEach(function (e) { var r = e.getBoundingClientRect(); pos.y.push([r.left - sr.left + r.width / 2, r.top - sr.top + r.height / 2, r.width, r.height]); });
      for (i = 0; i < R; i++) { pos.cell.push([]); for (j = 0; j < K; j++) { var r2 = cells[i][j].getBoundingClientRect(); pos.cell[i].push([r2.left - sr.left, r2.top - sr.top, r2.width, r2.height]); } }
    }
    function restart(instant) {
      clearTimeout(idleTimer);
      run.k = 0; run.p = 0; lastK = -1; flash = [0, 0, 0, 0];
      if (STATIC || instant) { run.k = ops.length; show(run.k); }
      else show(0);
      measure(); m.invalidate();
    }
    var m = makeCanvas(fx, function (m, t, dt) {
      var c = m.ctx, busy = false, kk = run.k;
      measure();   // cells can change width as y changes: always use the live layout
      if (SHOT) { kk = 11; run.p = 0.55; show(kk); }   // frozen mid-flight for screenshots
      else if (!started && !STATIC) { started = true; restart(); kk = 0; }
      if (!STATIC && kk < ops.length && !SHOT) {
        run.p += dt / dur(ops[kk]);
        if (run.p >= 1) { var o0 = ops[kk]; run.p = 0; run.k = ++kk; flash[o0[0]] = 1; show(kk); if (kk >= ops.length) idleTimer = setTimeout(function () { if (m.vis && !A.paused && !userTouched) restart(); }, 7000); }
        busy = kk < ops.length;
      }
      var w = m.w;
      // processed cells tinted
      for (var q = 0; q < Math.min(kk, ops.length); q++) {
        var oq = ops[q], pc = pos.cell[oq[0]][oq[1]], wq = wv(oq[0], oq[1]);
        if (wq !== 0 || mode !== 'tern') { c.fillStyle = wq > 0 ? 'rgba(88,196,221,0.20)' : 'rgba(252,98,85,0.20)'; }
        else c.fillStyle = 'rgba(154,167,180,0.06)';
        rr(c, pc[0], pc[1], pc[2], pc[3], 8); c.fill();
      }
      // flying chip
      if (kk < ops.length) {
        var o = ops[kk], xi = pos.x[o[1]], ce = pos.cell[o[0]][o[1]], yy = pos.y[o[0]], p = run.p;
        var cx = ce[0] + ce[2] / 2, cyy = ce[1] + ce[3] / 2, wq2 = wv(o[0], o[1]);
        c.strokeStyle = C.yel; c.lineWidth = 2; rr(c, ce[0] - 1, ce[1] - 1, ce[2] + 2, ce[3] + 2, 9); c.stroke();
        var bx, by, label, col;
        if (p < 0.45) { var u = smooth(p / 0.45); bx = lerp(xi[0], cx, u); by = lerp(xi[1], cyy, u); }
        else { var u2 = smooth((p - 0.45) / 0.55); bx = lerp(cx, yy[0], u2); by = lerp(cyy, yy[1], u2); }
        if (mode === 'tern') {
          if (wq2 === 0) { label = A.tr('skip'); col = RGB.grey; }
          else { label = (wq2 > 0 ? '+' : '−') + Math.abs(x[o[1]]); col = wq2 > 0 ? RGB.blue : RGB.red; }
        } else { label = (wq2 < 0 ? '−' : '') + A.num(Math.abs(wq2).toFixed(1)) + '×' + x[o[1]]; col = RGB.yel; }
        if (mode === 'tern' && wq2 === 0) { bx = cx; by = cyy; }
        // trail line
        c.strokeStyle = rgba(col, 0.35); c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath();
        c.moveTo(xi[0], xi[1]); c.lineTo(cx, cyy); if (p >= 0.45) c.lineTo(yy[0], yy[1]); c.stroke(); c.setLineDash([]);
        c.font = '600 13px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'middle';
        var tw = c.measureText(label).width + 14;
        c.fillStyle = rgba(col, mode === 'tern' && wq2 === 0 ? 0.35 : 0.96); rr(c, bx - tw / 2, by - 11, tw, 22, 11); c.fill();
        c.fillStyle = mode === 'tern' && wq2 === 0 ? '#c6d1da' : '#06080c'; c.fillText(label, bx, by + 0.5);
      }
      // y flash
      for (var r = 0; r < R; r++) if (flash[r] > 0.01) {
        var yp = pos.y[r]; c.strokeStyle = 'rgba(255,213,74,' + flash[r].toFixed(2) + ')'; c.lineWidth = 2; rr(c, yp[0] - yp[2] / 2 - 2, yp[1] - yp[3] / 2 - 2, yp[2] + 4, yp[3] + 4, 9); c.stroke();
        flash[r] = STATIC ? 0 : flash[r] - dt * 3; busy = true;
      }
      void w;
      return busy;
    }, 0, { anim: false, onResize: function () { pos = null; } });

    grid.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.cell') : null; if (!b || b.disabled) return;
      var ii = +b.dataset.i, jj = +b.dataset.j, q = Wt[ii][jj];
      Wt[ii][jj] = q === 1 ? 0 : q === 0 ? -1 : 1; userTouched = true;
      paintW(); restart();
    });
    function setMode(md) {
      mode = md; $('#mmTern').classList.toggle('on', md === 'tern'); $('#mmFloat').classList.toggle('on', md === 'float');
      grid.classList.toggle('isf', md === 'float'); paintW(); restart();
    }
    $('#mmTern').addEventListener('click', function () { userTouched = true; setMode('tern'); });
    $('#mmFloat').addEventListener('click', function () { userTouched = true; setMode('float'); });
    $('#mmPlay').addEventListener('click', function () { userTouched = true; restart(); });
    $('#mmX').addEventListener('click', function () { userTouched = true; for (j = 0; j < K; j++) { var v = Math.floor(xr() * 9) - 4; x[j] = v === 0 ? 3 : v; } paintW(); restart(); });
    paintW(); show(STATIC ? ops.length : 0);
    A.onLang(function () { paintW(); show(run.k); measure(); m.invalidate(); });
    A.mm = { state: function () { return { k: run.k, mode: mode, y: ycs.map(function (e) { return e.textContent; }), W: Wt.map(function (r) { return r.slice(); }) }; } };
  })();
})();
