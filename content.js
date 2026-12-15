/* content.js: portfolio data in PT and EN (short on purpose), rendered into the page */
(function () {
  'use strict';
  var A = window.A, $ = A.$, $$ = A.$$;
  var GH = 'https://github.com/Adriel007/';
  var HF = 'https://huggingface.co/FardoX';
  function L(pt, en) { return { pt: pt, en: en }; }
  function tx(v) { return (v && typeof v === 'object' && 'pt' in v) ? v[A.lang] : v; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* glossary: plain-language tooltips (guia-de-linguagem.md), PT and EN */
  var GLOS = {
    pt: [['quantiza\\w+', 'Guardar os números da IA com menos dígitos, como arredondar 3,14159 para 3,1: arquivo menor, com alguma perda.'],
      ['parâmetros', 'Os números internos que a IA aprendeu; mais parâmetros costuma significar mais capacidade e mais espaço.'],
      ['GPU', 'A placa de vídeo: muito boa em fazer muitas contas ao mesmo tempo, mas cara.'],
      ['CPU', 'O processador comum de qualquer computador.'],
      ['inferência', 'Usar uma IA já pronta para responder, diferente de treinar.'],
      ['RAG', 'A IA busca trechos em documentos e responde com base neles.'],
      ['LLMs?', 'IA treinada com muito texto para entender e gerar linguagem.'],
      ['tok/s|tokens?', 'Token é um pedaço de texto que a IA lê e escreve; tok/s é a velocidade de escrita.'],
      ['GSM8K', 'Cerca de 1.300 problemas de matemática escolar, usados para medir raciocínio passo a passo.'],
      ['perplexidade', 'Quanto a IA se surpreende com um texto; menor é melhor, para comparar versões do mesmo modelo.'],
      ['MoE', 'Mistura de especialistas: só alguns blocos trabalham por palavra, mas todos ficam guardados.'],
      ['KV cache', 'A memória de curto prazo da IA numa conversa; cresce com o texto.'],
      ['regex', 'Padrão de texto usado para reconhecer frases; comum em programas de regras fixas.'],
      ['preprints?', 'Estudo divulgado antes de (ou sem) revisão de outros pesquisadores.'],
      ['revisão por pares', 'Avaliação do estudo por especialistas independentes antes da publicação.'],
      ['ternários?|ternária', 'Cada número da IA só vale -1, 0 ou +1, o que dispensa multiplicações.'],
      ['BitNet', 'Família de modelos pensada para números ternários (cerca de 1,58 bit por número).'],
      ['agentes', 'Programas que usam um modelo de linguagem para planejar e executar tarefas em etapas.'],
      ['open source', 'Código público, que qualquer pessoa pode ler, usar e melhorar.']],
    en: [['quantiz\\w+', 'Storing the AI numbers with fewer digits, like rounding 3.14159 to 3.1: a smaller file, with some loss.'],
      ['parameters', 'The internal numbers the AI learned; more parameters usually means more capacity and more space.'],
      ['GPU', 'The graphics card: very good at doing many calculations at once, but expensive.'],
      ['CPU', 'The ordinary processor of any computer.'],
      ['inference', 'Using a finished AI to answer, as opposed to training it.'],
      ['RAG', 'The AI first looks up passages in documents, then answers based on them.'],
      ['LLMs?', 'An AI trained on a lot of text to understand and generate language.'],
      ['tok/s|tokens?', 'A token is a piece of text the AI reads and writes; tok/s is the writing speed.'],
      ['GSM8K', 'About 1,300 grade-school math problems, used to measure step-by-step reasoning.'],
      ['perplexity', 'How surprised the AI is by a text; lower is better, for comparing versions of one model.'],
      ['MoE', 'Mixture of experts: only a few blocks work per word, but all of them are stored.'],
      ['KV cache', 'The AI short-term memory during a conversation; it grows with the text.'],
      ['regex', 'A text pattern used to recognize sentences; common in fixed-rule programs.'],
      ['preprints?', 'A study released before (or without) review by other researchers.'],
      ['peer review(?:ed)?', 'Evaluation of a study by independent experts before publication.'],
      ['ternary', 'Each AI number can only be -1, 0 or +1, which removes multiplications.'],
      ['BitNet', 'A model family designed for ternary numbers (about 1.58 bits per number).'],
      ['agents', 'Programs that use a language model to plan and carry out tasks in steps.'],
      ['open source', 'Public code that anyone can read, use and improve.']]
  };
  var glRe = {};
  function glFor(lang) {
    if (!glRe[lang]) glRe[lang] = new RegExp('(?<![\\w-])(?:' + GLOS[lang].map(function (g) { return '(' + g[0] + ')'; }).join('|') + ')(?![\\w-])', 'gi');
    return glRe[lang];
  }
  /* escape, then wrap glossary terms in a tooltip (keyboard and touch: focus shows it) */
  function gl(str) {
    var lang = A.lang, defs = GLOS[lang];
    return esc(str).replace(glFor(lang), function () {
      var a = arguments, i;
      for (i = 1; i <= defs.length; i++) if (a[i] !== undefined) return '<abbr class="gl" tabindex="0" data-tip="' + esc(defs[i - 1][1]) + '">' + a[0] + '</abbr>';
      return a[0];
    });
  }
  var HST = [
    { ic: 'mem', pre: '54 → ', from: 54, to: 7, dec: 0, unit: ' GB', cap: L('IA de 27B parâmetros, em CPU', '27B-parameter AI, on a CPU') },
    { ic: 'brain', pre: '', from: 0, to: 98.6, dec: 1, unit: '%', cap: L('do acerto original em matemática escolar (GSM8K)', 'of the original accuracy on grade-school math (GSM8K)') },
    { ic: 'bolt', pre: '', from: 0, to: 12, dec: 0, unit: ' tok/s', cap: L('modelo de 35B (MoE), notebook, sem GPU', '35B model (MoE), laptop, no GPU') }
  ];
  var CAV0 = L('Uma execução cada; qualidade medida em emulação na GPU. O 35B é MoE (3B ativos) e usa 8 GB de um notebook de 15 GB.', 'One run each; quality measured by GPU emulation. The 35B is a MoE (3B active) and uses 8 GB of a 15 GB laptop.');
  var HERO = {
    lead: L('Estudo como fazer modelos de linguagem grandes rodarem em computadores comuns.', 'I study how to make large language models run on ordinary computers.'),
    ana: L('Analogia: quantizar é salvar uma foto em arquivo menor, perdendo um pouco de detalhe.', 'Analogy: quantizing is saving a photo as a smaller file, losing a little detail.')
  };
  /* "In practice": three plain blocks. sentences up to 12 words; the caveat is always visible. */
  var PR = {
    a: { t: L('Cabe ou não cabe?', 'Does it fit?'), s: L('Antes 54 GB, depois 7 GB: o arquivo ficou 87% menor.', 'Before 54 GB, after 7 GB: the file became 87% smaller.'),
      c: L('Tamanho do arquivo do Qwen3.8-27B; a execução usa um pouco mais. 1 execução.', 'File size of Qwen3.8-27B; running it needs a bit more. 1 run.') },
    b: { t: L('Mais rápido que ler', 'Faster than reading'), s: L('Cerca de 12 tokens por segundo, acima da leitura, sem GPU.', 'About 12 tokens per second, above reading speed, no GPU.'),
      c: L('Aproximado, depende do idioma. Medido: 35B MoE (3B ativos), notebook i5 de 15 GB, 8 GB em uso, sem GPU.', 'Approximate, depends on the language. Measured: 35B MoE (3B active), i5 laptop with 15 GB, 8 GB in use, no GPU.') },
    c: { t: L('Perde quanto?', 'How much is lost?'), s: L('98,6% da nota original num teste de matemática escolar (1 execução).', '98.6% of the original score on a grade-school math test (1 run).'),
      c: L('Medido em emulação na GPU; em outro teste (MATH-500) retém 91,4%.', 'Measured by GPU emulation; on another test (MATH-500) it keeps 91.4%.') }
  };
  /* Impact: six cards, each with an honesty seal (measured / property of the technique / hypothesis). Objective verbs only. */
  var SEAL = { m: L('Medido', 'Measured'), p: L('Propriedade da técnica', 'Property of the technique'), h: L('Hipótese', 'Hypothesis') };
  var IMPACT = [
    { ic: 'server', seal: 'p', t: L('Busca levar IA grande para fora de grandes servidores.', 'Aims to take large AI out of big servers.'), cav: L('É um objetivo da técnica, não um resultado.', 'It is an aim of the technique, not a result.') },
    { ic: 'shield', seal: 'p', t: L('Pode manter dados sensíveis no próprio computador.', 'Can keep sensitive data on your own computer.'), cav: L('A segurança depende da configuração.', 'Security depends on the setup.') },
    { ic: 'cloud', seal: 'h', t: L('Pode reduzir a dependência de datacenters.', 'May reduce dependence on data centers.'), cav: L('Não medimos energia.', 'We did not measure energy.') },
    { ic: 'cpu', seal: 'm', t: L('Rodou em CPU de notebook i5, sem placa de vídeo.', 'Ran on an i5 laptop CPU, with no graphics card.'), cav: L('Precisa de memória suficiente: 8 GB em uso no teste.', 'Needs enough memory: 8 GB in use in the test.') },
    { ic: 'users', seal: 'h', t: L('Busca dar acesso a mais gente, com hardware mais simples.', 'Aims to give more people access, with simpler hardware.'), cav: L('Ainda exige um computador com memória razoável.', 'Still requires a computer with decent memory.') },
    { ic: 'github', seal: 'm', t: L('Código e modelos abertos no GitHub e no Hugging Face.', 'Code and models open on GitHub and Hugging Face.'), cav: L('Fato verificável: os links estão na página.', 'Verifiable fact: the links are on this page.') }
  ];
  var DET = L('ver detalhes técnicos', 'see technical details');

  var ABOUT = [
    ['cpu', L('Quantização e inferência de LLMs em CPU', 'LLM quantization and CPU inference')],
    ['flask', L('8 preprints no Zenodo, sem revisão por pares', '8 Zenodo preprints, not peer reviewed')],
    ['grad', L('Fatec Ciência de Dados, concluída em 2026', 'Fatec Data Science, completed in 2026')],
    ['star', L('Campeão da maratona de programação da FATEC Santos', 'Winner of the FATEC Santos programming marathon')],
    ['pin', L('Baixada Santista, remoto ou híbrido', 'Baixada Santista, remote or hybrid')]
  ];

  var EXP = [
    { when: L('Dez 2026 - atual', 'Dec 2026 - present'), org: 'Data Overseas', role: L('Pesquisador de IA', 'AI Researcher'), ic: 'flask', now: true,
      b: [L('Freelance, remoto', 'Freelance, remote'), L('Startup, Brasil', 'Startup, Brazil')] },
    { when: L('Dez 2025 - Nov 2026', 'Dec 2025 - Nov 2026'), org: 'Luscent', role: L('Engenheiro de IA e Dados; Back-end', 'AI and Data Engineer; Back-end'), ic: 'db',
      b: [L('Plataforma para bancos privados europeus', 'Platform for European private banks'), L('RAG com Neo4j, FAISS e PostgreSQL', 'RAG with Neo4j, FAISS and PostgreSQL'), L('ML e LLMs sob GDPR e DORA', 'ML and LLMs under GDPR and DORA')] },
    { when: L('Dez 2023 - Jan 2026', 'Dec 2023 - Jan 2026'), org: L('Centro de Línguas da Fatec RL', 'Fatec RL Language Center'), role: L('Tech Lead; Back-end', 'Tech Lead; Back-end'), ic: 'code',
      b: [L('Liderança técnica da equipe', 'Technical lead of the team'), L('Desenvolvimento back-end', 'Back-end development')] },
    { when: L('Fev 2023 - Jan 2026', 'Feb 2023 - Jan 2026'), org: 'Ello EAD', role: L('Full-Stack; Instrutor Moodle; P&D', 'Full-Stack; Moodle instructor; R&D'), ic: 'briefcase',
      b: [L('Full-stack e cursos Moodle online', 'Full-stack and online Moodle courses'), L('Mentoria de estagiários', 'Mentoring interns')] },
    { when: L('Abr 2024', 'Apr 2024'), org: 'Yandex', role: L('Contribuidor open source (2 PRs aceitos)', 'Open source contributor (2 merged PRs)'), ic: 'github',
      b: [{ t: L('PR #607 aceito no Odyssey', 'PR #607 merged in Odyssey'), u: 'https://github.com/yandex/odyssey/pull/607' }, { t: L('PR #136 aceito no ClickHouse-Tools', 'PR #136 merged in ClickHouse-Tools'), u: 'https://github.com/yandex/ch-tools/pull/136' }] },
    { when: L('Nov 2023', 'Nov 2023'), org: 'xBots', role: L('Desenvolvedor web freelance', 'Freelance web developer'), ic: 'globe',
      b: [L('Desenvolvimento web', 'Web development')] }
  ];

  var EDU = [
    { when: L('2026 -', '2026 -'), what: L('Pós-graduação em IA e Aprendizado de Máquina', 'Postgraduate program in AI and Machine Learning'), org: 'PUC Minas', st: L('cursando', 'in progress') },
    { when: L('2023 - 2026', '2023 - 2026'), what: L('Sistemas de Informação', 'Information Systems'), org: 'Fatef', st: L('cursando', 'in progress'), note: L('TCC: circuito IOI no BitNet', 'Thesis: IOI circuit in BitNet') },
    { when: L('2023 - 2026', '2023 - 2026'), what: L('Ciência de Dados', 'Data Science'), org: 'FATEC', st: L('concluído', 'completed'), done: true },
    { when: L('2020 - 2022', '2020 - 2022'), what: L('Técnico em Informática', 'Technical program in IT'), org: 'FORTEC', st: L('concluído', 'completed'), done: true }
  ];
  var LANGS = [[L('Português', 'Portuguese'), L('nativo', 'native'), 4], [L('Inglês', 'English'), L('B1', 'B1'), 2], [L('Russo', 'Russian'), L('básico', 'basic'), 1], [L('Espanhol', 'Spanish'), L('básico', 'basic'), 1]];

  /* Journey strip: 12 milestones. ic: icon name, or f0/f1/f2 for a tiny Fardo face. Month only when certain. */
  var MS = [
    { d: L('abr/2021', 'Apr 2021'), t: L('Fardo em C#', 'Fardo in C#'), ic: 'f0', p: L('Primeiro Fardo, aos 15 anos (data pelo relato do dono).', 'First Fardo, at 15 (date from the owner, not from a file).') },
    { d: L('2021', '2021'), t: L('Fardo na web', 'Fardo on the web'), ic: 'f1', p: L('Versão para navegador, com voz.', 'A browser version, with voice.') },
    { d: L('2022', '2022'), t: L('EXPOTEC', 'EXPOTEC'), ic: 'f2', p: L('Destaque na EXPOTEC e, segundo a maioria dos professores, melhor aluno da turma (ganhei uma Alexa).', 'A standout at EXPOTEC and, per most teachers, the best student of the year (I received an Alexa).') },
    { d: L('mai/2023', 'May 2023'), t: L('PHP clássico', 'Classic PHP'), ic: 'code', p: L('Naive Bayes, k-means e Markov em PHP.', 'Naive Bayes, k-means and Markov in PHP.') },
    { d: L('out/2023', 'Oct 2023'), t: L('Markov na IC', 'Markov research'), ic: 'chain', p: L('Iniciação científica com cadeias de Markov.', 'Undergraduate research on Markov chains.') },
    { d: L('desde abr/2025', 'since Apr 2025'), t: L('LLM local', 'Local LLM'), ic: 'brain', p: L('Primeiro LLM local no Fardo (data pelo arquivo mais antigo).', 'First local LLM in Fardo (date from the oldest file).') },
    { d: L('nov/2025', 'Nov 2025'), t: L('Matrioska', 'Matrioska'), ic: 'agents', p: L('Agentes de código. Depois descontinuado.', 'Code agents. Later discontinued.') },
    { d: L('mar/2026', 'Mar 2026'), t: L('Cognito', 'Cognito'), ic: 'cache', p: L('KV cache para contexto longo. Descontinuado.', 'KV cache for long context. Discontinued.') },
    { d: L('mai/2026', 'May 2026'), t: L('TernaryBoost', 'TernaryBoost'), ic: 'matrix', p: L('LLM em 1,58 bit, com recuperação por destilação.', 'An LLM at 1.58 bits, recovered by distillation.') },
    { d: L('desde jun/2026', 'since Jun 2026'), t: L('SASORI e preprints', 'SASORI and preprints'), ic: 'paper', p: L('SASORI ternário e 8 preprints no Zenodo.', 'Ternary SASORI and 8 Zenodo preprints.') },
    { d: L('nov/2026', 'Nov 2026'), t: L('SASORI CAN', 'SASORI CAN'), ic: 'bits', p: L('Formato de 2 bits para CPU.', 'A 2-bit format for CPUs.') },
    { d: L('dez/2026', 'Dec 2026'), t: L('Edo Tensei', 'Edo Tensei'), ic: 'flask', p: L('Tese de modelos condensados, tratada como hipótese.', 'Thesis on condensed models, treated as a hypothesis.') }
  ];

  /* Projects, oldest first. line = plain headline (layer 1); det = technical line (layer 2, "see technical details");
     big = one key number with its condition; cav = the honest caveat, always visible. */
  var PROJ = [
    { art: 'fardo', date: L('desde abr/2021', 'since Apr 2021'), name: 'Fardo', tag: null,
      line: L('Assistente de voz (no início um chatbot), inspirado na Alexa.', 'Voice assistant (at first a chatbot), inspired by Alexa.'),
      chips: [L('Voz', 'Voice'), 'Regex', L('LLM local', 'Local LLM')], big: null,
      det: L('Do C# em texto (abr/2021) à web com voz e 163 regex; a V3 usa LLM local, desde abr/2025. 2022: destaque na EXPOTEC e, segundo a maioria dos professores, melhor aluno da turma (ganhei uma Alexa).', 'From text-only C# (Apr 2021) to a web version with voice and 163 regex; V3 uses a local LLM, since Apr 2025. 2022: a standout at EXPOTEC and, per most teachers, the best student of the year (I received an Alexa).'),
      cav: L('Protótipos pessoais, não produto; regras fixas até a V3.', 'Personal prototypes, not a product; fixed rules until V3.'), links: [] },
    { art: 'markov', date: L('2023 - 2024', '2023 - 2024'), name: L('Algoritmos clássicos em PHP e Markov', 'Classic algorithms in PHP and Markov'), tag: null,
      line: L('Programei Naive Bayes, k-means e geração de texto com Markov em PHP.', 'I coded Naive Bayes, k-means and Markov text generation in PHP.'),
      chips: ['PHP', 'Markov', L('Capítulo Ciência em Debate', 'Ciência em Debate chapter')], big: null,
      det: L('Naive Bayes, k-means, distância de Levenshtein e cadeias de Markov em PHP (2023); capítulo sobre Markov na geração de texto.', 'Naive Bayes, k-means, Levenshtein distance and Markov chains in PHP (2023); a chapter on Markov chains for text generation.'),
      cav: L('Sem README nem métricas.', 'No README or metrics.'),
      links: [['php-naive-bayes', GH + 'php-naive-bayes', 'code'], ['php-markov-chain', GH + 'php-markov-chain', 'code']] },
    { art: 'matrioska', date: L('Nov 2025', 'Nov 2025'), name: 'Matrioska', tag: L('descontinuado', 'discontinued'),
      line: L('Testei agentes que dividem tarefas de programação.', 'I tested agents that split programming tasks.'),
      chips: [L('Agentes', 'Agents'), 'Docker', 'Python'], big: { v: '0,47 vs 0,56', u: L('testes passados: agentes contra chamada com plano', 'tests passed: agents vs a planned direct call') },
      det: L('Orquestrador multiagente (arquitetura, geração, verificação, sandbox Docker). Prova de conceito: 4 tarefas, 1 execução.', 'Multi-agent orchestrator (architecture, generation, verification, Docker sandbox). Proof of concept: 4 tasks, 1 run.'),
      cav: L('Sem vantagem clara; parei em mai/2026.', 'No clear advantage; I stopped in May 2026.'), links: [['GitHub', GH + 'matrioska', 'github']] },
    { art: 'cognito', date: L('Mar 2026', 'Mar 2026'), name: 'Cognito', tag: L('descontinuado', 'discontinued'),
      line: L('Fiz uma IA ler textos longos com menos memória.', 'I made an AI read long texts with less memory.'),
      chips: ['PyTorch', 'KV cache', 'T4'], big: { v: '5,83 vs 10 GB', u: L('pico de memória, Mistral-7B, 1 GPU', 'peak memory, Mistral-7B, 1 GPU') },
      det: L('Paginação de KV cache: pico de 5,83 GB contra 10 GB; +20 a +33 pontos de match exato sobre o H2O.', 'KV cache paging: 5.83 GB peak against 10 GB; +20 to +33 exact-match points over H2O.'),
      cav: L('Descontinuado (mai/2026); 63 consultas por configuração, testes sintéticos.', 'Discontinued (May 2026); 63 queries per configuration, synthetic tests.'), links: [['GitHub', GH + 'cognito', 'github']] },
    { art: 'issr', date: L('Mar 2026', 'Mar 2026'), name: 'ISSR', tag: null,
      line: L('Testei uma IA que repete o raciocínio em ciclos.', 'I tested an AI that repeats its reasoning in loops.'),
      chips: ['GPT-2', L('Raciocínio latente', 'Latent reasoning')], big: null,
      det: L('Estados ocultos do GPT-2 passam por um módulo recorrente (SSM seletivo, atenção, SwiGLU) por N passos, com parada adaptativa.', 'GPT-2 hidden states go through a recurrent module (selective SSM, attention, SwiGLU) for N steps, with adaptive halting.'),
      cav: L('Prova de conceito; só análise qualitativa.', 'Proof of concept; qualitative analysis only.'), links: [['GitHub', GH + 'ISSR', 'github']] },
    { art: 'multimodal', date: L('Abr 2026', 'Apr 2026'), name: 'multimodal-bitnet_cpp', tag: null,
      line: L('Projetei uma IA que vê e lê, em formato ultraleve.', 'I designed an AI that sees and reads, in an ultralight format.'),
      chips: ['BitNet', L('Multimodal', 'Multimodal'), 'bitnet.cpp'], big: null,
      det: L('Encoders em alta precisão, conector MLP e núcleo ternário {-1, 0, +1} para o bitnet.cpp; fases 0 e 1 validadas em T4.', 'High-precision encoders, an MLP connector and a ternary core {-1, 0, +1} for bitnet.cpp; phases 0 and 1 validated on a T4.'),
      cav: L('Fases 2 e 3 não executadas por falta de computação.', 'Phases 2 and 3 not run for lack of compute.'), links: [['GitHub', GH + 'multimodal-bitnet_cpp', 'github']] },
    { art: 'airquant', date: L('Abr 2026', 'Apr 2026'), name: 'AirQuant', tag: L('suspenso', 'suspended'),
      line: L('Tentei rodar uma IA enorme numa placa de vídeo pequena.', 'I tried to run a huge AI on a small graphics card.'),
      chips: ['NF4', L('KV quantizado', 'Quantized KV'), 'Colab'], big: null,
      det: L('Camadas lidas de RAM/SSD sob demanda, pesos NF4 e KV cache quantizado (chaves 4 bits, valores 2 bits); alvo: T4 de 15 GB.', 'Layers streamed from RAM/SSD, NF4 weights and a quantized KV cache (4-bit keys, 2-bit values); target: a 15 GB T4.'),
      cav: L('Suspenso por falta de recursos; sem resultado medido.', 'Suspended for lack of resources; nothing measured.'), links: [['GitHub', GH + 'AirQuant', 'github']] },
    { art: 'ternary', date: L('Mai 2026', 'May 2026'), name: 'TernaryBoost', tag: null,
      line: L('Encolhi o Phi-2: 5,6 GB para cerca de 450 MB.', 'I shrank Phi-2 from 5.6 GB to about 450 MB.'),
      chips: [L('Ternário', 'Ternary'), 'LoRA', 'Colab T4'], big: { v: '5,6 GB → 450 MB', u: L('Phi-2, com alguma perda', 'Phi-2, with some loss') },
      det: L('Ternarização por linha, 1% de outliers em FP16 e LoRA por destilação; perplexidade (WikiText-2) de 27,39 para 33,31; 47 min numa T4.', 'Per-row ternarization, 1% FP16 outliers and a distilled LoRA; perplexity (WikiText-2) from 27.39 to 33.31; 47 min on a T4.'),
      cav: L('Não é método novo; sem ganho de velocidade; teste pequeno.', 'Not a new method; no speedup; small test.'), links: [['GitHub', GH + 'ternary-boost', 'github']] },
    { art: 'legacy', date: L('desde jun/2026', 'since Jun 2026'), name: L('SASORI legacy (ternário)', 'SASORI legacy (ternary)'), tag: L('legacy', 'legacy'),
      line: L('Fiz uma IA rodar no processador, com pesos simples.', 'I made an AI run on the processor, with simple weights.'),
      chips: [L('Ternário TQ{K}P', 'Ternary TQ{K}P'), 'llama.cpp', 'CPU'], big: { v: '14 tok/s', u: L('Qwen3-30B-A3B (MoE), CPU, 1 execução', 'Qwen3-30B-A3B (MoE), CPU, 1 run') },
      det: L('K planos ternários com escala por grupo e kernel de somas no llama.cpp; HumanEval 0,86 contra 0,88 do original (K=3, N=50).', 'K ternary planes with a per-group scale and an addition kernel in llama.cpp; HumanEval 0.86 against 0.88 for the original (K=3, N=50).'),
      cav: L('Mais pesado que 4 bits; K=2 quebra o raciocínio.', 'Heavier than 4-bit; K=2 breaks reasoning.'),
      links: [['GitHub', GH + 'sasori', 'github'], [L('Reprodução', 'Reproduction'), GH + 'ternary-llm-experiments', 'code']] },
    { art: 'sasori', date: L('Nov 2026', 'Nov 2026'), name: L('SASORI atual (CAN)', 'SASORI current (CAN)'), tag: L('atual', 'current'),
      line: L('Encolhi uma IA de 54 GB para 7 GB.', 'I shrank a 54 GB AI to 7 GB.'),
      chips: [L('Formato CAN', 'CAN format'), 'llama.cpp', 'CPU'], big: { v: '54 → 7 GB', u: L('Qwen3.8-27B, 98,55% do GSM8K', 'Qwen3.8-27B, 98.55% of GSM8K') },
      det: L('2,05 bits por peso; 5,75 tok/s em 4 vCPU, 1,77x o Q4_0. Qwen4-35B-A3B (MoE, 3B ativos): cerca de 12 tok/s num i5 de 15 GB de RAM, usando 8 GB.', '2.05 bits per weight; 5.75 tok/s on 4 vCPU, 1.77x Q4_0. Qwen4-35B-A3B (MoE, 3B active): about 12 tok/s on a 15 GB i5, using 8 GB.'),
      cav: L('1 execução; qualidade medida em emulação na GPU; perde um pouco.', '1 run; quality measured by GPU emulation; loses a little.'),
      links: [['GitHub', GH + 'sasori', 'github'], ['Hugging Face', HF, 'hf']] },
    { art: 'edo', date: L('Dez 2026', 'Dec 2026'), name: 'Edo Tensei', tag: L('tese, hipótese', 'thesis, hypothesis'),
      line: L('Investiguei se uma IA grande tem um núcleo que raciocina.', 'I investigated whether a big AI has a core that reasons.'),
      chips: [L('Modelos condensados', 'Condensed models'), L('Ferramentas', 'Tools'), L('Poda sem retreino', 'Pruning, no retraining')], big: { v: '0,93 e 0,98', u: L('do modelo completo, MoE de 35B', 'of the full model, 35B MoE') },
      det: L('Tese (v1 de 01/12/2026, v2.4 de 08/12/2026): poda de 50% dos neurônios de MLP sem retreino em 4 modelos; o denso de 27B caiu para 0,68 e 0,55.', 'Thesis (v1 of 12/01/2026, v2.4 of 12/08/2026): 50% of MLP neurons pruned without retraining in 4 models; the dense 27B fell to 0.68 and 0.55.'),
      cav: L('Hipótese: 4 modelos, uma máscara, uma semente.', 'Hypothesis: 4 models, one mask, one seed.'),
      links: [[L('Tese', 'Thesis'), 'https://huggingface.co/datasets/FardoX/model-condensation-thesis', 'paper'], ['Hugging Face', HF, 'hf']] }
  ];

  var Z = 'https://doi.org/10.5281/zenodo.';
  var PUBS = [
    { id: '21284451', ic: 'circuit', s: L('IOI no BitNet 1,58 bit', 'IOI circuit in BitNet'), t: 'Reading a Deployed 1.58-bit Language Model with the Standard Toolkit: A Component-Level IOI Circuit Matching Full Precision' },
    { id: '21284507', ic: 'layers', s: L('Quantos planos ternários?', 'How many ternary planes?'), t: 'How Many Ternary Planes Does Reasoning Need? A Capability-Stratified Study of Post-Training K-Trit-Plane Quantization' },
    { id: '21284515', ic: 'trend', s: L('Escala e recuperação', 'Scale and recovery'), t: 'Scale-Dependence of Post-Hoc Ternary Reasoning Recovery: A Multi-Family Study with a Counterexample and an MoE Dissociation' },
    { id: '21284476', ic: 'percent', s: L('O imposto ternário', 'The ternarization tax'), t: 'The Ternarization Tax and Its Curvature Signature: Training Dynamics of From-Scratch Ternary Language Models' },
    { id: '21284542', ic: 'coins', s: L('Onde gastar os bits', 'Where to spend bits'), t: 'Where to Spend the Bits: Causal Importance, Curvature, and the Rugged Allocation Problem for Correcting Ternary LLMs' },
    { id: '21284543', ic: 'bolt', s: L('SASORI sem retreino', 'SASORI, no retraining'), t: 'sasori: No-Retrain Multi-Plane Ternarization for GPU-Free LLM Inference' },
    { id: '21284544', ic: 'network', s: L('Autoencoders esparsos', 'Sparse autoencoders'), t: 'How Faithfully Do Sparse Autoencoders Read a Deployed 1.58-bit LM? Depth-Dependent Feature Absorption' },
    { id: '21284484', ic: 'flask', s: L('Destilação vs 3º plano', 'Distillation vs 3rd plane'), t: 'Distillation Recovers the Post-Training Ternary Reasoning Collapse (but Does Not Beat a Third Trit-Plane)' }
  ];

  var STACK = [
    [L('IA e LLMs', 'AI and LLMs'), 'brain', ['LLMs', 'RAG', L('Agentes', 'Agents'), 'MCP', 'Embeddings', L('Quantização', 'Quantization'), 'llama.cpp', 'PyTorch']],
    [L('Dados', 'Data'), 'db', ['PostgreSQL', 'MySQL', 'Neo4j', 'FAISS']],
    [L('Back-end', 'Back-end'), 'server', ['Python', 'FastAPI', 'Node.js', 'PHP', 'Docker', 'Git']],
    [L('Web e redes', 'Web and networks'), 'globe', ['JavaScript', 'HTML/CSS', 'Cisco CCNA', L('Cibersegurança', 'Cybersecurity')]]
  ];

  /* CV: one place for the two Google Docs links (anyone with the link) */
  var CV = {
    pt: 'https://docs.google.com/document/d/1SKF1zAmz_FrL9mCJCJn4SWhFhSQh0WafR3A06FyXeNk/edit?usp=sharing',
    en: 'https://docs.google.com/document/d/1rIv6w1keWIewMohvjviRav59KpHtPwQ4F1A_Pn19Ucw/edit?usp=sharing'
  };
  /* Book chapter (Lattes/ORCID record: book-chapter, 2025, DOI below). publisher and isbn are unknown: fill in and they appear. */
  var BOOK = {
    title: L('Introdução a Cadeias de Markov na Geração de Textos', 'Introduction to Markov Chains in Text Generation'),
    coll: 'Ciência em Debate', year: '2025', kind: L('capítulo de livro', 'book chapter'),
    doi: '10.29327/cd-dialogos-reflexoes.949463',
    url: 'https://www.even3.com.br/ebook/cd-dialogos-reflexoes/949463-introducao-a-cadeias-de-markov-na-geracao-de-textos/',
    note: L('Selecionado no Data Science Meeting entre campi da Fatec.', 'Selected at the Data Science Meeting among Fatec campuses.'),
    publisher: null,   // a confirmar
    isbn: null         // a confirmar
  };
  /* Videos: one PT and one EN file per video; the player swaps the file when the page language changes. If an EN file is missing, set en: false to fall back to PT with a small note. */
  var VIDEOS = [
    { id: 'historia', t: L('Do Fardo ao SASORI', 'From Fardo to SASORI'), pt: { src: 'media/historia_pt.mp4', poster: 'media/posters/historia_pt.jpg' }, en: { src: 'media/historia_en.mp4', poster: 'media/posters/historia_en.jpg' } },
    { id: 'sasori', t: L('SASORI explicado', 'SASORI explained'), pt: { src: 'media/sasori_pt.mp4', poster: 'media/posters/sasori_pt.jpg' }, en: { src: 'media/sasori_en.mp4', poster: 'media/posters/sasori_en.jpg' } }
  ];
  var sel = -1;

  function chip(c) { return '<i>' + esc(tx(c)) + '</i>'; }
  function render() {
    var box;
    if ((box = $('#aboutList'))) box.innerHTML = ABOUT.map(function (a) { return '<li>' + A.ic(a[0]) + '<span>' + gl(tx(a[1])) + '</span></li>'; }).join('');
    if ((box = $('#cav0'))) box.innerHTML = gl(tx(CAV0));
    if ((box = $('#impGrid'))) box.innerHTML = IMPACT.map(function (m) {
      return '<article class="imp"><span class="impic">' + A.ic(m.ic) + '</span><p class="impt">' + esc(tx(m.t)) + '</p><span class="seal s' + m.seal + '">' + esc(tx(SEAL[m.seal])) + '</span><p class="impc">' + gl(tx(m.cav)) + '</p></article>';
    }).join('');
    if ((box = $('#heroLead'))) box.innerHTML = gl(tx(HERO.lead));
    if ((box = $('#heroAna'))) box.innerHTML = gl(tx(HERO.ana));
    $$('.pblock').forEach(function (b) {
      var d = PR[b.getAttribute('data-p')];
      b.querySelector('.pt').textContent = tx(d.t); b.querySelector('.ps').textContent = tx(d.s); b.querySelector('.pc').innerHTML = gl(tx(d.c));
    });
    if ((box = $('#expList'))) box.innerHTML = EXP.map(function (x) {
      return '<article class="xcard' + (x.now ? ' now' : '') + '"><div class="xic">' + A.ic(x.ic) + '</div><div><time>' + esc(tx(x.when)) + '</time><h3>' + esc(tx(x.org)) + '</h3><p class="role">' + esc(tx(x.role)) + '</p><ul>' +
        x.b.map(function (b) { return '<li>' + (b.u ? '<a href="' + b.u + '" target="_blank" rel="noopener">' + esc(tx(b.t)) + '</a>' : esc(tx(b))) + '</li>'; }).join('') + '</ul></div></article>';
    }).join('');
    if ((box = $('#eduList'))) box.innerHTML = EDU.map(function (x) {
      return '<div class="edu' + (x.done ? ' done' : '') + '">' + A.ic('grad') + '<div><time>' + esc(tx(x.when)) + ' · ' + esc(tx(x.st)) + '</time><h3>' + esc(tx(x.what)) + '</h3><p>' + esc(x.org) + (x.note ? ' · ' + esc(tx(x.note)) : '') + '</p></div></div>';
    }).join('');
    if ((box = $('#langList'))) box.innerHTML = LANGS.map(function (x) {
      var d = ''; for (var i = 0; i < 4; i++) d += '<u' + (i < x[2] ? ' class="on"' : '') + '></u>';
      return '<li><b>' + esc(tx(x[0])) + '</b><span class="dots">' + d + '</span><small>' + esc(tx(x[1])) + '</small></li>';
    }).join('');
    if ((box = $('#strip'))) {
      box.innerHTML = MS.map(function (m, i) {
        var ic = m.ic.charAt(0) === 'f' && m.ic.length === 2 ? A.faceSmall(m.ic.charAt(1)) : A.ic(m.ic);
        return '<button type="button" class="ms' + (i === sel ? ' on' : '') + '" data-i="' + i + '" role="listitem"><span class="msi">' + ic + '</span><time>' + esc(tx(m.d)) + '</time><b>' + esc(tx(m.t)) + '</b></button>';
      }).join('');
      var pn = $('#msPanel'); if (pn) pn.textContent = sel >= 0 ? tx(MS[sel].d) + ' - ' + tx(MS[sel].p) : tx(L('Toque em um marco.', 'Tap a milestone.'));
    }
    if ((box = $('#projGrid'))) {
      box.innerHTML = PROJ.map(function (p) {
        var links = p.links.map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + A.ic(l[2]) + esc(tx(l[0])) + '</a>'; }).join('');
        return '<article class="pcard"><div class="art' + (p.art === 'fardo' ? ' fardo' : '') + '">' + A.art(p.art) + (p.tag && /hip|hyp/.test(tx(p.tag)) ? '<span class="stamp">' + esc(tx(L('HIPÓTESE', 'HYPOTHESIS'))) + '</span>' : '') + '</div>' +
          '<header><time>' + esc(tx(p.date)) + '</time>' + (p.tag ? '<span class="tag">' + esc(tx(p.tag)) + '</span>' : '') + '</header>' +
          '<h3>' + esc(tx(p.name)) + '</h3><p class="pd">' + gl(tx(p.line)) + '</p>' +
          (p.big ? '<div class="key"><span class="kv">' + esc(p.big.v) + '</span><span class="ku">' + gl(tx(p.big.u)) + '</span></div>' : '') +
          '<p class="cav">' + gl(tx(p.cav)) + '</p><div class="tags">' + p.chips.map(chip).join('') + '</div>' +
          '<details class="det"><summary>' + esc(tx(DET)) + '</summary><p>' + gl(tx(p.det)) + '</p></details>' +
          (links ? '<footer>' + links + '</footer>' : '') + '</article>';
      }).join('');
      A.bindFaces(box);
    }
    if ((box = $('#papersArt'))) box.innerHTML = A.art('papers');
    if ((box = $('#pubGrid'))) box.innerHTML = PUBS.map(function (p, n) {
      var tip = p.t + ' · 09/07/2026 · ' + tx(L('sem revisão por pares', 'not peer reviewed'));
      return '<a class="paper" href="' + Z + p.id + '" target="_blank" rel="noopener" title="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span class="pap">' + A.ic(p.ic) + '</span><b>' + esc(tx(p.s)) + '</b><small>09/07/2026</small></a>';
    }).join('');
    if ((box = $('#stackList'))) box.innerHTML = STACK.map(function (g) {
      return '<div class="sg"><h4>' + A.ic(g[1]) + esc(tx(g[0])) + '</h4><div class="tags">' + g[2].map(chip).join('') + '</div></div>';
    }).join('');
    if ((box = $('#bookCard'))) box.innerHTML = '<a class="bookcard" href="' + BOOK.url + '" target="_blank" rel="noopener"><span class="bk">' + A.ic('bookopen') + '</span><div><span class="tag">' + esc(tx(L('Livro', 'Book'))) + '</span><h3>' + esc(tx(BOOK.title)) + '</h3><p>' + esc(tx(BOOK.kind)) + ' · ' + esc(BOOK.coll) + ' · ' + BOOK.year +
      (BOOK.publisher ? ' · ' + esc(BOOK.publisher) : '') + (BOOK.isbn ? ' · ISBN ' + esc(BOOK.isbn) : '') + '</p><p class="bnote">' + esc(tx(BOOK.note)) + ' DOI ' + BOOK.doi + '</p></div></a>';
    $$('.vslot').forEach(function (v) {
      var d = VIDEOS.filter(function (x) { return x.id === v.getAttribute('data-v'); })[0]; if (!d) return;
      var f = d[A.lang] || d.pt, fallback = !d[A.lang];
      var vid = v.querySelector('video');
      if (!vid) {
        v.innerHTML = '<video controls preload="none" playsinline></video><p class="vcap"></p><p class="vnote"></p>';
        vid = v.querySelector('video');
      }
      if (vid.getAttribute('src') !== f.src) { vid.pause(); vid.setAttribute('poster', f.poster); vid.setAttribute('src', f.src); }
      vid.setAttribute('aria-label', tx(d.t));
      v.querySelector('.vcap').textContent = tx(d.t);
      var n = v.querySelector('.vnote'); n.textContent = (fallback && A.lang === 'en') ? 'English version coming soon; this one is in Portuguese.' : ''; n.hidden = !n.textContent;
    });
    $$('[data-cv]').forEach(function (e) { e.setAttribute('href', CV[A.lang]); });
  }
  render();
  A.onLang(render);
  var strip = $('#strip');
  if (strip) strip.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.ms') : null; if (!b) return;
    sel = parseInt(b.dataset.i, 10); render();
    var nb = $('#strip .ms.on'); if (nb && nb.scrollIntoView) nb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: A.STATIC ? 'auto' : 'smooth' });
  });
  A.content = { projects: PROJ.length, pubs: PUBS.length, exp: EXP.length, ms: MS.length };
})();
