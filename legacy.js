/* legacy.js: curve quantization lab, skills graph and epicycles (from v1, adapted to the v2 scheduler) */
(function () {
  'use strict';
  var STATIC = A.STATIC, SHOT = A.SHOT, TAU = A.TAU, BLUE = A.C.blue, YEL = A.C.yel, TEAL = A.C.teal, RED = A.C.red, SERIF = A.SERIF, SANS = A.SANS;
  var $ = A.$, $$ = A.$$, clamp = A.clamp, lerp = A.lerp, makeCanvas = A.makeCanvas;
  /* ---------- the function ---------- */
  function f(x) { return 0.6 * Math.sin(1.3 * x) + 0.28 * Math.sin(3.1 * x + 0.7) + 0.1 * Math.sin(7.3 * x); }
  function quant(v, L) {
    var u = clamp((v + 1) / 2, 0, 0.999999);
    return (Math.floor(u * L) + 0.5) / L * 2 - 1;
  }
  /* ---------- 5. simulator ---------- */
  var lab = $('#labCanvas'), slider = $('#bits');
  if (lab && slider) {
    var bitsOut = $('#bitsOut'), rL = $('#rLevels'), rS = $('#rSize'), rE = $('#rErr');
    var chips = $$('#qlab .chips button');
    var N = 360, qCur = new Float32Array(N + 1), qTgt = new Float32Array(N + 1), inited = false;
    var bits = parseInt(slider.value, 10);
    function targets() {
      var L = Math.pow(2, bits);
      for (var i = 0; i <= N; i++) qTgt[i] = quant(f(i / N * TAU), L);
    }
    function rms() {
      var L = Math.pow(2, bits), s = 0, n = 800;
      for (var i = 0; i < n; i++) { var x = (i + 0.5) / n * TAU, e = f(x) - quant(f(x), L); s += e * e; }
      return Math.sqrt(s / n);
    }
    function readouts() {
      bitsOut.textContent = bits;
      rL.textContent = Math.pow(2, bits);
      rS.textContent = A.tr('smaller', A.num((16 / bits).toFixed(1)));
      rE.textContent = A.num(rms().toFixed(2));
      slider.value = bits;
      chips.forEach(function (b) { b.classList.toggle('on', parseInt(b.dataset.b, 10) === bits); });
    }
    A.onLang(function () { readouts(); });
    function setBits(b) {
      b = clamp(Math.round(b), 1, 8);
      if (b === bits && inited) return;
      bits = b; targets(); readouts();
      if (STATIC) qCur.set(qTgt);
      labM.invalidate();
    }
    var labM = makeCanvas(lab, function (m) {
      var c = m.ctx, w = m.w, h = m.h;
      var padL = 34, padR = 14, padT = 14, padB = 28;
      var X = function (x) { return padL + x / TAU * (w - padL - padR); };
      var Y = function (v) { return padT + (1 - (v + 1.15) / 2.3) * (h - padT - padB); };
      var i, moving = false;
      for (i = 0; i <= N; i++) {
        var d = qTgt[i] - qCur[i];
        if (Math.abs(d) > 0.002) { qCur[i] += d * (STATIC ? 1 : 0.16); moving = true; } else qCur[i] = qTgt[i];
      }
      // grid
      c.lineWidth = 1; c.strokeStyle = 'rgba(88,196,221,0.09)'; c.beginPath();
      for (i = 0; i <= 6; i++) { var gx = Math.round(X(i / 6 * TAU)) + 0.5; c.moveTo(gx, padT); c.lineTo(gx, h - padB); }
      for (var gv = -1; gv <= 1; gv += 0.5) { var gy = Math.round(Y(gv)) + 0.5; c.moveTo(padL, gy); c.lineTo(w - padR, gy); }
      c.stroke();
      c.strokeStyle = 'rgba(88,196,221,0.4)'; c.beginPath();
      c.moveTo(padL, Y(0)); c.lineTo(w - padR, Y(0)); c.moveTo(padL + 0.5, padT); c.lineTo(padL + 0.5, h - padB); c.stroke();
      // labels
      c.fillStyle = '#9aa7b4'; c.font = '12px ' + SERIF; c.textBaseline = 'top'; c.textAlign = 'center';
      ['0', 'π/2', 'π', '3π/2', '2π'].forEach(function (s, k) {
        if (k === 0) c.textAlign = 'left'; else if (k === 4) c.textAlign = 'right'; else c.textAlign = 'center';
        c.fillText(s, X(k / 4 * TAU) + (k === 0 ? -4 : 0), h - padB + 7);
      });
      c.textAlign = 'right'; c.textBaseline = 'middle';
      [-1, 0, 1].forEach(function (v) { c.fillText(String(v), padL - 6, Y(v)); });
      // level lines
      if (bits <= 4) {
        var L = Math.pow(2, bits);
        c.setLineDash([4, 5]); c.strokeStyle = 'rgba(190,200,210,0.32)'; c.lineWidth = 1; c.beginPath();
        for (i = 0; i < L; i++) { var ly = Math.round(Y((i + 0.5) / L * 2 - 1)) + 0.5; c.moveTo(padL, ly); c.lineTo(w - padR, ly); }
        c.stroke(); c.setLineDash([]);
      }
      // error area
      c.fillStyle = 'rgba(252,98,85,0.30)'; c.beginPath();
      for (i = 0; i <= N; i++) { var xx = X(i / N * TAU), yy = Y(f(i / N * TAU)); if (i) c.lineTo(xx, yy); else c.moveTo(xx, yy); }
      for (i = N; i >= 0; i--) c.lineTo(X(i / N * TAU), Y(qCur[i]));
      c.closePath(); c.fill();
      // quantized
      c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = YEL; c.beginPath();
      for (i = 0; i <= N; i++) { var qx = X(i / N * TAU), qy = Y(qCur[i]); if (i) c.lineTo(qx, qy); else c.moveTo(qx, qy); }
      c.stroke();
      // original
      c.lineWidth = 2.4; c.strokeStyle = BLUE; c.beginPath();
      for (i = 0; i <= N; i++) { var ax = X(i / N * TAU), ay = Y(f(i / N * TAU)); if (i) c.lineTo(ax, ay); else c.moveTo(ax, ay); }
      c.stroke();
      // legend
      c.font = 'italic 14px ' + SERIF; c.textAlign = 'left'; c.textBaseline = 'middle';
      var lg = w < 420 ? 6 : 12, lx = padL + 10, ly2 = padT + 12;
      c.fillStyle = BLUE; c.fillRect(lx, ly2 - 1.5, 16, 3); c.fillText('W', lx + 22, ly2);
      c.fillStyle = YEL; c.fillRect(lx + 52, ly2 - 1.5, 16, 3); c.fillText('Q(W)', lx + 74, ly2);
      c.fillStyle = RED; c.fillRect(lx + 124, ly2 - 5, 16, 10); c.fillStyle = '#9aa7b4'; c.fillText(A.tr('plotErr'), lx + 146, ly2);
      void lg;
      return moving;
    }, 0, { anim: false });
    targets(); qCur.set(qTgt); readouts(); inited = true; labM.render();
    slider.addEventListener('input', function () { setBits(parseInt(slider.value, 10)); });
    chips.forEach(function (b) { b.addEventListener('click', function () { setBits(parseInt(b.dataset.b, 10)); }); });
    // drag on the plot to pick bits (pointer events: mouse, touch, pen)
    var dragging = false;
    function fromPointer(e) {
      var r = lab.getBoundingClientRect();
      setBits(1 + (clamp((e.clientX - r.left) / r.width, 0, 0.999)) * 8);
    }
    lab.addEventListener('pointerdown', function (e) { dragging = true; try { lab.setPointerCapture(e.pointerId); } catch (x) {} fromPointer(e); });
    lab.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { lab.addEventListener(n, function () { dragging = false; }); });
  }
  /* ---------- 6. skills graph ---------- */
  var gcv = $('#graph');
  if (gcv) {
    var G = [
      ['LLMs', 'ai'], ['RAG', 'ai'], ['Agents', 'ai'], ['MCP', 'ai'], ['Quantization', 'ai'], ['CPU inference', 'ai'], ['llama.cpp', 'ai'], ['PyTorch', 'ai'],
      ['PostgreSQL', 'data'], ['Neo4j', 'data'], ['FAISS', 'data'],
      ['Python', 'tool'], ['Node.js', 'tool'], ['FastAPI', 'tool'], ['Docker', 'tool'], ['Git', 'tool']
    ];
    var GC = { ai: BLUE, data: TEAL, tool: YEL };
    var GN = { ai: 'AI / LLM', data: 'Data', tool: 'Backend and tools' };
    var idx = {}; G.forEach(function (g, i) { idx[g[0]] = i; });
    var E = [
      ['RAG', 'LLMs'], ['RAG', 'FAISS'], ['RAG', 'Neo4j'], ['RAG', 'PostgreSQL'],
      ['Quantization', 'CPU inference'], ['Quantization', 'llama.cpp'], ['Quantization', 'PyTorch'],
      ['Agents', 'MCP'], ['Agents', 'LLMs'], ['Agents', 'Python'],
      ['FastAPI', 'Python'], ['FastAPI', 'Docker'], ['llama.cpp', 'CPU inference'], ['PyTorch', 'Python'],
      ['LLMs', 'PyTorch'], ['MCP', 'Node.js'], ['Docker', 'Git'], ['Node.js', 'Git'], ['FastAPI', 'PostgreSQL'], ['LLMs', 'Quantization']
    ].map(function (e) { return [idx[e[0]], idx[e[1]]]; });
    var nb = G.map(function () { return {}; });
    E.forEach(function (e) { nb[e[0]][e[1]] = 1; nb[e[1]][e[0]] = 1; });
    var P = G.map(function () { return { x: 0, y: 0, lw: 40 }; });
    var hot = -1;

    function layout(m) {
      var w = m.w, h = m.h, c = m.ctx, n = G.length, i, j, it;
      c.font = (w < 520 ? 12 : 14) + 'px ' + SANS;
      for (i = 0; i < n; i++) P[i].lw = c.measureText(G[i][0]).width;
      var top = 18, bot = 42, L = 12;
      // deterministic start: ellipse, clustered by group order
      for (i = 0; i < n; i++) {
        var a = i / n * TAU + 0.4;
        P[i].x = w / 2 + Math.cos(a) * w * 0.32; P[i].y = (top + h - bot) / 2 + Math.sin(a) * (h - top - bot) * 0.34;
        P[i].vx = P[i].vy = 0;
      }
      var rest = Math.min(w * 0.3, (h - top - bot) * 0.42) + 20;
      function clampAll() {
        for (var k = 0; k < n; k++) {
          var hw = P[k].lw / 2 + 10;
          P[k].x = clamp(P[k].x, L + hw, w - L - hw);
          P[k].y = clamp(P[k].y, top + 8, h - bot - 22);
        }
      }
      for (it = 0; it < 500; it++) {
        var cool = 1 - it / 500, fx = [], fy = [];
        for (i = 0; i < n; i++) { fx[i] = (w / 2 - P[i].x) * 0.004; fy[i] = ((top + h - bot) / 2 - P[i].y) * 0.006; }
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
          var dx = P[i].x - P[j].x, dy = (P[i].y - P[j].y) * 1.6, d2 = dx * dx + dy * dy + 40, d = Math.sqrt(d2);
          var fr = 16000 / d2;
          fx[i] += dx / d * fr; fx[j] -= dx / d * fr; fy[i] += dy / d * fr; fy[j] -= dy / d * fr;
        }
        E.forEach(function (e) {
          var a = e[0], b = e[1], dx = P[b].x - P[a].x, dy = P[b].y - P[a].y, d = Math.sqrt(dx * dx + dy * dy) + 0.01;
          var k = (d - rest) * 0.02;
          fx[a] += dx / d * k; fy[a] += dy / d * k; fx[b] -= dx / d * k; fy[b] -= dy / d * k;
        });
        for (i = 0; i < n; i++) {
          P[i].x += clamp(fx[i], -8, 8) * 3 * cool; P[i].y += clamp(fy[i], -8, 8) * 3 * cool;
        }
        clampAll();
      }
      // resolve label overlaps
      for (it = 0; it < 80; it++) {
        var moved = false;
        for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
          var ox = (P[i].lw + P[j].lw) / 2 + 22 - Math.abs(P[i].x - P[j].x);
          var oy = 38 - Math.abs(P[i].y - P[j].y);
          if (ox > 0 && oy > 0) {
            moved = true;
            if (oy < ox) { var sy = P[i].y < P[j].y ? -1 : 1; P[i].y += sy * oy / 2; P[j].y -= sy * oy / 2; }
            else { var sx = P[i].x < P[j].x ? -1 : 1; P[i].x += sx * ox / 2; P[j].x -= sx * ox / 2; }
          }
        }
        clampAll();
        if (!moved) break;
      }
    }

    function arrow(c, x1, y1, x2, y2, r1, r2, col, alpha, wd) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
      var sx = x1 + ux * r1, sy = y1 + uy * r1, ex = x2 - ux * r2, ey = y2 - uy * r2;
      c.globalAlpha = alpha; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = wd;
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - ux * 8 + uy * 4, ey - uy * 8 - ux * 4); c.lineTo(ex - ux * 8 - uy * 4, ey - uy * 8 + ux * 4); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }

    var gm = makeCanvas(gcv, function (m, t) {
      var c = m.ctx, w = m.w, h = m.h, i;
      var fl = STATIC ? 0 : 1, small = w < 520;
      var pos = P.map(function (p, k) {
        return { x: p.x + Math.sin(t * 0.7 + k * 1.7) * 4 * fl, y: p.y + Math.cos(t * 0.6 + k * 2.3) * 4 * fl };
      });
      // faint grid
      c.strokeStyle = 'rgba(88,196,221,0.06)'; c.lineWidth = 1; c.beginPath();
      for (var gx = 0; gx < w; gx += 40) { c.moveTo(gx + 0.5, 0); c.lineTo(gx + 0.5, h); }
      for (var gy = 0; gy < h; gy += 40) { c.moveTo(0, gy + 0.5); c.lineTo(w, gy + 0.5); }
      c.stroke();
      var any = hot >= 0;
      E.forEach(function (e) {
        var a = e[0], b = e[1], on = !any || a === hot || b === hot;
        arrow(c, pos[a].x, pos[a].y, pos[b].x, pos[b].y, 8, 9, on && any ? '#ffffff' : 'rgba(150,200,220,1)', on ? (any ? 0.8 : 0.4) : 0.07, on && any ? 1.6 : 1.1);
      });
      c.textAlign = 'center'; c.textBaseline = 'top';
      c.font = (small ? 12 : 14) + 'px ' + SANS;
      for (i = 0; i < G.length; i++) {
        var on = !any || i === hot || nb[hot][i], col = GC[G[i][1]];
        c.globalAlpha = on ? 1 : 0.2;
        if (i === hot) { c.fillStyle = col; c.globalAlpha = 0.2; c.beginPath(); c.arc(pos[i].x, pos[i].y, 17, 0, TAU); c.fill(); c.globalAlpha = 1; }
        c.fillStyle = col; c.beginPath(); c.arc(pos[i].x, pos[i].y, i === hot ? 8 : 6, 0, TAU); c.fill();
        c.fillStyle = on ? '#eef3f7' : '#9aa7b4'; c.fillText(G[i][0], pos[i].x, pos[i].y + 12);
        c.globalAlpha = 1;
      }
      // legend
      c.font = (small ? 11 : 13) + 'px ' + SANS; c.textAlign = 'left'; c.textBaseline = 'middle';
      var lx = 14, ly = h - 18;
      ['ai', 'data', 'tool'].forEach(function (g) {
        c.fillStyle = GC[g]; c.beginPath(); c.arc(lx + 5, ly, 5, 0, TAU); c.fill();
        c.fillStyle = '#c6d1da'; c.fillText(GN[g], lx + 16, ly);
        lx += 16 + c.measureText(GN[g]).width + (small ? 14 : 26);
      });
    }, 0, { onResize: layout });

    function pick(e) {
      var r = gcv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = -1, bd = 1e9;
      for (var i = 0; i < P.length; i++) {
        var dx = x - P[i].x, dy = y - (P[i].y + 6), d = Math.sqrt(dx * dx + dy * dy);
        var lim = Math.max(34, P[i].lw / 2 + 8);
        if (Math.abs(dx) < lim && Math.abs(dy) < 30 && d < bd) { bd = d; best = i; }
      }
      return best;
    }
    function setHot(k) { if (k !== hot) { hot = k; gm.invalidate(); } }
    gcv.addEventListener('pointermove', function (e) { setHot(pick(e)); });
    gcv.addEventListener('pointerdown', function (e) { var k = pick(e); setHot(e.pointerType === 'touch' && k === hot ? -1 : k); });
    gcv.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') setHot(-1); });
    if (SHOT) { hot = -1; }
  }
  /* ---------- 7. epicycles ---------- */
  var epi = $('#epi');
  if (epi) {
    var NP = 96, pts = [], k;
    for (k = 0; k < NP; k++) {
      var tt = k / NP * TAU;
      pts.push([Math.sin(tt) + 2 * Math.sin(2 * tt), Math.cos(tt) - 2 * Math.cos(2 * tt)]);
    }
    var co = [];
    for (var fr = -NP / 2; fr < NP / 2; fr++) {
      var re = 0, im = 0;
      for (k = 0; k < NP; k++) {
        var ang = -TAU * fr * k / NP, cs = Math.cos(ang), sn = Math.sin(ang);
        re += pts[k][0] * cs - pts[k][1] * sn; im += pts[k][0] * sn + pts[k][1] * cs;
      }
      co.push({ f: fr, r: re / NP, i: im / NP, a: Math.hypot(re, im) / NP });
    }
    co.sort(function (a, b) { return b.a - a.a; });
    co = co.slice(0, 12);
    var maxR = 0;
    for (k = 0; k < 240; k++) {
      var s0 = k / 240, zx = 0, zy = 0;
      co.forEach(function (q) { var a = TAU * q.f * s0; zx += q.r * Math.cos(a) - q.i * Math.sin(a); zy += q.r * Math.sin(a) + q.i * Math.cos(a); });
      maxR = Math.max(maxR, Math.hypot(zx, zy));
    }
    var tip = function (s, upto) {
      var x = 0, y = 0, n = upto === undefined ? co.length : upto;
      for (var i = 0; i < n; i++) {
        var q = co[i], a = TAU * q.f * s;
        x += q.r * Math.cos(a) - q.i * Math.sin(a); y += q.r * Math.sin(a) + q.i * Math.cos(a);
      }
      return [x, y];
    };
    makeCanvas(epi, function (m, t) {
      var c = m.ctx, w = m.w, h = m.h, sc = Math.min(w, h) * 0.46 / maxR, cx = w / 2, cy = h / 2;
      var s = ((t / 12) % 1 + 1) % 1, i;
      var X = function (p) { return cx + p[0] * sc; }, Y = function (p) { return cy + p[1] * sc; };
      // faint grid
      c.strokeStyle = 'rgba(88,196,221,0.08)'; c.lineWidth = 1; c.beginPath();
      var g = Math.max(24, sc * 1);
      for (var gx = cx % g; gx < w; gx += g) { c.moveTo(Math.round(gx) + 0.5, 0); c.lineTo(Math.round(gx) + 0.5, h); }
      for (var gy = cy % g; gy < h; gy += g) { c.moveTo(0, Math.round(gy) + 0.5); c.lineTo(w, Math.round(gy) + 0.5); }
      c.stroke();
      // circles and arms
      var cur = [0, 0];
      for (i = 0; i < co.length; i++) {
        var nx = tip(s, i + 1), rad = co[i].a * sc;
        if (rad > 1.5) {
          c.strokeStyle = 'rgba(88,196,221,' + (0.16 + 0.18 * (1 - i / co.length)).toFixed(2) + ')'; c.lineWidth = 1;
          c.beginPath(); c.arc(X(cur), Y(cur), rad, 0, TAU); c.stroke();
        }
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(X(cur), Y(cur)); c.lineTo(X(nx), Y(nx)); c.stroke();
        cur = nx;
      }
      // trail: blue (old) -> yellow (new)
      var NT = 150, ds = 0.0062, prev = tip(s - NT * ds);
      c.lineCap = 'round'; c.lineWidth = 2.6;
      for (i = NT - 1; i >= 0; i--) {
        var p = tip(s - i * ds), k2 = 1 - i / NT;
        c.strokeStyle = 'rgb(' + Math.round(lerp(88, 255, k2)) + ',' + Math.round(lerp(196, 213, k2)) + ',' + Math.round(lerp(221, 74, k2)) + ')';
        c.globalAlpha = 0.25 + 0.75 * k2;
        c.beginPath(); c.moveTo(X(prev), Y(prev)); c.lineTo(X(p), Y(p)); c.stroke();
        prev = p;
      }
      c.globalAlpha = 1;
      c.fillStyle = YEL; c.shadowColor = YEL; c.shadowBlur = 12;
      c.beginPath(); c.arc(X(cur), Y(cur), 4.5, 0, TAU); c.fill(); c.shadowBlur = 0;
    }, 3.1);
  }
})();
