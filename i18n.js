/* i18n.js: PT-BR / EN switch. Static text carries data-en (the PT text stays inline); JS strings live in DICT. */
(function () {
  'use strict';
  var A = window.A, $$ = A.$$;
  var DICT = {
    pt: {
      title: 'Adriel Andrade - Engenheiro de IA e pesquisador independente',
      desc: 'Engenheiro de IA e pesquisador independente. Inferência eficiente de LLMs, quantização e RAG.',
      heroInfo: 'Toque na matriz para colapsar. Passe o cursor sobre uma célula para ler o valor.',
      cellZero: '(|w| < 0,30, arredondado para zero)',
      heroAria: 'Uma grade de pesos que começa como números decimais e colapsa em menos um, zero ou mais um',
      smaller: '{0}x menor',
      plotErr: 'erro',
      wval: 'valor do peso, arraste as linhas amarelas',
      wfloat: 'pesos float',
      wtern: 'ternário',
      rotate: 'arraste para girar',
      cellAria: 'W linha {0} coluna {1} é {2}, toque para mudar',
      cellAriaF: 'W linha {0} coluna {1} é {2}',
      plus1: 'mais um', minus1: 'menos um', zero: 'zero',
      skip: 'pula',
      pMul: 'multiplicações', pAdd: 'adições', pSub: 'subtrações', pSkip: 'ignoradas (zero)', pFloat: 'pesos float: nada é ignorado',
      orch: 'Orquestrador', arch: 'Arquitetura', gen: 'Geração', ver: 'Verificação', sbx: 'Sandbox Docker',
      eTask: 'tarefa', ePlan: 'plano', eCode: 'código', eRes: 'resultado', eDone: 'pronto',
      rOrch: 'Orquestrador: coordena os agentes e decide quem vai em seguida.',
      rArch: 'Arquitetura: transforma o pedido em um desenho do código.',
      rGen: 'Geração: escreve o código desse desenho.',
      rVer: 'Verificação: confere o que o código gerado produziu.',
      rSbx: 'Sandbox Docker: executa o código gerado, isolado do resto.',
      matInfo: 'Fluxo de mensagens em laço. Toque em um agente.',
      raceText: 'A quantização guarda cada peso com menos bits , então o modelo ocupa menos memória e a CPU move menos dados a cada token que escreve .',
      raceA: '2 bits, i5, sem GPU', raceB: 'ritmo mais lento (ilustração)', tokens: 'tokens',
      pause: 'Pausar animações', resume: 'Retomar animações',
      langAria: 'Mudar idioma para inglês'
    },
    en: {
      title: 'Adriel Andrade - AI engineer and independent researcher',
      desc: 'AI engineer and independent researcher. Efficient LLM inference, quantization and RAG.',
      heroInfo: 'Tap the matrix to collapse it. Hover a cell to read its value.',
      cellZero: '(|w| < 0.30, rounded to zero)',
      heroAria: 'A grid of weights that starts as decimal numbers and collapses into minus one, zero or plus one',
      smaller: '{0}x smaller',
      plotErr: 'error',
      wval: 'weight value, drag the yellow lines',
      wfloat: 'float weights',
      wtern: 'ternary',
      rotate: 'drag to rotate',
      cellAria: 'W row {0} column {1} is {2}, tap to change',
      cellAriaF: 'W row {0} column {1} is {2}',
      plus1: 'plus one', minus1: 'minus one', zero: 'zero',
      skip: 'skip',
      pMul: 'multiplications', pAdd: 'additions', pSub: 'subtractions', pSkip: 'skipped (zero)', pFloat: 'float weights: nothing is skipped',
      orch: 'Orchestrator', arch: 'Architecture', gen: 'Generation', ver: 'Verification', sbx: 'Docker sandbox',
      eTask: 'task', ePlan: 'plan', eCode: 'code', eRes: 'result', eDone: 'done',
      rOrch: 'Orchestrator: coordinates the agents and decides who goes next.',
      rArch: 'Architecture: turns the request into a design for the code.',
      rGen: 'Generation: writes the code for that design.',
      rVer: 'Verification: checks what the generated code produced.',
      rSbx: 'Docker sandbox: runs the generated code, isolated from everything else.',
      matInfo: 'Message flow, looping. Tap an agent.',
      raceText: 'Quantization stores each weight with fewer bits , so the model takes less memory and the CPU moves less data for every token it writes .',
      raceA: '2-bit, i5, no GPU', raceB: 'slower pace (illustration)', tokens: 'tokens',
      pause: 'Pause animations', resume: 'Resume animations',
      langAria: 'Switch language to Portuguese'
    }
  };
  var cbs = [];
  A.lang = 'pt';
  try {
    var q = /[?&]lang=(pt|en)\b/.exec(location.search);
    var saved = q ? q[1] : localStorage.getItem('lang');
    if (saved === 'en' || saved === 'pt') A.lang = saved;
  } catch (e) {}
  A.tr = function (k) {
    var s = (DICT[A.lang] && DICT[A.lang][k]);
    if (s == null) s = DICT.pt[k];
    if (s == null) return k;
    for (var i = 1; i < arguments.length; i++) s = s.replace('{' + (i - 1) + '}', arguments[i]);
    return s;
  };
  /* decimal numbers: comma in Portuguese */
  A.num = function (s) { s = String(s); return A.lang === 'pt' ? s.replace('.', ',') : s; };
  A.onLang = function (f) { cbs.push(f); };

  function apply() {
    var en = A.lang === 'en';
    $$('[data-en]').forEach(function (el) {
      if (el.dataset.pt === undefined) el.dataset.pt = el.innerHTML;
      var v = en ? el.dataset.en : el.dataset.pt;
      if (el.innerHTML !== v) el.innerHTML = v;
    });
    $$('[data-en-label]').forEach(function (el) {
      if (el.dataset.ptLabel === undefined) el.dataset.ptLabel = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', en ? el.dataset.enLabel : el.dataset.ptLabel);
    });
    $$('h2.write').forEach(function (h) { h.setAttribute('data-t', h.textContent); });
    document.documentElement.lang = en ? 'en' : 'pt-BR';
    document.title = A.tr('title');
    var md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', A.tr('desc'));
    [['meta[property="og:title"]', 'title'], ['meta[name="twitter:title"]', 'title'], ['meta[property="og:description"]', 'desc'], ['meta[name="twitter:description"]', 'desc']].forEach(function (m) { var e = document.querySelector(m[0]); if (e) e.setAttribute('content', A.tr(m[1])); });
    var ol = document.querySelector('meta[property="og:locale"]'); if (ol) ol.setAttribute('content', en ? 'en_US' : 'pt_BR');
    var lb = document.getElementById('langBtn');
    if (lb) {
      lb.setAttribute('aria-label', A.tr('langAria'));
      $$('span', lb).forEach(function (s) { s.classList.toggle('on', s.dataset.l === A.lang); });
    }
    var hm = document.getElementById('heroMat'); if (hm) hm.setAttribute('aria-label', A.tr('heroAria'));
  }
  A.setLang = function (l) {
    A.lang = l === 'en' ? 'en' : 'pt';
    try { localStorage.setItem('lang', A.lang); } catch (e) {}
    apply();
    cbs.forEach(function (f) { f(A.lang); });
    A.modules.forEach(function (m) { m.dirty = true; });
    A.wake();
  };
  A.applyLang = apply;
  apply();
  var lb = document.getElementById('langBtn');
  if (lb) lb.addEventListener('click', function () { A.setLang(A.lang === 'pt' ? 'en' : 'pt'); });
})();
