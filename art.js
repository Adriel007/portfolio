/* art.js: one small figure per project, in the style of the explainer videos (dark ground, thin strokes, serif labels,
   one idea each, slow eased motion, soft radial glows). 192x96 grid (multiples of 8). Plus the Fardo face. */
(function () {
  'use strict';
  var A = window.A;
  var B = '#58c4dd', Y = '#ffd54a', R = '#fc6255', G = '#83c167', M = '#9aa7b4';

  /* shared soft glows (continuous radial gradients, no bands) */
  var defs = document.createElement('div');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<svg width="0" height="0"><defs>' + [['gB', B], ['gY', Y], ['gG', G], ['gR', R]].map(function (g) {
    return '<radialGradient id="' + g[0] + '"><stop offset="0" stop-color="' + g[1] + '" stop-opacity=".5"/><stop offset="1" stop-color="' + g[1] + '" stop-opacity="0"/></radialGradient>';
  }).join('') + '</defs></svg>';
  document.body.appendChild(defs);

  function svg(inner, cls) { return '<svg class="mi ' + (cls || '') + '" viewBox="0 0 192 96" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  function T(x, y, s, col, size, anchor, extra) { return '<text x="' + x + '" y="' + y + '" fill="' + col + '" font-size="' + (size || 10) + '" text-anchor="' + (anchor || 'start') + '" font-family="Georgia,\'Latin Modern Roman\',serif" font-style="italic" ' + (extra || '') + '>' + s + '</text>'; }
  function arrow(x1, y1, x2, y2, col, extra) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 4;
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + (x2 - h * Math.cos(a - 0.5)) + ' ' + (y2 - h * Math.sin(a - 0.5)) + 'L' + x2 + ' ' + y2 + 'L' + (x2 - h * Math.cos(a + 0.5)) + ' ' + (y2 - h * Math.sin(a + 0.5)) + '" fill="none" stroke="' + col + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>';
  }

  /* ---- the real Fardo face (geometry and bloom follow the video art: black ground, thick white-ringed eyes with a thin coloured line,
     thick round smile, white diamond when the mouth is open; bloom = five blurs summed, 1-exp(-4x), tinted with the face colour) ---- */
  var fid = 0;
  var CORE = '<g class="eye"><g class="eo"><circle cx="48.00" cy="13.32" r="8.48" fill="#fff"/><circle class="ring" cx="48.00" cy="13.32" r="6.61"/></g><rect class="es" x="39.94" y="12.42" width="16.11" height="1.79" rx="0.90" fill="#fff"/></g><g class="eye2"><g class="eo"><circle cx="112.00" cy="13.32" r="8.48" fill="#fff"/><circle class="ring" cx="112.00" cy="13.32" r="6.61"/></g><rect class="es" x="103.94" y="12.42" width="16.11" height="1.79" rx="0.90" fill="#fff"/></g><path class="smile" d="M58.40 66.76A33.16 33.16 0 0 0 101.60 66.76" fill="none" stroke="#fff" stroke-width="3.84" stroke-linecap="round"/><g class="dia"><polygon points="80.00,44.52 97.28,61.80 80.00,79.08 62.72,61.80" fill="#fff"/><polygon class="dfill" points="80.00,49.50 92.30,61.80 80.00,74.10 67.70,61.80"/></g><circle cx="6.72" cy="6.72" r="2.72" fill="#141414" stroke="#00ff41" stroke-width=".35"/><text x="6.72" y="7.92" font-size="3.4" fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-weight="700">?</text><polygon points="156.32,6.72 155.28,7.55 155.43,8.87 154.11,8.72 153.28,9.76 152.45,8.72 151.13,8.87 151.28,7.55 150.24,6.72 151.28,5.89 151.13,4.57 152.45,4.72 153.28,3.68 154.11,4.72 155.43,4.57 155.28,5.89" fill="#d2d2d2"/><circle cx="153.28" cy="6.72" r="1" fill="#000"/>';
  var FILT = function (id) { return '<filter id="B%s" filterUnits="userSpaceOnUse" x="0" y="0" width="160" height="90" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="0.64" result="b0"/><feGaussianBlur in="SourceAlpha" stdDeviation="1.76" result="b1"/><feGaussianBlur in="SourceAlpha" stdDeviation="4.48" result="b2"/><feGaussianBlur in="SourceAlpha" stdDeviation="9.60" result="b3"/><feGaussianBlur in="SourceAlpha" stdDeviation="17.60" result="b4"/><feComposite in="b0" in2="b1" operator="arithmetic" k2="0.55" k3="0.60" result="s1"/><feComposite in="s1" in2="b2" operator="arithmetic" k2="1" k3="0.40" result="s2"/><feComposite in="s2" in2="b3" operator="arithmetic" k2="1" k3="0.30" result="s3"/><feComposite in="s3" in2="b4" operator="arithmetic" k2="1" k3="0.14" result="s4"/><feComponentTransfer in="s4" result="g"><feFuncA type="table" tableValues="0 .35 .58 .72 .82 .88 .92 .95"/></feComponentTransfer><feFlood class="fl" result="c"/><feComposite in="c" in2="g" operator="in" result="glow"/><feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'.replace('B%s', id); };
  A.face = function (cls, lite) {
    var id = 'fb' + (++fid);
    return '<svg class="face ' + (lite ? 'lite ' : '') + (cls || 'c0') + '" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Fardo">' +
      (lite ? '' : '<defs>' + FILT(id) + '</defs>') + '<rect width="160" height="90" fill="#000"/>' +
      '<g' + (lite ? '' : ' filter="url(#' + id + ')"') + '>' + CORE + '</g>' +
      '<rect class="mouthhit" x="46" y="52" width="68" height="34" fill="transparent"/></svg>';
  };

  var ART = {};
  ART.fardo = function () { return '<div class="facewrap" role="button" tabindex="0" aria-label="Fardo">' + A.face('c0') + '</div><button type="button" class="talk" aria-label="Fardo: falar" title="Fardo">' + A.ic('talk') + '</button>'; };

  /* SASORI: 54 GB shrinks to 7 GB */
  ART.sasori = function () {
    return svg('<circle cx="96" cy="48" r="40" fill="url(#gB)" opacity=".5"/>' +
      '<rect x="16" y="40" width="160" height="20" rx="4" fill="none" stroke="' + M + '" stroke-dasharray="3 4" opacity=".6"/>' +
      '<g class="a-shrink"><rect x="16" y="40" width="160" height="20" rx="4" fill="' + B + '" fill-opacity=".25" stroke="' + B + '" stroke-width="1.5"/></g>' +
      T(16, 32, '54 GB', M, 11) + '<g class="a-t7">' + T(16, 80, '7 GB', Y, 12) + arrow(170, 64, 44, 72, M, 'stroke-dasharray="3 4" opacity=".6"') + '</g>');
  };

  /* TernaryBoost: real numbers become -1, 0 or +1 */
  var DEC = ['0.37', '-0.81', '0.05', '0.92', '-0.12', '0.64', '-0.58', '0.21', '-0.97', '0.08', '0.45', '-0.33', '0.76', '-0.04', '0.59', '-0.69', '0.15', '-0.88'];
  var TER = [1, -1, 0, 1, 0, 1, -1, 0, -1, 0, 1, -1, 1, 0, 1, -1, 0, -1];
  ART.ternary = function () {
    var o = '', i, x, y, v;
    for (i = 0; i < 18; i++) {
      x = 24 + (i % 6) * 29; y = 28 + Math.floor(i / 6) * 22; v = TER[i];
      var d = ((i % 6) * 0.18).toFixed(2);
      o += '<text class="a-n1" x="' + x + '" y="' + y + '" text-anchor="middle" font-size="10" fill="' + M + '" font-family="Georgia,serif" style="animation-delay:' + d + 's">' + DEC[i].replace('-', '−') + '</text>' +
        '<text class="a-n2" x="' + x + '" y="' + y + '" text-anchor="middle" font-size="11" font-weight="700" fill="' + (v > 0 ? B : v < 0 ? R : M) + '" font-family="Georgia,serif" style="animation-delay:' + d + 's">' + (v > 0 ? '+1' : v < 0 ? '−1' : '0') + '</text>';
    }
    return svg('<rect x="6" y="10" width="180" height="76" rx="6" fill="url(#gB)" opacity=".25"/>' + o);
  };

  /* SASORI legacy: a weight is the sum of K planes of -1, 0, +1 */
  function dots(x0, y0, pat) {
    var o = '', i, c;
    for (i = 0; i < 9; i++) {
      c = pat.charAt(i);
      var cx = x0 + (i % 3) * 11, cy = y0 + Math.floor(i / 3) * 11;
      o += c === '0' ? '<circle cx="' + cx + '" cy="' + cy + '" r="1.6" fill="' + M + '" opacity=".7"/>' : '<circle class="a-dot" cx="' + cx + '" cy="' + cy + '" r="3.6" fill="' + (c === '+' ? B : R) + '" fill-opacity=".35" stroke="' + (c === '+' ? B : R) + '" stroke-width="1.4" style="animation-delay:' + (i * 0.15).toFixed(2) + 's"/>';
    }
    return o;
  }
  ART.legacy = function () {
    return svg(
      '<rect x="12" y="24" width="34" height="34" rx="4" fill="none" stroke="' + B + '" stroke-opacity=".6"/>' + dots(18, 31, '+0-0+-0+0') + T(29, 74, 'K=1', M, 9, 'middle') +
      T(56, 46, '+', M, 14, 'middle') +
      '<rect x="66" y="24" width="34" height="34" rx="4" fill="none" stroke="' + Y + '" stroke-opacity=".6"/>' + dots(72, 31, '0-+0+0-+0') + T(83, 74, 'K=2', M, 9, 'middle') +
      T(110, 46, '+', M, 14, 'middle') +
      '<rect x="120" y="24" width="34" height="34" rx="4" fill="none" stroke="' + G + '" stroke-opacity=".6"/>' + dots(126, 31, '-0+-+00-+') + T(137, 74, 'K=3', M, 9, 'middle') +
      T(164, 46, '≈', M, 16, 'middle') + T(178, 46, 'w', Y, 14, 'middle'));
  };

  /* Matrioska: dolls nested inside each other */
  function doll(cx, base, h, col, delay) {
    var a = h * 0.34, top = base - h * 0.8;
    return '<g class="a-doll" style="animation-delay:' + delay + 's">' +
      '<path d="M' + (cx - a) + ' ' + base + 'C' + (cx - a * 1.15) + ' ' + (base - h * 0.35) + ' ' + (cx - a * 0.7) + ' ' + (top - h * 0.02) + ' ' + cx + ' ' + top + 'C' + (cx + a * 0.7) + ' ' + (top - h * 0.02) + ' ' + (cx + a * 1.15) + ' ' + (base - h * 0.35) + ' ' + (cx + a) + ' ' + base + 'Z" fill="' + col + '" fill-opacity=".14" stroke="' + col + '" stroke-width="1.5"/>' +
      '<path d="M' + (cx - a * 0.78) + ' ' + (base - h * 0.5) + 'Q' + cx + ' ' + (base - h * 0.42) + ' ' + (cx + a * 0.78) + ' ' + (base - h * 0.5) + '" fill="none" stroke="' + col + '" stroke-opacity=".7"/>' +
      '<ellipse cx="' + cx + '" cy="' + (base - h * 0.64) + '" rx="' + h * 0.13 + '" ry="' + h * 0.15 + '" fill="none" stroke="' + col + '" stroke-opacity=".8"/>' +
      '<circle cx="' + cx + '" cy="' + (base - h * 0.24) + '" r="' + h * 0.1 + '" fill="none" stroke="' + col + '" stroke-opacity=".7"/></g>';
  }
  ART.matrioska = function () {
    return svg('<circle cx="96" cy="52" r="46" fill="url(#gB)" opacity=".3"/>' + '<path d="M12 84H180" stroke="' + M + '" stroke-opacity=".4"/>' +
      doll(54, 84, 68, B, 0) + doll(108, 84, 50, Y, 0.35) + doll(148, 84, 34, G, 0.7) +
      '<path d="M70 26Q84 14 100 22" fill="none" stroke="' + M + '" stroke-opacity=".6"/>' + arrow(98, 21, 103, 24, M) +
      '<path d="M120 40Q132 32 142 38" fill="none" stroke="' + M + '" stroke-opacity=".6"/>' + arrow(139, 36, 144, 39, M));
  };

  /* Cognito: relevant tokens glow, the others leave the cache */
  ART.cognito = function () {
    var o = '', i, hot = { 2: 1, 3: 1, 6: 1, 10: 1 }, out = { 0: 1, 1: 1, 4: 1, 5: 1, 7: 1, 9: 1, 12: 1 }, x;
    for (i = 0; i < 14; i++) {
      x = 12 + i * 12.5;
      if (hot[i]) o += '<circle class="a-hot" cx="' + (x + 4.5) + '" cy="40" r="14" fill="url(#gY)" style="animation-delay:' + (i * 0.12).toFixed(2) + 's"/><rect x="' + x + '" y="30" width="9" height="20" rx="2" fill="' + Y + '" fill-opacity=".4" stroke="' + Y + '" stroke-width="1.5"/>';
      else if (out[i]) o += '<rect class="a-evict" x="' + x + '" y="30" width="9" height="20" rx="2" fill="none" stroke="' + R + '" stroke-dasharray="2 2" style="animation-delay:' + (i * 0.08).toFixed(2) + 's"/>';
      else o += '<rect x="' + x + '" y="30" width="9" height="20" rx="2" fill="' + B + '" fill-opacity=".14" stroke="' + B + '" stroke-opacity=".7"/>';
    }
    return svg(o + T(12, 22, 'KV cache', M, 10) + '<rect x="12" y="66" width="168" height="6" rx="3" fill="none" stroke="' + M + '" stroke-opacity=".5"/><g class="a-mem"><rect x="12" y="66" width="168" height="6" rx="3" fill="' + Y + '" fill-opacity=".7"/></g>' + T(12, 88, '5,83 / 10 GB', M, 9));
  };

  /* AirQuant: layers enter and leave a GPU, one at a time, smaller */
  ART.airquant = function () {
    var o = '', i;
    for (i = 0; i < 4; i++) o += '<rect x="12" y="' + (20 + i * 14) + '" width="44" height="9" rx="2" fill="' + B + '" fill-opacity=".22" stroke="' + B + '"/>';
    for (i = 0; i < 3; i++) o += '<g class="a-layer" style="animation-delay:' + (i * 1.2) + 's"><rect x="12" y="41" width="44" height="9" rx="2" fill="' + Y + '" fill-opacity=".3" stroke="' + Y + '"/></g>';
    var pins = '';
    for (i = 0; i < 4; i++) pins += '<path d="M' + (140 + i * 12) + ' 22v-6M' + (140 + i * 12) + ' 74v6" stroke="' + G + '" stroke-opacity=".7"/>';
    return svg(o + T(12, 14, 'RAM / SSD', M, 9) +
      '<path d="M62 46H122" stroke="' + M + '" stroke-dasharray="3 4" opacity=".6"/>' + arrow(118, 46, 128, 46, M) +
      '<rect x="128" y="22" width="52" height="52" rx="6" fill="none" stroke="' + G + '" stroke-width="1.5"/><rect x="140" y="34" width="28" height="28" rx="3" fill="' + G + '" fill-opacity=".12" stroke="' + G + '" stroke-opacity=".8"/>' + pins + T(154, 52, 'T4', G, 10, 'middle', 'font-style="normal"'));
  };

  /* Edo Tensei: a network with half of its neurons removed */
  ART.edo = function () {
    var cols = [24, 72, 120, 168], rows = [18, 38, 58, 78], o = '', ln = '', i, j, k;
    for (i = 0; i < 3; i++) for (j = 0; j < 4; j++) for (k = 0; k < 4; k++) ln += '<path d="M' + cols[i] + ' ' + rows[j] + 'L' + cols[i + 1] + ' ' + rows[k] + '"/>';
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
      var gone = (i + j) % 2 === 1;
      o += gone ? '<circle class="a-gone" cx="' + cols[i] + '" cy="' + rows[j] + '" r="5" fill="none" stroke="' + R + '" stroke-dasharray="2 2" style="animation-delay:' + (i * 0.25).toFixed(2) + 's"/>' :
        '<circle cx="' + cols[i] + '" cy="' + rows[j] + '" r="5" fill="' + B + '" fill-opacity=".3" stroke="' + B + '" stroke-width="1.5"/>';
    }
    return svg('<g stroke="' + B + '" stroke-opacity=".12">' + ln + '</g>' + o);
  };

  /* ISSR: a frozen model feeding a module that loops */
  ART.issr = function () {
    return svg('<rect x="16" y="32" width="56" height="36" rx="5" fill="none" stroke="' + M + '" stroke-width="1.5"/>' + T(44, 54, 'GPT-2', M, 11, 'middle', 'font-style="normal"') +
      arrow(74, 50, 108, 50, M) + '<circle cx="138" cy="50" r="30" fill="url(#gB)" opacity=".5"/><rect x="110" y="32" width="56" height="36" rx="5" fill="' + B + '" fill-opacity=".14" stroke="' + B + '" stroke-width="1.5"/>' +
      '<path class="a-loop" d="M122 30C122 8 154 8 154 28" fill="none" stroke="' + Y + '" stroke-width="1.5" stroke-dasharray="4 4"/>' + arrow(152, 24, 154, 30, Y) + T(138, 12, 'N×', Y, 11, 'middle') +
      '<path d="M122 70C122 90 154 90 154 72" fill="none" stroke="' + Y + '" stroke-opacity=".5" stroke-dasharray="4 4"/>');
  };

  /* multimodal-bitnet_cpp: image and text enter, a ternary core answers */
  ART.multimodal = function () {
    var g = '', i, p = '+0-0++0--0+0', c;
    for (i = 0; i < 12; i++) { c = p.charAt(i); g += '<circle class="a-dot" cx="' + (130 + (i % 4) * 12) + '" cy="' + (36 + Math.floor(i / 4) * 12) + '" r="' + (c === '0' ? 2 : 4) + '" fill="' + (c === '+' ? B : c === '-' ? R : M) + '" fill-opacity="' + (c === '0' ? 0.5 : 0.35) + '" stroke="' + (c === '+' ? B : c === '-' ? R : 'none') + '" style="animation-delay:' + (i * 0.12).toFixed(2) + 's"/>'; }
    return svg('<rect x="12" y="14" width="32" height="26" rx="4" fill="none" stroke="' + G + '" stroke-width="1.5"/><path d="M16 36l8-9 6 6 5-4 6 7" fill="none" stroke="' + G + '"/><circle cx="36" cy="22" r="2" fill="' + G + '"/>' +
      '<rect x="12" y="56" width="32" height="26" rx="4" fill="none" stroke="' + Y + '" stroke-width="1.5"/><path d="M18 64h20M18 70h20M18 76h12" stroke="' + Y + '" stroke-opacity=".8"/>' +
      '<path d="M46 27H58V69H46M58 48H72" fill="none" stroke="' + M + '" stroke-opacity=".7"/>' + arrow(66, 48, 78, 48, M) +
      '<rect x="80" y="34" width="28" height="28" rx="4" fill="none" stroke="' + M + '" stroke-width="1.5"/>' + T(94, 52, 'MLP', M, 8, 'middle', 'font-style="normal"') + arrow(110, 48, 122, 48, M) + g);
  };

  /* PHP and Markov: a chain of states with transition probabilities */
  ART.markov = function () {
    var nodes = [[32, 48, 'A'], [96, 24, 'B'], [96, 72, 'C'], [160, 48, 'D']], o = '', i;
    o += arrow(42, 43, 84, 29, M) + arrow(42, 53, 84, 67, M) + arrow(108, 29, 150, 43, M) + arrow(108, 67, 150, 53, M);
    o += T(60, 30, '0,6', Y, 9, 'middle') + T(60, 74, '0,4', Y, 9, 'middle') + T(132, 30, '1', Y, 9, 'middle') + T(132, 74, '1', Y, 9, 'middle');
    for (i = 0; i < 4; i++) o += '<circle class="a-node" cx="' + nodes[i][0] + '" cy="' + nodes[i][1] + '" r="10" fill="' + B + '" fill-opacity=".14" stroke="' + B + '" stroke-width="1.5" style="animation-delay:' + (i * 0.5) + 's"/>' + T(nodes[i][0], nodes[i][1] + 3.5, nodes[i][2], '#eef3f7', 11, 'middle', 'font-style="normal"');
    return svg(o);
  };

  /* publications: a stack of 8 papers */
  ART.papers = function () {
    var o = '', i;
    for (i = 0; i < 8; i++) {
      var r = ((i - 3.5) * 11).toFixed(1);
      o += '<g transform="rotate(' + r + ' 96 92)"><g class="a-sheet" style="animation-delay:' + (i * 0.14).toFixed(2) + 's"><rect x="78" y="14" width="36" height="52" rx="3" fill="#0b1722" stroke="' + (i % 2 ? B : Y) + '" stroke-width="1.2"/><path d="M84 28h24M84 34h24M84 40h16" stroke="' + M + '" stroke-opacity=".5"/>' + '</g></g>';
    }
    return svg(o);
  };
  A.art = function (id) { return (ART[id] || ART.ternary)(); };

  /* Fardo face: a tap changes the colour (green, blue, red); the mouth is a separate gesture. Open = diamond, closed = smile; the cut is instant. */
  var cnt = 0;
  function setOpen(s, on) { if (on) s.setAttribute('data-open', '1'); else s.removeAttribute('data-open'); }
  A.bindFaces = function (root) {
    A.$$('.facewrap', root).forEach(function (w) {
      if (w._b) return; w._b = 1;
      var s = w.firstChild;
      function color() { cnt = (parseInt(s.getAttribute('data-c') || '0', 10) + 1) % 3; s.setAttribute('data-c', cnt); s.setAttribute('class', 'face c' + cnt); }
      w.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.mouthhit')) setOpen(s, !s.hasAttribute('data-open')); else color(); });
      w.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); color(); } });
      var tb = w.parentNode.querySelector('.talk');
      if (tb) tb.addEventListener('click', function () {
        var n = 0; clearInterval(tb._t);
        if (A.STATIC) { setOpen(s, !s.hasAttribute('data-open')); return; }
        tb._t = setInterval(function () { n++; setOpen(s, n % 2 === 1 && n < 9); if (n >= 9) clearInterval(tb._t); }, 340);
      });
    });
  };
  A.faceSmall = function (c) { return A.face('c' + c, true); };
})();
