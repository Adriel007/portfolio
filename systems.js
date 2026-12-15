/* systems.js: Cognito KV cache demo, Matrioska agents flow, token race */
(function () {
  'use strict';
  var A = window.A, $ = A.$, $$ = A.$$, clamp = A.clamp, lerp = A.lerp, smooth = A.smooth, TAU = A.TAU, C = A.C, SERIF = A.SERIF, SANS = A.SANS;
  var STATIC = A.STATIC, SHOT = A.SHOT, makeCanvas = A.makeCanvas;
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  /* ================= Cognito: KV cache eviction ================= */
  (function kv() {
    var strip = $('#kvStrip'), qBox = $('#kvQ'), slider = $('#kvBudget'); if (!strip) return;
    var TXT = {
      en: { words: 'Maria opened the lab at nine. The server room was cold. She loaded the 2-bit model on the old laptop, checked the RAM and wrote down the speed. Then she answered the email about the invoice, lunch was soup, and the train home left at six.',
        Q: [{ q: 'When did Maria open the lab?', key: [2, 4, 5, 6], mid: [1, 3] },
            { q: 'What did she load on the laptop?', key: [13, 15, 16, 20], mid: [12, 14, 17, 18, 19] },
            { q: 'When did the train leave?', key: [42, 44, 45, 46], mid: [41, 43] }] },
      pt: { words: 'Maria abriu o laboratório às nove. O rack estava bem frio. Ela carregou o modelo de 2 bits no notebook velho, conferiu a RAM e anotou a velocidade. Depois respondeu o e-mail da fatura, o almoço foi sopa, e o trem para casa saiu às seis.',
        Q: [{ q: 'Quando Maria abriu o laboratório?', key: [2, 4, 5, 6], mid: [1, 3] },
            { q: 'O que ela carregou no notebook?', key: [13, 15, 18, 20], mid: [12, 14, 16, 17, 19, 21] },
            { q: 'Quando saiu o trem?', key: [41, 44, 45, 46], mid: [40, 43] }] }
    };
    var N = 46, words, Q;
    var cur = 0, budget = parseInt(slider.value, 10), score = new Float32Array(N), kept = [], tks = [], i;
    slider.max = N; $('#kvTot').textContent = N;
    if (budget > N) budget = N;
    function build() {
      var T = TXT[A.lang] || TXT.pt; words = T.words.split(' '); Q = T.Q;
      strip.textContent = ''; qBox.textContent = ''; tks = [];
      words.forEach(function (w, k) {
        var sp = document.createElement('span'); sp.className = 'tk'; sp.setAttribute('role', 'listitem');
        sp.innerHTML = '<b></b><i></i>'; sp.firstChild.textContent = w; strip.appendChild(sp); tks.push(sp);
      });
      Q.forEach(function (o, n) {
        var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = o.q; bt.addEventListener('click', function () { cur = n; recompute(); }); qBox.appendChild(bt);
      });
    }
    function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function recompute() {
      var q = Q[cur];
      for (i = 0; i < N; i++) {
        var id = i + 1, s = 0.06 + hash(id) * 0.16 + 0.02 * i / N;
        if (q.mid.indexOf(id) >= 0) s = 0.5 + hash(id) * 0.1;
        if (q.key.indexOf(id) >= 0) s = 0.93 + hash(id) * 0.07;
        score[i] = s;
      }
      var order = []; for (i = 0; i < N; i++) order.push(i);
      order.sort(function (a, b) { return score[b] - score[a]; });
      kept = new Array(N); for (i = 0; i < N; i++) kept[i] = false;
      for (i = 0; i < Math.min(budget, N); i++) kept[order[i]] = true;
      paint();
    }
    function paint() {
      var q = Q[cur], need = 0, ev = 0;
      for (i = 0; i < N; i++) {
        var t = tks[i], key = q.key.indexOf(i + 1) >= 0;
        t.style.setProperty('--s', score[i].toFixed(2));
        t.className = 'tk' + (kept[i] ? '' : ' out') + (kept[i] && score[i] > 0.9 ? ' hot' : kept[i] && score[i] > 0.45 ? ' warm' : '') + (key ? ' key' : '');
        if (kept[i] && key) need++;
        if (!kept[i]) ev++;
      }
      $('#kvOut').textContent = budget; slider.value = budget;
      $('#kvMem').textContent = Math.round(budget / N * 100) + '%';
      var ne = $('#kvNeed'); ne.textContent = need + ' / ' + q.key.length; ne.className = need < q.key.length ? 'bad' : '';
      $('#kvEv').textContent = ev;
      $('#kvBar').style.transform = 'scaleX(' + (budget / N).toFixed(3) + ')';
      $$('button', qBox).forEach(function (b, n) { b.classList.toggle('on', n === cur); });
    }
    slider.addEventListener('input', function () { budget = parseInt(slider.value, 10); recompute(); });
    build(); recompute();
    A.onLang(function () { build(); recompute(); });
    A.kv = { get: function () { return { budget: budget, kept: kept.filter(Boolean).length }; } };
  })();

  /* ================= Matrioska: nested agents with message flow ================= */
  (function matrioska() {
    var cv = $('#matCanvas'), role = $('#matRole'); if (!cv) return;
    var RK = { orch: 'rOrch', arch: 'rArch', gen: 'rGen', ver: 'rVer', sbx: 'rSbx' };
    role.textContent = A.tr('matInfo');
    var P = 7.4, sel = '', nodes = {}, lay = {};
    function layout(w, h) {
      var r = Math.min(34, w * 0.09), ay = h * 0.4;
      lay = { r: r, w: w, h: h,
        arch: { x: w * 0.2, y: ay, col: [88, 196, 221], name: A.tr('arch') },
        gen: { x: w * 0.5, y: ay, col: [255, 213, 74], name: A.tr('gen') },
        ver: { x: w * 0.8, y: ay, col: [131, 193, 103], name: A.tr('ver') },
        sbx: { x: w * 0.5, y: h * 0.78, bw: Math.min(w * 0.56, 240), bh: Math.max(34, h * 0.13), col: [252, 98, 85], name: A.tr('sbx') } };
    }
    function bez(a, b, cpt, u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * cpt[0] + u * u * b[0], v * v * a[1] + 2 * v * u * cpt[1] + u * u * b[1]]; }
    function edges() {
      var r = lay.r, A1 = lay.arch, G = lay.gen, V = lay.ver, S = lay.sbx;
      return {
        inA: { a: [18, A1.y], c: [18 + 20, A1.y], b: [A1.x - r * 0.9, A1.y], col: [238, 243, 247], lab: A.tr('eTask') },
        aG: { a: [A1.x + r * 0.9, A1.y], c: [(A1.x + G.x) / 2, A1.y], b: [G.x - r * 0.9, G.y], col: [88, 196, 221], lab: A.tr('ePlan') },
        gS: { a: [G.x - 4, G.y + r * 1.35], c: [G.x - 14, (G.y + S.y) / 2], b: [S.x - S.bw * 0.2, S.y - S.bh / 2], col: [255, 213, 74], lab: A.tr('eCode') },
        sV: { a: [S.x + S.bw * 0.2, S.y - S.bh / 2], c: [V.x - 6, (V.y + S.y) / 2 + 10], b: [V.x, V.y + r * 1.35], col: [252, 98, 85], lab: A.tr('eRes') },
        out: { a: [V.x + r * 0.9, V.y], c: [lay.w - 30, V.y], b: [lay.w - 14, V.y], col: [131, 193, 103], lab: A.tr('eDone') }
      };
    }
    // timeline: [edge, start, end, node that lights up on arrival]
    var TL = [['inA', 0.2, 1.2, 'arch'], ['aG', 1.7, 2.9, 'gen'], ['gS', 3.3, 4.5, 'sbx'], ['sV', 4.9, 5.9, 'ver'], ['out', 6.3, 7.1, '']];

    function agent(c, n, glow, nm) {
      var r = lay.r, x = n.x, y = n.y, col = n.col;
      var rgba = function (a) { return 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')'; };
      var body = c.createRadialGradient(x - r * 0.3, y - r * 0.2, 2, x, y + r * 0.1, r * 1.1);
      body.addColorStop(0, rgba(0.38 + glow * 0.3)); body.addColorStop(1, rgba(0.1 + glow * 0.15));
      c.fillStyle = body; c.strokeStyle = rgba(0.65 + glow * 0.35); c.lineWidth = 1.6 + glow;
      if (glow > 0.05) { c.shadowColor = rgba(0.9); c.shadowBlur = 18 * glow; }
      c.beginPath(); c.ellipse(x, y + r * 0.15, r * 0.82, r * 1.0, 0, 0, TAU); c.fill(); c.stroke();
      c.shadowBlur = 0;
      c.beginPath(); c.arc(x, y - r * 0.95, r * 0.42, 0, TAU); c.fillStyle = rgba(0.3 + glow * 0.2); c.fill(); c.stroke();
      // band + inner doll hint
      c.strokeStyle = rgba(0.5); c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y + r * 0.2, r * 0.8, r * 0.18, 0, 0, Math.PI); c.stroke();
      c.beginPath(); c.arc(x, y + r * 0.45, r * 0.22, 0, TAU); c.stroke();
      c.fillStyle = sel === nm ? C.yel : '#e8eef3'; c.font = '13px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'top';
      c.fillText(n.name, x, y + r * 1.25);
    }

    var m = makeCanvas(cv, function (m, t) {
      var c = m.ctx, w = m.w, h = m.h;
      layout(w, h);
      var tt = ((t % P) + P) % P, E = edges();
      var glow = { arch: 0, gen: 0, ver: 0, sbx: 0 };
      TL.forEach(function (s) {
        var tgt = s[3]; if (!tgt) return;
        var d = tt - s[2]; if (d > 0 && d < 0.9) glow[tgt] = Math.max(glow[tgt], 1 - d / 0.9);
      });
      if (tt > TL[0][1] && tt < TL[0][2]) glow.arch = 0.2;
      // outer doll
      var og = c.createLinearGradient(0, 0, w, h);
      og.addColorStop(0, 'rgba(88,196,221,0.09)'); og.addColorStop(1, 'rgba(88,196,221,0.02)');
      c.fillStyle = og; c.strokeStyle = sel === 'orch' ? C.yel : 'rgba(88,196,221,0.55)'; c.lineWidth = 1.6;
      rr(c, 6, 6, w - 12, h - 12, 30); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(88,196,221,0.22)'; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(6, h * 0.14 + 8); c.lineTo(w - 6, h * 0.14 + 8); c.stroke(); c.setLineDash([]);
      c.fillStyle = sel === 'orch' ? C.yel : C.blue; c.font = 'italic 15px ' + SERIF; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(A.tr('orch'), 24, h * 0.07 + 8);
      // sandbox
      var S = lay.sbx, sg = glow.sbx;
      c.fillStyle = 'rgba(252,98,85,' + (0.07 + sg * 0.2).toFixed(2) + ')'; c.strokeStyle = sel === 'sbx' ? C.yel : 'rgba(252,98,85,' + (0.55 + sg * 0.4).toFixed(2) + ')'; c.lineWidth = 1.5; c.setLineDash([6, 4]);
      if (sg > 0.05) { c.shadowColor = 'rgba(252,98,85,0.8)'; c.shadowBlur = 16 * sg; }
      rr(c, S.x - S.bw / 2, S.y - S.bh / 2, S.bw, S.bh, 10); c.fill(); c.stroke(); c.setLineDash([]); c.shadowBlur = 0;
      c.fillStyle = '#e8eef3'; c.font = '13px ' + SANS; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(A.tr('sbx'), S.x, S.y);
      // faint edge guides
      var key;
      c.lineWidth = 1.2;
      ['aG', 'gS', 'sV'].forEach(function (k) {
        var e = E[k]; c.strokeStyle = 'rgba(190,205,220,0.22)'; c.beginPath(); c.moveTo(e.a[0], e.a[1]); c.quadraticCurveTo(e.c[0], e.c[1], e.b[0], e.b[1]); c.stroke();
      });
      c.strokeStyle = 'rgba(190,205,220,0.22)'; c.beginPath(); c.moveTo(E.inA.a[0], E.inA.a[1]); c.lineTo(E.inA.b[0], E.inA.b[1]); c.moveTo(E.out.a[0], E.out.a[1]); c.lineTo(E.out.b[0], E.out.b[1]); c.stroke();
      // agents
      agent(c, lay.arch, glow.arch, 'arch'); agent(c, lay.gen, glow.gen, 'gen'); agent(c, lay.ver, glow.ver, 'ver');
      // packets
      TL.forEach(function (s) {
        if (tt < s[1] || tt > s[2]) return;
        var u = smooth((tt - s[1]) / (s[2] - s[1])), e = E[s[0]], pt = bez(e.a, e.b, e.c, u);
        // comet trail
        for (var q = 5; q >= 1; q--) {
          var pq = bez(e.a, e.b, e.c, Math.max(0, u - q * 0.025));
          c.fillStyle = 'rgba(' + e.col[0] + ',' + e.col[1] + ',' + e.col[2] + ',' + (0.4 - q * 0.06).toFixed(2) + ')'; c.beginPath(); c.arc(pq[0], pq[1], 4 - q * 0.5, 0, TAU); c.fill();
        }
        c.font = '600 12px ' + SANS; var lw = c.measureText(e.lab).width + 12;
        c.fillStyle = 'rgba(' + e.col[0] + ',' + e.col[1] + ',' + e.col[2] + ',0.96)';
        var ly = pt[1] - 17;
        rr(c, pt[0] - lw / 2, ly - 9, lw, 18, 9); c.fill();
        c.fillStyle = '#06080c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e.lab, pt[0], ly + 0.5);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(pt[0], pt[1], 4.2, 0, TAU); c.fill();
      });
      void key;
    }, 5.2, {});

    function hit(e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = '';
      ['arch', 'gen', 'ver'].forEach(function (k) { var n = lay[k]; if (n && Math.abs(x - n.x) < lay.r * 1.2 && y > n.y - lay.r * 1.5 && y < n.y + lay.r * 1.7) best = k; });
      var S = lay.sbx; if (S && Math.abs(x - S.x) < S.bw / 2 && Math.abs(y - S.y) < S.bh / 2) best = 'sbx';
      return best || 'orch';
    }
    function pick(k) { sel = k; role.textContent = A.tr(RK[k]); m.invalidate(); }
    A.onLang(function () { role.textContent = sel ? A.tr(RK[sel]) : A.tr('matInfo'); });
    cv.addEventListener('pointerdown', function (e) { pick(hit(e)); });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var k = hit(e); if (k !== sel) pick(k); } });
    A.matrioska = { get: function () { return { sel: sel }; } };
  })();

  /* ================= Race: the same text at two paces ================= */
  (function race() {
    var cv = $('#raceCanvas'), btn = $('#raceBtn'); if (!cv) return;
    var toks = A.tr('raceText').split(' '), NT = toks.length;
    A.onLang(function () { toks = A.tr('raceText').split(' '); NT = toks.length; });
    var FAST = 12, SLOW = 3, LOOP = 14, t0 = 0, started = false, shotAt = 3.0;
    function cols(c, w, label) { void c; void w; void label; }
    var m = makeCanvas(cv, function (m, t) {
      var c = m.ctx, w = m.w, h = m.h;
      if (!started) { t0 = t; started = true; }
      var el = STATIC ? shotAt : ((t - t0) % LOOP + LOOP) % LOOP;
      var half = w / 2, pad = 12, fs = w < 420 ? 13 : 15, lh = Math.round(fs * 1.5);
      c.textBaseline = 'top';
      [{ x: 0, rate: FAST, name: A.tr('raceA'), rt: '12 tok/s', col: C.blue, fcol: [88, 196, 221] },
       { x: half, rate: SLOW, name: A.tr('raceB'), rt: '3 tok/s', col: C.mute, fcol: [154, 167, 180] }].forEach(function (cl, ci) {
        var n = Math.min(NT, Math.floor(el * cl.rate)), x0 = cl.x + pad, ww = half - pad * 2;
        // header
        c.textAlign = 'left'; c.font = 'italic ' + (fs + 2) + 'px ' + SERIF; c.fillStyle = cl.col; c.fillText(cl.rt, x0, 12);
        c.font = (fs - 2) + 'px ' + SANS; c.fillStyle = C.mute; c.fillText(cl.name, x0, 12 + lh);
        // bar
        c.fillStyle = 'rgba(88,196,221,0.12)'; rr(c, x0, 12 + lh * 2 + 2, ww, 6, 3); c.fill();
        c.fillStyle = cl.col; rr(c, x0, 12 + lh * 2 + 2, Math.max(6, ww * n / NT), 6, 3); c.fill();
        // text
        c.font = fs + 'px ' + SANS;
        var line = '', y = 12 + lh * 2 + 18, i;
        c.fillStyle = '#dbe5ec';
        for (i = 0; i < n; i++) {
          var wd = toks[i], punct = /^[,.]$/.test(wd), test = line ? (punct ? line + wd : line + ' ' + wd) : wd;
          if (c.measureText(test).width > ww && line) { c.fillText(line, x0, y); y += lh; line = wd; } else line = test;
        }
        c.fillText(line, x0, y);
        if (n < NT) { var cw = c.measureText(line).width; c.fillStyle = (Math.floor(el * 4) % 2 === 0) ? cl.col : 'rgba(0,0,0,0)'; c.fillRect(x0 + cw + 3, y + 1, 7, fs); }
        // counter
        c.font = '600 ' + (fs + 3) + 'px ' + SERIF; c.textAlign = 'right'; c.fillStyle = '#fff';
        c.fillText(n + ' ' + A.tr('tokens'), cl.x + half - pad, h - 28);
        void ci;
      });
      c.strokeStyle = 'rgba(88,196,221,0.2)'; c.beginPath(); c.moveTo(half + 0.5, 10); c.lineTo(half + 0.5, h - 10); c.stroke();
      c.textAlign = 'left'; c.font = '12px ' + SANS; c.fillStyle = C.mute; c.fillText(el.toFixed(1) + ' s', 12, h - 28);
    }, 3, {});
    btn.addEventListener('click', function () { started = false; m.invalidate(); A.wake(); });
  })();
})();
