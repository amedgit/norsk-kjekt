/* Norsk Kjekt — app (sin dependencias) */
(function () {
  'use strict';

  var COURSE = window.COURSE;
  var LESSONS = COURSE.lessons;
  var DIALOGUES = COURSE.dialogues || [];
  var CHATS = COURSE.chats || [];
  var CORE = COURSE.core || { packs: [], totalTarget: 1000 };
  var BODY = COURSE.body || { zones: [], parts: [], sensations: [], intensities: [], durations: [], phrases: [], scenarios: [], exercises: [] };
  var STORIES = COURSE.stories || { totalTarget: 12, chapters: [] };
  var ROBINSON = COURSE.robinson || { totalTarget: 12, chapters: [] };
  var A0 = COURSE.a0 || null;
  var GRAMMAR = COURSE.grammar || { topics: [] };
  var VERBOS = COURSE.verbos || { themes: [], items: [] };
  var GAMES = COURSE.games || { dagensOrd: { valid: [] } };
  var SNAKK = COURSE.snakk || { scenarios: [] };
  var wordle = null;
  var memoryGame = null;
  var crosswordGame = null;
  var flashSession = null;
  var I18N = window.I18N;
  var t = I18N.t;
  var tp = I18N.tp;
  var app = document.getElementById('app');
  var hudStreak = document.getElementById('hud-streak');
  var hudXp = document.getElementById('hud-xp');

  /* Instalación como app (PWA): guardamos el evento para mostrar los botones. */
  var deferredInstallPrompt = null;
  var installedNow = false;

  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

  function refreshInstallUI() {
    var done = installedNow || isStandalone();
    document.querySelectorAll('[data-install]').forEach(function (btn) {
      btn.hidden = done || !deferredInstallPrompt;
    });
    document.querySelectorAll('[data-install-hint]').forEach(function (hint) {
      hint.hidden = !done && !!deferredInstallPrompt;
      hint.textContent = done ? t('home.appInstalled') : t('home.appManual');
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    refreshInstallUI();
  });
  window.addEventListener('appinstalled', function () {
    installedNow = true;
    deferredInstallPrompt = null;
    refreshInstallUI();
  });

  /* =======================================================
     Estado / persistencia
     ======================================================= */

  var KEY = 'norsk-kjekt-v1';

  function defaults() {
    return { lessons: {}, fun: {}, exams: {}, dialogues: {}, body: {}, core: { known: {}, packs: {} }, stories: { chapters: {} }, robinson: { chapters: {} }, a0: { best: 0, total: 0, at: 0 }, grammar: { topics: {} }, verbos: { known: {}, best: { best: 0, total: 0, at: 0 }, packs: {} }, games: { dagensOrd: { date: '', guesses: [], status: 'playing', played: 0, wins: 0, streak: 0, best: 0, lastWin: '', distribution: [0, 0, 0, 0, 0, 0] }, hukommelse: { easy: { played: 0, bestMoves: 0, bestTime: 0 }, medium: { played: 0, bestMoves: 0, bestTime: 0 }, hard: { played: 0, bestMoves: 0, bestTime: 0 } }, kryssord: { solved: 0 } }, daily: { date: '', xp: 0, goal: 100 }, weekly: { week: '', xp: 0, cards: 0, claimed: {} }, pron: { best: {}, rewarded: {} }, sprint: { stars: {}, best: {}, played: 0, daily: { date: '', best: 0, done: false } }, kort: { custom: [] }, snakk: { best: {}, played: 0 }, frases: { played: 0, correct: 0 }, xp: 0, days: {}, review: [], srs: {}, version: 1 };
  }

  var state = (function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!raw || typeof raw !== 'object') return defaults();
      var d = defaults();
      var lessons = {};
      var fun = {};
      var dialogues = {};
      var srs = {};
      var body = {};
      var core = { known: {}, packs: {} };
      var stories = { chapters: {} };
      var robinson = { chapters: {} };
      var a0 = { best: 0, total: 0, at: 0 };
      var grammar = { topics: {} };
      var verbos = { known: {}, best: { best: 0, total: 0, at: 0 }, packs: {} };
      var games = { dagensOrd: { date: '', guesses: [], status: 'playing', played: 0, wins: 0, streak: 0, best: 0, lastWin: '', distribution: [0, 0, 0, 0, 0, 0] }, hukommelse: { easy: { played: 0, bestMoves: 0, bestTime: 0 }, medium: { played: 0, bestMoves: 0, bestTime: 0 }, hard: { played: 0, bestMoves: 0, bestTime: 0 } }, kryssord: { solved: 0 } };
      Object.keys(raw.lessons || {}).forEach(function (id) {
        var v = raw.lessons[id];
        if (v && typeof v === 'object') {
          lessons[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
        }
      });
      Object.keys(raw.fun || {}).forEach(function (id) {
        var v = raw.fun[id];
        if (v && typeof v === 'object') {
          fun[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
        }
      });
      Object.keys(raw.dialogues || {}).forEach(function (id) {
        var v = raw.dialogues[id];
        if (v && typeof v === 'object') {
          dialogues[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
        }
      });
      if (raw.body && typeof raw.body === 'object') {
        body = { best: Number(raw.body.best) || 0, total: Number(raw.body.total) || 0, at: Number(raw.body.at) || 0 };
      }
      if (raw.core && typeof raw.core === 'object') {
        Object.keys(raw.core.known || {}).forEach(function (id) {
          if (raw.core.known[id]) core.known[id] = true;
        });
        Object.keys(raw.core.packs || {}).forEach(function (id) {
          var v = raw.core.packs[id];
          if (v && typeof v === 'object') core.packs[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
        });
      }
      if (raw.stories && typeof raw.stories === 'object') {
        Object.keys(raw.stories.chapters || {}).forEach(function (id) {
          var v = raw.stories.chapters[id];
          if (v && typeof v === 'object') {
            stories.chapters[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
          }
        });
      }
      if (raw.robinson && typeof raw.robinson === 'object') {
        Object.keys(raw.robinson.chapters || {}).forEach(function (id) {
          var v = raw.robinson.chapters[id];
          if (v && typeof v === 'object') {
            robinson.chapters[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
          }
        });
      }
      if (raw.a0 && typeof raw.a0 === 'object') {
        a0 = { best: Number(raw.a0.best) || 0, total: Number(raw.a0.total) || 0, at: Number(raw.a0.at) || 0 };
      }
      if (raw.grammar && typeof raw.grammar === 'object') {
        Object.keys(raw.grammar.topics || {}).forEach(function (id) {
          var v = raw.grammar.topics[id];
          if (v && typeof v === 'object') {
            grammar.topics[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
          }
        });
      }
      if (raw.verbos && typeof raw.verbos === 'object') {
        Object.keys(raw.verbos.known || {}).forEach(function (id) {
          if (raw.verbos.known[id]) verbos.known[id] = true;
        });
        if (raw.verbos.best && typeof raw.verbos.best === 'object') {
          verbos.best = {
            best: Number(raw.verbos.best.best) || 0,
            total: Number(raw.verbos.best.total) || 0,
            at: Number(raw.verbos.best.at) || 0
          };
        }
        Object.keys(raw.verbos.packs || {}).forEach(function (id) {
          var v = raw.verbos.packs[id];
          if (v && typeof v === 'object') {
            verbos.packs[id] = { best: Number(v.best) || 0, total: Number(v.total) || 0, at: Number(v.at) || 0 };
          }
        });
      }
      if (raw.games && raw.games.dagensOrd && typeof raw.games.dagensOrd === 'object') {
        var gd = raw.games.dagensOrd;
        var dist = Array.isArray(gd.distribution) ? gd.distribution.slice(0, 6).map(function (x) { return Number(x) || 0; }) : [];
        while (dist.length < 6) dist.push(0);
        games.dagensOrd = {
          date: typeof gd.date === 'string' ? gd.date : '',
          guesses: Array.isArray(gd.guesses) ? gd.guesses.filter(function (x) { return typeof x === 'string' && /^[a-zæøå]{5}$/.test(x); }).slice(0, 6) : [],
          status: ['playing', 'won', 'lost'].indexOf(gd.status) > -1 ? gd.status : 'playing',
          played: Number(gd.played) || 0,
          wins: Number(gd.wins) || 0,
          streak: Number(gd.streak) || 0,
          best: Number(gd.best) || 0,
          lastWin: typeof gd.lastWin === 'string' ? gd.lastWin : '',
          distribution: dist
        };
      }
      if (raw.games && raw.games.hukommelse && typeof raw.games.hukommelse === 'object') {
        ['easy', 'medium', 'hard'].forEach(function (lv) {
          var v = raw.games.hukommelse[lv];
          if (v && typeof v === 'object') {
            games.hukommelse[lv] = {
              played: Number(v.played) || 0,
              bestMoves: Number(v.bestMoves) || 0,
              bestTime: Number(v.bestTime) || 0
            };
          }
        });
      }
      if (raw.games && raw.games.kryssord && typeof raw.games.kryssord === 'object') {
        games.kryssord.solved = Number(raw.games.kryssord.solved) || 0;
      }
      Object.keys(raw.srs || {}).forEach(function (sig) {
        var v = raw.srs[sig];
        if (v && typeof v === 'object') {
          srs[sig] = { step: Number(v.step) || 0, due: typeof v.due === 'string' ? v.due : todayKey() };
        }
      });
      return {
        lessons: lessons,
        fun: fun,
        dialogues: dialogues,
        body: body,
        core: core,
        stories: stories,
        robinson: robinson,
        a0: a0,
        grammar: grammar,
        verbos: verbos,
        games: games,
        srs: srs,
        exams: raw.exams && typeof raw.exams === 'object' ? raw.exams : {},
        xp: Number(raw.xp) || 0,
        daily: raw.daily && typeof raw.daily === 'object' ? raw.daily : d.daily,
        weekly: raw.weekly && typeof raw.weekly === 'object' ? raw.weekly : d.weekly,
        pron: raw.pron && typeof raw.pron === 'object' ? raw.pron : d.pron,
        sprint: raw.sprint && typeof raw.sprint === 'object' ? raw.sprint : d.sprint,
        kort: raw.kort && typeof raw.kort === 'object' ? raw.kort : d.kort,
        snakk: raw.snakk && typeof raw.snakk === 'object' ? raw.snakk : d.snakk,
        frases: raw.frases && typeof raw.frases === 'object' ? raw.frases : d.frases,
        days: raw.days && typeof raw.days === 'object' ? raw.days : d.days,
        review: Array.isArray(raw.review) ? raw.review.filter(function (s) { return typeof s === 'string'; }) : d.review,
        version: 1
      };
    } catch (e) {
      return defaults();
    }
  })();

  ensureDaily();
  ensureWeekly();
  ensurePron();
  ensureSprint();
  ensureKort();
  ensureSnakk();
  ensureFrases();
  addGrammarPractice();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ }
  }

  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function markDay() {
    var k = todayKey();
    var v = state.days[k];
    state.days[k] = typeof v === 'number' ? v + 1 : (v ? 2 : 1);
  }

  function ensureDaily() {
    var today = todayKey();
    var goal = state.daily && [50, 100, 150].indexOf(Number(state.daily.goal)) > -1 ? Number(state.daily.goal) : 100;
    if (!state.daily || state.daily.date !== today) {
      state.daily = { date: today, xp: 0, goal: goal };
    } else {
      state.daily.goal = goal;
    }
  }

  function weekKey(d) {
    var x = d ? new Date(d) : new Date();
    var offset = (x.getDay() + 6) % 7;
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - offset);
    return todayKey(x);
  }

  function ensureWeekly() {
    var week = weekKey();
    if (!state.weekly || state.weekly.week !== week) {
      state.weekly = { week: week, xp: 0, cards: 0, claimed: {} };
    } else {
      state.weekly.xp = Number(state.weekly.xp) || 0;
      state.weekly.cards = Number(state.weekly.cards) || 0;
      state.weekly.claimed = state.weekly.claimed && typeof state.weekly.claimed === 'object' ? state.weekly.claimed : {};
    }
  }

  function ensurePron() {
    state.pron = state.pron && typeof state.pron === 'object' ? state.pron : { best: {}, rewarded: {} };
    state.pron.best = state.pron.best && typeof state.pron.best === 'object' ? state.pron.best : {};
    state.pron.rewarded = state.pron.rewarded && typeof state.pron.rewarded === 'object' ? state.pron.rewarded : {};
  }

  function ensureSprint() {
    state.sprint = state.sprint && typeof state.sprint === 'object' ? state.sprint : { stars: {}, best: {}, played: 0, daily: { date: '', best: 0, done: false } };
    state.sprint.stars = state.sprint.stars && typeof state.sprint.stars === 'object' ? state.sprint.stars : {};
    state.sprint.best = state.sprint.best && typeof state.sprint.best === 'object' ? state.sprint.best : {};
    state.sprint.played = Number(state.sprint.played) || 0;
    var today = todayKey();
    if (!state.sprint.daily || state.sprint.daily.date !== today) {
      state.sprint.daily = { date: today, best: 0, done: false };
    }
  }

  function ensureKort() {
    state.kort = state.kort && typeof state.kort === 'object' ? state.kort : { custom: [] };
    state.kort.custom = Array.isArray(state.kort.custom) ? state.kort.custom.filter(function (c) {
      return c && typeof c === 'object' && c.id && c.no && c.es;
    }).map(function (c) {
      return {
        id: String(c.id),
        no: String(c.no),
        es: String(c.es),
        example: typeof c.example === 'string' ? c.example : '',
        createdAt: Number(c.createdAt) || 0
      };
    }) : [];
  }

  function ensureSnakk() {
    state.snakk = state.snakk && typeof state.snakk === 'object' ? state.snakk : { best: {}, played: 0 };
    state.snakk.best = state.snakk.best && typeof state.snakk.best === 'object' ? state.snakk.best : {};
    state.snakk.played = Number(state.snakk.played) || 0;
  }

  function ensureFrases() {
    state.frases = state.frases && typeof state.frases === 'object' ? state.frases : { played: 0, correct: 0 };
    state.frases.played = Number(state.frases.played) || 0;
    state.frases.correct = Number(state.frases.correct) || 0;
  }

  function addXp(n) {
    ensureDaily();
    ensureWeekly();
    state.xp += Number(n) || 0;
    state.daily.xp += Number(n) || 0;
    state.weekly.xp += Number(n) || 0;
  }

  function grantBonusXp(n) {
    ensureDaily();
    state.xp += Number(n) || 0;
    state.daily.xp += Number(n) || 0;
  }

  function currentStreak() {
    var d = new Date();
    if (!state.days[todayKey(d)]) d.setDate(d.getDate() - 1);
    var n = 0;
    while (state.days[todayKey(d)]) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function refreshHud() {
    hudStreak.textContent = currentStreak();
    hudXp.textContent = state.xp;
  }

  var SRS_DAYS = [1, 3, 7, 15, 30];

  function addDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return todayKey(d);
  }

  function srsEntry(sig) {
    if (!state.srs[sig]) state.srs[sig] = { step: 0, due: todayKey() };
    return state.srs[sig];
  }

  function addReview(sig) {
    var e = srsEntry(sig);
    e.step = 0;
    e.due = todayKey();
    if (state.review.indexOf(sig) === -1) state.review.push(sig);
  }

  function removeReview(sig) {
    var i = state.review.indexOf(sig);
    if (i > -1) state.review.splice(i, 1);
    delete state.srs[sig];
  }

  /* Acierto en el repaso: programa la próxima vuelta (1, 3, 7, 15, 30 días). */
  function srsPass(sig) {
    var e = srsEntry(sig);
    var days = SRS_DAYS[Math.min(e.step, SRS_DAYS.length - 1)];
    e.step = Math.min(e.step + 1, SRS_DAYS.length - 1);
    e.due = addDays(days);
    var i = state.review.indexOf(sig);
    if (i > -1) state.review.splice(i, 1);
  }

  function srsFail(sig) {
    var e = srsEntry(sig);
    e.step = 0;
    e.due = todayKey();
    if (state.review.indexOf(sig) === -1) state.review.push(sig);
  }

  /* =======================================================
     Utilidades
     ======================================================= */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(s) {
    return String(s)
      .toLowerCase()
      .replace(/[.,!?;:«»"“”'’]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function say(text, cls) {
    return '<button class="say ' + (cls || '') + '" data-say="' + esc(text) + '" ' +
      'aria-label="' + esc(t('say.listenNo')) + '" title="' + esc(t('say.title')) + '">🔊</button>';
  }
  function saySeq(first, second) {
    return '<button class="say" data-say-seq="' + esc(first + '|||' + second) + '" ' +
      'aria-label="' + esc(t('say.listenNo')) + '" title="' + esc(t('say.title')) + '">🔊</button>';
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shuffleDifferent(arr) {
    if (arr.length < 3) return shuffle(arr);
    var target = arr.join('|');
    var out = shuffle(arr);
    var tries = 0;
    while (out.join('|') === target && tries < 12) {
      out = shuffle(arr);
      tries++;
    }
    return out;
  }

  /* Reparte las respuestas correctas entre A/B/C/D para que no se concentren
     siempre en la misma letra. Cada item debe ser un MCQ con options/answer. */
  function balanceAnswerPositions(items) {
    var mcq = items.filter(function (it) {
      return it && Array.isArray(it.options) && it.options.length > 1 && typeof it.answer === 'number';
    });
    if (!mcq.length) return items;
    var size = Math.min(4, Math.max.apply(null, mcq.map(function (it) { return it.options.length; })));
    var targets = [];
    mcq.forEach(function (_, i) { targets.push(i % size); });
    targets = shuffle(targets);
    mcq.forEach(function (item, i) {
      var target = targets[i] % item.options.length;
      if (target === item.answer) return;
      item.options = item.options.slice();
      var tmp = item.options[item.answer];
      item.options[item.answer] = item.options[target];
      item.options[target] = tmp;
      item.answer = target;
    });
    return items;
  }

  function preview(item) {
    if (item.type === 'gap') return item.sentence.replace('___', '____');
    if (item.type === 'order') return t('preview.order') + item.words.join(' ');
    if (item.type === 'cloze') return item.prompt || t('preview.cloze');
    if (item.type === 'listen') return t('preview.listen') + (item.audio || '');
    if (item.type === 'transform') return t('preview.transform') + item.source;
    if (item.type === 'match') return tp('preview.match', item.pairs.length);
    if (item.type === 'odd') return t('preview.odd') + item.prompt;
    if (item.type === 'fix') return t('preview.fix') + item.sentence;
    if (item.type === 'memory') return tp('preview.memory', item.pairs.length);
    return item.prompt;
  }

  function fillBlanks(text, answers) {
    var out = text;
    for (var i = 0; i < answers.length; i++) out = out.replace('___', answers[i]);
    return out;
  }

  /* =======================================================
     Motor de ejercicios
     ======================================================= */

  function runExercises(mount, items, opts) {
    opts = opts || {};
    var list = items.slice();
    var idx = 0;
    var correct = 0;
    var results = [];
    var locked = false;
    var streak = 0;
    var bestStreak = 0;

    function header() {
      var dots = list.map(function (_, k) {
        var cls = 'dot';
        if (results[k] === true) cls += ' ok';
        else if (results[k] === false) cls += ' bad';
        else if (k === idx) cls += ' now';
        return '<span class="' + cls + '"></span>';
      }).join('');
      return '<div class="ex-top"><span class="ex-label">' + esc(opts.label || t('ex.practice')) + '</span>' +
        '<span class="ex-count">' + Math.min(idx + 1, list.length) + ' / ' + list.length +
        (opts.challenge ? '<span class="ex-streak" id="ex-streak">🔥 ' + streak + '</span>' : '') + '</span></div>' +
        '<div class="dots">' + dots + '</div>';
    }

    function showFeedback(ok, item, solution, audioOverride) {
      results[idx] = ok;
      if (ok) {
        correct++;
        if (opts.challenge) { streak++; if (streak > bestStreak) bestStreak = streak; }
      } else {
        streak = 0;
      }
      var streakEl = mount.querySelector('#ex-streak');
      if (streakEl) streakEl.textContent = '🔥 ' + streak;
      var fb = mount.querySelector('#fb');
      var next = mount.querySelector('#next');
      if (!fb) return;
      var audioText = audioOverride !== undefined
        ? audioOverride
        : (item.type === 'mcq' ? (item.audio || '') : solution);
      fb.className = 'feedback show ' + (ok ? 'ok' : 'bad');
      fb.innerHTML =
        '<div class="head">' + (ok ? t('ex.correct') : t('ex.almost')) + '</div>' +
        (item.explain ? '<div>' + esc(item.explain) + '</div>' : '') +
        '<div class="answer-line">' + (audioText ? say(audioText) + ' ' : '') + esc(solution) + '</div>' +
        (item.es ? '<div class="trad">' + esc(item.es) + '</div>' : '');
      if (next) {
        next.hidden = false;
        next.textContent = idx + 1 === list.length ? t('ex.seeResult') : t('ex.next');
      }
      locked = true;
    }

    function answersOf(item) {
      if (Array.isArray(item.answers)) return item.answers;
      if (item.answer != null) return [item.answer];
      if (item.type === 'listen' && item.audio) return [item.audio];
      return [];
    }

    function matches(item, value) {
      return answersOf(item).some(function (a) { return norm(a) === norm(value); });
    }

    function canonical(item) {
      var list = answersOf(item);
      var first = list[0];
      return Array.isArray(first) ? (first[0] || '') : (first || '');
    }

    function blankWidth(item, i) {
      var list = Array.isArray(item.answers) ? item.answers : [item.answer];
      var a = list[i];
      var s = Array.isArray(a) ? (a[0] || '') : (a || '');
      return Math.max(5, Math.min(18, String(s).length + 2));
    }

    function clozeSolution(item) {
      return fillBlanks(String(item.text || ''), item.answers.map(function (a) {
        return Array.isArray(a) ? (a[0] || '') : (a || '');
      }));
    }

    /* ---- cloze: varios huecos en un texto ---- */
    function buildCloze(item) {
      var parts = String(item.text || '').split('___');
      var gaps = parts.length - 1;
      var html = '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultCloze')) + '</p>' +
        '<p class="cloze-text">';
      for (var i = 0; i < parts.length; i++) {
        html += esc(parts[i]);
        if (i < gaps) {
          html += '<input class="blank-input cloze-input" data-gap="' + i + '" type="text" ' +
            'autocomplete="off" autocapitalize="off" spellcheck="false" ' +
            'style="width:' + blankWidth(item, i) + 'ch" placeholder="…" ' +
            'aria-label="' + esc(t('ex.gap', { n: i + 1 })) + '">';
        }
      }
      html += '</p>';
      if (item.bank) {
        html += '<div class="bank" id="bank">' + item.bank.map(function (w) {
          return '<button class="word" data-w="' + esc(w) + '">' + esc(w) + '</button>';
        }).join('') + '</div>';
      }
      return html + '<div class="actions"><button class="btn primary" id="check">' + esc(t('ex.check')) + '</button></div>';
    }

    /* ---- listen: dictado ---- */
    function buildListen(item) {
      var w = Math.max(14, Math.min(46, (item.audio || '').length + 2));
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultListen')) + '</p>' +
        '<div class="listen-box">' +
        '<button class="btn primary" id="play" data-say="' + esc(item.audio) + '">' + esc(t('ex.listen')) + '</button>' +
        '<span class="ex-hint">' + esc(item.hint || t('ex.defaultListenHint')) + '</span>' +
        '</div>' +
        '<input class="listen-input" id="gap" type="text" autocomplete="off" autocapitalize="off" ' +
        'spellcheck="false" placeholder="' + esc(t('ex.writeWhatYouHear')) + '" aria-label="' + esc(t('ex.dictation')) + '" ' +
        'style="max-width:' + w + 'ch">' +
        '<div class="actions"><button class="btn primary" id="check">' + esc(t('ex.check')) + '</button></div>';
    }

    /* ---- transform: reescribir una frase ---- */
    function buildTransform(item) {
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultTransform')) + '</p>' +
        '<div class="source">' + (item.noAudio ? '' : say(item.source)) + '<span>' + esc(item.source) + '</span></div>' +
        (item.hint ? '<p class="ex-hint">' + esc(item.hint) + '</p>' : '') +
        '<input class="transform-input" id="gap" type="text" autocomplete="off" autocapitalize="off" ' +
        'spellcheck="false" placeholder="' + esc(t('ex.writeYourSentence')) + '" aria-label="' + esc(t('ex.answer')) + '">' +
        '<div class="actions"><button class="btn primary" id="check">' + esc(t('ex.check')) + '</button></div>';
    }

    /* ---- match: emparejar dos columnas ---- */
    function matchColumn(item, side) {
      var list = shuffle(item.pairs.map(function (pair, i) {
        return { text: side === 'a' ? pair.a : pair.b, key: i };
      }));
      return '<div class="m-col">' + list.map(function (x) {
        var withAudio = side === 'a' || item.sayB;
        return '<div class="m-cell">' +
          '<button class="m-item" data-side="' + side + '" data-key="' + x.key + '">' +
          esc(x.text) + '</button>' +
          (withAudio ? say(x.text) : '') +
          '</div>';
      }).join('') + '</div>';
    }

    function buildMatch(item) {
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultMatch')) + '</p>' +
        '<div class="match" id="match">' + matchColumn(item, 'a') + matchColumn(item, 'b') + '</div>' +
        '<p class="ex-hint" id="match-hint">' + esc(t('ex.matchHint')) + '</p>';
    }

    /* ---- odd: la palabra que no encaja ---- */
    function buildOdd(item) {
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultOdd')) + '</p>' +
        '<div class="options">' + item.options.map(function (o, i) {
          return '<button class="opt" data-odd="' + i + '"><span class="key">' +
            'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        '<p class="ex-hint">' + esc(t('ex.oddHint')) + '</p>';
    }

    /* ---- fix: encontrar la palabra equivocada ---- */
    function buildFix(item) {
      var tokens = String(item.sentence).split(' ');
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultFix')) + '</p>' +
        '<p class="fix-sentence">' + tokens.map(function (t, i) {
          return '<button class="fix-word" data-token="' + i + '">' + esc(t) + '</button>';
        }).join(' ') + '</p>' +
        '<p class="ex-hint" id="fix-hint">' + esc(t('ex.fixHint')) + '</p>';
    }

    /* ---- memory: parejas ocultas ---- */
    function buildMemory(item) {
      var cards = shuffle(item.pairs.reduce(function (acc, pair, i) {
        acc.push({ key: i, side: 'a', text: pair.a });
        acc.push({ key: i, side: 'b', text: pair.b });
        return acc;
      }, []));
      return '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultMemory')) + '</p>' +
        '<p class="ex-hint" id="memory-hint">' + esc(t('ex.memoryHint')) + '</p>' +
        '<div class="memory-grid' + (cards.length === 6 ? ' six' : '') + '" id="memory">' + cards.map(function (c, i) {
          return '<button class="mem-card" data-key="' + c.key + '" data-i="' + i + '" ' +
            'aria-label="' + esc(t('ex.cardN', { n: i + 1 })) + '">' +
            '<span class="mem-face mem-back">🇳🇴</span>' +
            '<span class="mem-face mem-front">' + esc(c.text) + '</span></button>';
        }).join('') + '</div>';
    }

    function draw() {
      locked = false;
      if (window.TTS) window.TTS.stop();
      var item = list[idx];
      var body = '';

      if (item.type === 'mcq') {
        body =
          '<p class="ex-prompt">' + esc(item.prompt) + '</p>' +
          '<div class="options">' + item.options.map(function (o, i) {
            return '<button class="opt" data-opt="' + i + '"><span class="key">' +
              'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>';
          }).join('') + '</div>';
      } else if (item.type === 'gap') {
        var parts = item.sentence.split('___');
        var width = Math.max(6, Math.min(18, (item.answers[0] || '').length + 3));
        body =
          '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultGap')) + '</p>' +
          '<p class="sentence">' + esc(parts[0]) +
          '<input class="blank-input" id="gap" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
          'style="width:' + width + 'ch" placeholder="…" aria-label="' + esc(t('ex.missingWord')) + '">' +
          esc(parts[1] || '') + '</p>' +
          (item.bank ? '<div class="bank" id="bank">' + item.bank.map(function (w) {
            return '<button class="word" data-w="' + esc(w) + '">' + esc(w) + '</button>';
          }).join('') + '</div>' : '') +
          '<div class="actions"><button class="btn primary" id="check">' + esc(t('ex.check')) + '</button></div>';
      } else if (item.type === 'cloze') {
        body = buildCloze(item);
      } else if (item.type === 'listen') {
        body = buildListen(item);
      } else if (item.type === 'transform') {
        body = buildTransform(item);
      } else if (item.type === 'match') {
        body = buildMatch(item);
      } else if (item.type === 'odd') {
        body = buildOdd(item);
      } else if (item.type === 'fix') {
        body = buildFix(item);
      } else if (item.type === 'memory') {
        body = buildMemory(item);
      } else {
        body =
          '<p class="ex-prompt">' + esc(item.prompt || t('ex.defaultOrder')) + '</p>' +
          '<p class="ex-hint">' + esc(t('ex.orderHint')) + '</p>' +
          '<div class="order-answer" id="ans"><span class="placeholder">' + esc(t('ex.yourSentence')) + '</span></div>' +
          '<div class="bank" id="bank"></div>' +
          '<div class="actions">' +
          '<button class="btn ghost small" id="reset">' + esc(t('ex.clear')) + '</button>' +
          '<button class="btn primary" id="check">' + esc(t('ex.check')) + '</button></div>';
      }

      mount.innerHTML =
        '<div class="exercise">' + header() + body +
        '<div class="feedback" id="fb" aria-live="polite"></div>' +
        '<div class="actions"><button class="btn primary" id="next" hidden>' + esc(t('ex.next')) + '</button></div>' +
        '</div>';

      var nextBtn = mount.querySelector('#next');
      nextBtn.addEventListener('click', function () {
        idx++;
        if (idx < list.length) draw();
        else showResult();
      });

      if (item.type === 'mcq') bindMcq(item);
      else if (item.type === 'gap') bindGap(item);
      else if (item.type === 'cloze') bindCloze(item);
      else if (item.type === 'listen') bindListen(item);
      else if (item.type === 'transform') bindTransform(item);
      else if (item.type === 'match') bindMatch(item);
      else if (item.type === 'odd') bindOdd(item);
      else if (item.type === 'fix') bindFix(item);
      else if (item.type === 'memory') bindMemory(item);
      else bindOrder(item);
    }

    /* ---- opción múltiple ---- */
    function bindMcq(item) {
      var buttons = Array.prototype.slice.call(mount.querySelectorAll('[data-opt]'));
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked) return;
          var chosen = Number(btn.dataset.opt);
          var ok = chosen === item.answer;
          buttons.forEach(function (b) {
            var i = Number(b.dataset.opt);
            b.disabled = true;
            if (i === item.answer) b.classList.add('correct');
            else if (i === chosen) b.classList.add('wrong');
          });
          showFeedback(ok, item, item.options[item.answer]);
        });
      });
    }

    /* ---- hueco ---- */
    function bindGap(item) {
      var input = mount.querySelector('#gap');
      var check = mount.querySelector('#check');
      var bank = mount.querySelector('#bank');

      if (bank) {
        bank.addEventListener('click', function (e) {
          var w = e.target.closest('[data-w]');
          if (!w || locked) return;
          input.value = w.dataset.w;
          input.focus();
        });
      }

      function go() {
        if (locked || !input) return;
        var val = input.value.trim();
        if (!val) { input.focus(); return; }
        var ok = item.answers.some(function (a) { return norm(a) === norm(val); });
        input.classList.add(ok ? 'ok' : 'bad');
        input.readOnly = true;
        if (check) check.disabled = true;
        if (bank) {
          Array.prototype.forEach.call(bank.querySelectorAll('.word'), function (b) { b.classList.add('used'); });
        }
        showFeedback(ok, item, item.sentence.replace('___', item.answers[0]));
      }

      if (check) check.addEventListener('click', go);
      if (input) {
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); go(); }
        });
        input.focus();
      }
    }

    /* ---- ordenar ---- */
    function bindOrder(item) {
      var chosen = [];
      var pool = shuffleDifferent(item.words).map(function (w, i) { return { w: w, id: i }; });
      var ansEl = mount.querySelector('#ans');
      var bankEl = mount.querySelector('#bank');

      function paint() {
        ansEl.innerHTML = chosen.length
          ? chosen.map(function (t) {
            return '<button class="word" data-rm="' + t.id + '">' + esc(t.w) + '</button>';
          }).join('')
          : '<span class="placeholder">' + esc(t('ex.yourSentence')) + '</span>';
        ansEl.classList.toggle('filled', chosen.length > 0);

        bankEl.innerHTML = pool.map(function (t) {
          var used = chosen.some(function (c) { return c.id === t.id; });
          return '<button class="word ' + (used ? 'used' : '') + '" data-add="' + t.id + '">' + esc(t.w) + '</button>';
        }).join('');
      }

      ansEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-rm]');
        if (!b || locked) return;
        chosen = chosen.filter(function (c) { return String(c.id) !== b.dataset.rm; });
        paint();
      });

      bankEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-add]');
        if (!b || locked) return;
        var t = pool.find(function (p) { return String(p.id) === b.dataset.add; });
        if (!t) return;
        chosen.push(t);
        paint();
      });

      mount.querySelector('#reset').addEventListener('click', function () {
        if (locked) return;
        chosen = [];
        paint();
      });

      mount.querySelector('#check').addEventListener('click', function () {
        if (locked || !chosen.length) return;
        var built = chosen.map(function (c) { return c.w; }).join(' ');
        var ok = norm(built) === norm(item.words.join(' '));
        mount.querySelector('#check').disabled = true;
        showFeedback(ok, item, item.words.join(' '));
      });

      paint();
    }

    /* ---- cloze: varios huecos ---- */
    function bindCloze(item) {
      var inputs = Array.prototype.slice.call(mount.querySelectorAll('.cloze-input'));
      var check = mount.querySelector('#check');
      var bank = mount.querySelector('#bank');
      var active = 0;

      inputs.forEach(function (inp, i) {
        inp.addEventListener('focus', function () { active = i; });
        inp.addEventListener('click', function () { active = i; });
      });

      if (bank) {
        bank.addEventListener('click', function (e) {
          var w = e.target.closest('[data-w]');
          if (!w || locked) return;
          var target = active;
          if (!inputs[target] || inputs[target].value.trim()) {
            target = -1;
            inputs.forEach(function (inp, i) {
              if (target < 0 && !inp.value.trim() && !inp.readOnly) target = i;
            });
          }
          if (target < 0) return;
          inputs[target].value = w.dataset.w;
          active = target;
          inputs[target].focus();
        });
      }

      function go() {
        if (locked) return;
        var empty = -1;
        inputs.forEach(function (inp, i) {
          if (!inp.value.trim() && empty < 0) empty = i;
        });
        if (empty > -1) {
          inputs[empty].focus();
          inputs[empty].classList.add('bad');
          setTimeout(function () { inputs[empty].classList.remove('bad'); }, 900);
          return;
        }

        var ok = true;
        inputs.forEach(function (inp, i) {
          var expected = item.answers[i];
          var good = Array.isArray(expected)
            ? expected.some(function (a) { return norm(a) === norm(inp.value); })
            : norm(expected) === norm(inp.value);
          inp.classList.add(good ? 'ok' : 'bad');
          inp.readOnly = true;
          if (!good) ok = false;
        });

        if (check) check.disabled = true;
        if (bank) {
          Array.prototype.forEach.call(bank.querySelectorAll('.word'), function (b) { b.disabled = true; });
        }
        showFeedback(ok, item, clozeSolution(item));
      }

      if (check) check.addEventListener('click', go);
      inputs.forEach(function (inp) {
        inp.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); go(); }
        });
      });
      if (inputs[0]) inputs[0].focus();
    }

    /* ---- listen: dictado ---- */
    function bindListen(item) {
      var input = mount.querySelector('#gap');
      var check = mount.querySelector('#check');

      function replay() {
        if (window.TTS) window.TTS.speak(item.audio);
      }

      /* El botón #play lleva data-say, así que el manejador global lo
         reproduce y le pone la clase .playing. */

      /* Intento de reproducción automática; si el navegador la bloquea,
         el botón «Escuchar» sigue ahí. */
      setTimeout(function () {
        if (!locked && mount.querySelector('#play')) replay();
      }, 280);

      function go() {
        if (locked || !input) return;
        var val = input.value.trim();
        if (!val) { input.focus(); return; }
        var ok = matches(item, val);
        input.classList.add(ok ? 'ok' : 'bad');
        input.readOnly = true;
        if (check) check.disabled = true;
        showFeedback(ok, item, item.audio || canonical(item));
      }

      if (check) check.addEventListener('click', go);
      if (input) {
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); go(); }
        });
        input.focus();
      }
    }

    /* ---- transform: reescribir ---- */
    function bindTransform(item) {
      var input = mount.querySelector('#gap');
      var check = mount.querySelector('#check');

      function go() {
        if (locked || !input) return;
        var val = input.value.trim();
        if (!val) { input.focus(); return; }
        var ok = matches(item, val);
        input.classList.add(ok ? 'ok' : 'bad');
        input.readOnly = true;
        if (check) check.disabled = true;
        showFeedback(ok, item, canonical(item));
      }

      if (check) check.addEventListener('click', go);
      if (input) {
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); go(); }
        });
        input.focus();
      }
    }

    /* ---- match: emparejar columnas ---- */
    function bindMatch(item) {
      var hint = mount.querySelector('#match-hint');
      var sel = null;
      var mistakes = 0;
      var matched = 0;
      var left = Array.prototype.slice.call(mount.querySelectorAll('[data-side="a"]'));
      var right = Array.prototype.slice.call(mount.querySelectorAll('[data-side="b"]'));

      function clearSel() {
        if (sel) sel.classList.remove('sel');
        sel = null;
      }

      function finish() {
        var ok = mistakes === 0;
        var solution = item.pairs.map(function (p) { return p.a + ' = ' + p.b; }).join(' · ');
        if (hint) hint.textContent = t('ex.complete');
        showFeedback(ok, item, solution, '');
      }

      left.forEach(function (el) {
        el.addEventListener('click', function () {
          if (locked || el.classList.contains('done')) return;
          clearSel();
          sel = el;
          el.classList.add('sel');
          if (hint) hint.textContent = t('ex.choosePair');
        });
      });

      right.forEach(function (el) {
        el.addEventListener('click', function () {
          if (locked || el.classList.contains('done')) return;
          if (!sel) {
            if (hint) hint.textContent = t('ex.chooseFirst');
            return;
          }
          var a = sel;
          if (a.dataset.key === el.dataset.key) {
            a.classList.add('done');
            a.disabled = true;
            el.classList.add('done');
            el.disabled = true;
            matched++;
            clearSel();
            if (matched === item.pairs.length) {
              finish();
            } else if (hint) {
              hint.textContent = tp('ex.remaining', item.pairs.length - matched);
            }
            return;
          }

          mistakes++;
          [a, el].forEach(function (x) {
            x.classList.add('wrong');
            setTimeout(function () { x.classList.remove('wrong'); }, 550);
          });
          clearSel();
          if (hint) hint.textContent = t('ex.tryAgain');
        });
      });
    }

    /* ---- odd: la palabra que no encaja ---- */
    function bindOdd(item) {
      var buttons = Array.prototype.slice.call(mount.querySelectorAll('[data-odd]'));
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked) return;
          var chosen = Number(btn.dataset.odd);
          var ok = chosen === item.answer;
          buttons.forEach(function (b) {
            var i = Number(b.dataset.odd);
            b.disabled = true;
            if (i === item.answer) b.classList.add('correct');
            else if (i === chosen) b.classList.add('wrong');
          });
          showFeedback(ok, item, item.options[item.answer]);
        });
      });
    }

    /* ---- fix: encontrar el error ---- */
    function bindFix(item) {
      var tokens = Array.prototype.slice.call(mount.querySelectorAll('[data-token]'));
      var hint = mount.querySelector('#fix-hint');
      tokens.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (locked) return;
          var i = Number(btn.dataset.token);
          var ok = i === item.wrong;
          tokens.forEach(function (b) { b.disabled = true; });
          if (ok) {
            btn.classList.add('correct');
            if (hint) hint.textContent = t('ex.fixFound');
          } else {
            btn.classList.add('wrong');
            var real = tokens[item.wrong];
            if (real) real.classList.add('correct');
            if (hint) hint.textContent = t('ex.fixOther');
          }
          showFeedback(ok, item, item.correct);
        });
      });
    }

    /* ---- memory: parejas ---- */
    function bindMemory(item) {
      var cards = Array.prototype.slice.call(mount.querySelectorAll('.mem-card'));
      var hint = mount.querySelector('#memory-hint');
      var first = null;
      var busy = false;
      var matched = 0;
      var mistakes = 0;

      function finish() {
        var ok = mistakes === 0;
        var solution = item.pairs.map(function (p) { return p.a + ' = ' + p.b; }).join(' · ');
        if (hint) hint.textContent = mistakes === 0 ? t('ex.memoryPerfect') : tp('ex.memoryDone', mistakes);
        showFeedback(ok, item, solution, '');
      }

      cards.forEach(function (card) {
        card.addEventListener('click', function () {
          if (busy || card.classList.contains('done') || card.classList.contains('flip')) return;
          card.classList.add('flip');
          card.disabled = true;
          card.setAttribute('aria-label', t('ex.cardUp', { text: card.querySelector('.mem-front').textContent }));

          if (!first) {
            first = card;
            if (hint) hint.textContent = t('ex.findPair');
            return;
          }

          busy = true;
          var a = first;
          var b = card;
          if (a.dataset.key === b.dataset.key) {
            a.classList.add('done');
            b.classList.add('done');
            matched++;
            if (window.TTS) {
              var pair = item.pairs[Number(b.dataset.key)];
              if (pair) window.TTS.speak(pair.a);
            }
            first = null;
            busy = false;
            if (matched === item.pairs.length) {
              finish();
            } else if (hint) {
              hint.textContent = tp('ex.remainingPairs', item.pairs.length - matched);
            }
            return;
          }

          mistakes++;
          [a, b].forEach(function (x) {
            x.classList.add('wrong');
            setTimeout(function () { x.classList.remove('wrong'); }, 500);
          });
          if (hint) hint.textContent = t('ex.tryAgain');
          setTimeout(function () {
            [a, b].forEach(function (x) {
              x.classList.remove('flip');
              x.classList.remove('wrong');
              x.disabled = false;
              x.setAttribute('aria-label', t('ex.cardDown'));
            });
            first = null;
            busy = false;
          }, 720);
        });
      });
    }

    /* ---- resultado ---- */
    function showResult() {
      var total = list.length;
      var pct = total ? Math.round((correct / total) * 100) : 0;
      var msg = pct === 100
        ? t('result.perfect')
        : pct >= 80
          ? t('result.great')
          : pct >= 50
            ? t('result.ok')
            : t('result.low');

      var failed = [];
      list.forEach(function (_, k) { if (results[k] !== true) failed.push(k); });

      mount.innerHTML =
        '<div class="result">' +
        '<div class="score">' + correct + '<small>/' + total + '</small></div>' +
        (opts.challenge && bestStreak > 1
          ? '<div class="result-streak">🔥 ' + esc(t('grammar.streakResult', { n: bestStreak })) + '</div>'
          : '') +
        '<p>' + esc(msg) + '</p>' +
        (failed.length
          ? '<div class="failed-list">' + failed.map(function (k) {
            return '<div class="item"><b>' + (k + 1) + '</b><span>' + esc(preview(list[k])) + '</span></div>';
          }).join('') + '</div>'
          : '') +
        '<div class="actions">' +
        '<button class="btn primary" data-act="again">' + esc(t('result.again')) + '</button>' +
        (failed.length ? '<button class="btn ghost" data-act="failed">' + esc(t('result.reviewN', { n: failed.length })) + '</button>' : '') +
        (opts.onExit ? '<button class="btn ghost" data-act="exit">' + esc(opts.exitLabel || t('result.continue')) + '</button>' : '') +
        '</div></div>';

      mount.querySelector('[data-act="again"]').addEventListener('click', function () { start(list); });
      var fb = mount.querySelector('[data-act="failed"]');
      if (fb) {
        fb.addEventListener('click', function () {
          start(failed.map(function (k) { return list[k]; }));
        });
      }
      var ex = mount.querySelector('[data-act="exit"]');
      if (ex) ex.addEventListener('click', opts.onExit);

      if (opts.onDone) {
        opts.onDone({
          correct: correct,
          total: total,
          failed: failed.map(function (k) { return list[k]; })
        });
      }
    }

    function start(newList) {
      list = newList.slice();
      idx = 0;
      correct = 0;
      results = [];
      streak = 0;
      bestStreak = 0;
      draw();
    }

    start(list);
  }

  /* =======================================================
     Vistas
     ======================================================= */

  function completedCount() {
    return LESSONS.filter(function (l) { return state.lessons[l.id]; }).length;
  }

  function nextLesson() {
    return LESSONS.find(function (l) { return !state.lessons[l.id]; }) || LESSONS[0];
  }

  function allVocab() {
    var out = [];
    LESSONS.forEach(function (l) {
      l.vocab.forEach(function (v) { out.push({ no: v.no, es: v.es, lesson: l }); });
    });
    return out;
  }

  function wordOfDay() {
    var arr = allVocab();
    var d = new Date();
    var day = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
    return arr[day % arr.length];
  }

  function lessonCard(l) {
    var st = state.lessons[l.id];
    var img = l.image || ('assets/img/lessons/' + l.id + '.svg');
    return '<a class="lesson-card" href="#/leksjon/' + l.id + '">' +
      '<div class="thumb"><img src="' + esc(img) + '" alt="" width="800" height="500" loading="lazy" decoding="async"></div>' +
      '<div class="top"><span class="emoji">' + l.emoji + '</span>' +
      '<span class="num">' + esc(t('lesson.cardNum', { n: l.num })) + ' · ' + l.level + '</span></div>' +
      '<h3>' + esc(l.title) + '</h3>' +
      '<p class="sub">' + esc(l.subtitle) + '</p>' +
      '<div class="foot">' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('lesson.new')) + '</span>') +
      '<span class="chip plain">' + esc(tp('lesson.exercises', l.exercises.length)) + '</span>' +
      '</div></a>';
  }

  function levelSection(title, sub, levels) {
    var list = LESSONS.filter(function (l) { return levels.indexOf(l.level) > -1; });
    if (!list.length) return '';
    return '<h2 class="section-title">' + title + ' <span>' + sub + '</span></h2>' +
      '<div class="grid">' + list.map(lessonCard).join('') + '</div>';
  }

  /* =======================================================
     Samtaler: conversaciones cotidianas
     ======================================================= */

  function dialogueExerciseCount() {
    return DIALOGUES.reduce(function (n, d) { return n + d.exercises.length; }, 0);
  }

  function dialogueCompletedCount() {
    return DIALOGUES.filter(function (d) { return state.dialogues[d.id]; }).length;
  }

  function dialogueCard(d) {
    var st = state.dialogues[d.id];
    var img = d.image || ('assets/img/dialogues/' + d.id + '.svg');
    return '<a class="lesson-card dialogue-card" href="#/samtale/' + d.id + '">' +
      '<div class="thumb"><img src="' + esc(img) + '" alt="" width="800" height="500" loading="lazy" decoding="async"></div>' +
      '<div class="top"><span class="emoji">' + d.emoji + '</span>' +
      '<span class="num">' + esc(t('dlg.cardNum', { level: d.level })) + '</span></div>' +
      '<h3>' + esc(d.title) + '</h3>' +
      '<p class="sub">' + esc(d.subtitle) + '</p>' +
      '<div class="foot">' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('lesson.new')) + '</span>') +
      '<span class="chip plain">' + esc(tp('dlg.lines', d.lines.length)) + '</span>' +
      '<span class="chip plain">' + esc(tp('lesson.exercises', d.exercises.length)) + '</span>' +
      '</div></a>';
  }

  function dialogueLevelSection(title, sub, levels) {
    var list = DIALOGUES.filter(function (d) { return levels.indexOf(d.level) > -1; });
    if (!list.length) return '';
    return '<h2 class="section-title">' + title + ' <span>' + sub + '</span></h2>' +
      '<div class="grid">' + list.map(dialogueCard).join('') + '</div>';
  }

  /* =======================================================
     Historien: Lucía i Oslo
     ======================================================= */

  function storyLive() {
    return STORIES.chapters.filter(function (ch) { return !ch.soon; });
  }

  function storyExerciseCount() {
    return storyLive().reduce(function (n, ch) { return n + ch.exercises.length; }, 0);
  }

  function storyCompletedCount() {
    return storyLive().filter(function (ch) { return state.stories.chapters[ch.id]; }).length;
  }

  function storyById(id) {
    return STORIES.chapters.find(function (ch) { return ch.id === id; }) || null;
  }

  function storyCard(ch) {
    if (ch.soon) {
      return '<div class="story-card soon">' +
        '<div class="story-card-top"><span class="story-emoji">' + ch.emoji + '</span>' +
        '<span class="story-num">' + esc(t('story.chapter', { n: ch.num })) + '</span></div>' +
        '<h3>' + esc(ch.title) + '</h3>' +
        '<p class="sub">' + esc(t('story.soon')) + '</p>' +
        '<div class="foot"><span class="chip plain">' + esc(ch.level) + '</span></div></div>';
    }
    var st = state.stories.chapters[ch.id];
    return '<a class="story-card" href="#/historien/' + ch.id + '">' +
      '<div class="story-card-top"><span class="story-emoji">' + ch.emoji + '</span>' +
      '<span class="story-num">' + esc(t('story.chapter', { n: ch.num })) + '</span></div>' +
      '<h3>' + esc(ch.title) + '</h3>' +
      '<p class="sub">' + esc(ch.subtitle) + '</p>' +
      '<p class="story-place">📍 ' + esc(ch.place) + '</p>' +
      '<div class="foot">' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('story.new')) + '</span>') +
      '<span class="chip plain">' + esc(tp('story.paragraphs', ch.paragraphs.length)) + '</span>' +
      '<span class="chip plain">' + esc(tp('lesson.exercises', ch.exercises.length)) + '</span>' +
      '</div></a>';
  }

  function renderStories() {
    var live = storyLive();
    var done = storyCompletedCount();
    var next = live.find(function (ch) { return !state.stories.chapters[ch.id]; }) || live[0];

    app.innerHTML =
      '<section class="colo-intro story-intro">' +
      '  <span class="eyebrow">' + esc(t('story.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('story.title')) + '</h1>' +
      '  <p>' + esc(t('story.intro', { n: live.length, total: STORIES.totalTarget })) + '</p>' +
      '  <div class="story-progress"><span>' + esc(t('story.progress', { done: done, total: live.length })) + '</span>' +
      '    <span class="meter"><i style="width:' + (live.length ? Math.round((done / live.length) * 100) : 0) + '%"></i></span></div>' +
      '  <div class="fun-banner-actions story-actions">' +
      '    <a class="btn primary" href="#/historien/' + next.id + '">' + esc(t('story.continue', { title: next.title })) + '</a>' +
      '  </div>' +
      '</section>' +
      '<h2 class="section-title">' + esc(t('story.chaptersTitle')) + ' <span>' + esc(t('story.roadmap', { n: live.length, total: STORIES.totalTarget })) + '</span></h2>' +
      '<div class="story-grid">' + STORIES.chapters.map(storyCard).join('') + '</div>' +
      '<section class="card story-note"><div class="tip">📖 <b>' + esc(t('story.noteTitle')) + ':</b> ' + esc(t('story.note')) + '</div></section>' +
      '<section class="card robinson-teaser">' +
      '  <div><span class="eyebrow">' + esc(t('robinson.eyebrow')) + '</span>' +
      '  <h2>' + esc(t('robinson.teaserTitle')) + '</h2>' +
      '  <p>' + esc(t('robinson.teaserText')) + '</p></div>' +
      '  <a class="btn primary" href="#/robinson">' + esc(t('robinson.teaserLink')) + ' →</a>' +
      '</section>';
  }

  function renderStory(ch) {
    if (!ch || ch.soon) { renderStories(); return; }
    var st = state.stories.chapters[ch.id];
    var live = storyLive();
    var pos = live.indexOf(ch);
    var prev = pos > 0 ? live[pos - 1] : null;
    var next = pos > -1 && pos < live.length - 1 ? live[pos + 1] : null;
    var words = ch.paragraphs.reduce(function (n, p) { return n + p.no.split(/\s+/).length; }, 0);
    var minutes = Math.max(1, Math.round(words / 90));
    var seq = ch.paragraphs.map(function (p) { return p.no; }).join('|||');

    app.innerHTML =
      '<div class="crumbs"><a href="#/historien">' + esc(t('story.crumb')) + '</a> <span>›</span> <span>' + esc(ch.title) + '</span></div>' +

      '<header class="lesson-head story-head">' +
      '  <div class="lesson-copy">' +
      '    <div class="kicker"><span class="emoji">' + ch.emoji + '</span>' +
      '      <span class="chip">' + esc(t('story.chapter', { n: ch.num })) + '</span>' +
      '      <span class="chip plain">' + esc(ch.level) + '</span>' +
      '      <span class="chip plain">' + esc(tp('story.paragraphs', ch.paragraphs.length)) + '</span>' +
      '      <span class="chip plain">' + esc(tp('lesson.exercises', ch.exercises.length)) + '</span></div>' +
      '    <h1>' + esc(ch.title) + '</h1>' +
      '    <p class="lead">' + esc(ch.subtitle) + '</p>' +
      '    <p class="story-intro-text">' + esc(ch.intro) + '</p>' +
      '    <p class="story-meta">📍 ' + esc(ch.place) + ' · ' + esc(t('story.readTime', { n: minutes })) + '</p>' +
      '    <div class="places">' + ch.places.map(function (p) { return '<span class="place-chip">' + esc(p) + '</span>'; }).join('') + '</div>' +
      '    <div class="fun-banner-actions story-actions">' +
      '      <button class="btn primary" type="button" data-say-seq="' + esc(seq) + '">🔊 ' + esc(t('story.listenAll')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="story-hero" aria-hidden="true"><span>' + ch.emoji + '</span><b>Lucía</b><small>Oslo</small></div>' +
      '</header>' +

      '<section class="card">' +
      '  <div class="story-toolbar"><h2>' + esc(t('story.text')) + '</h2></div>' +
      '  <div class="story-text">' + ch.paragraphs.map(function (p, i) {
        return '<div class="story-para">' +
          '<div class="sp-no">' + say(p.no) + '<span>' + esc(p.no) + '</span></div>' +
          '<div class="story-es" id="story-tr-' + i + '" hidden>' + esc(p.es) + '</div>' +
          '<button class="story-tr-btn" type="button" data-story-tr="' + i + '" aria-expanded="false" aria-controls="story-tr-' + i + '">' +
          esc(t('story.showTranslation')) + '</button>' +
          '</div>';
      }).join('') + '</div>' +
      '</section>' +

      '<section class="card"><h2>' + esc(t('story.vocab')) + '</h2><div class="vocab story-vocab">' +
      ch.vocab.map(function (v) {
        return '<div class="row">' + say(v.no) +
          '<span class="txt"><span class="w">' + esc(v.no) + '</span>' +
          '<span class="t">' + esc(v.es) + '</span>' +
          (v.forms ? '<span class="story-forms">' + esc(v.forms) + '</span>' : '') +
          '</span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('story.grammar')) + '</h2>' +
      '<h3 class="story-grammar-title">' + esc(ch.grammar.title) + '</h3>' +
      '<p class="story-grammar-text">' + esc(ch.grammar.es) + '</p>' +
      '<div class="phrases story-examples">' + ch.grammar.examples.map(function (g) {
        return '<div class="phrase">' + say(g.no) +
          '<span class="txt"><span class="no">' + esc(g.no) + '</span>' +
          '<span class="es">' + esc(g.es) + '</span></span></div>';
      }).join('') + '</div></section>' +

      '<section class="card" id="story-practice"><h2>' + esc(t('story.practice')) + '</h2><div id="story-ex-mount"></div></section>' +

      '<nav class="story-nav">' +
      (prev ? '<a class="btn ghost" href="#/historien/' + prev.id + '">← ' + esc(t('story.prev', { title: prev.title })) + '</a>' : '<span></span>') +
      '<a class="btn ghost" href="#/historien">' + esc(t('story.all')) + '</a>' +
      (next ? '<a class="btn ghost" href="#/historien/' + next.id + '">' + esc(t('story.next', { title: next.title })) + ' →</a>'
        : '<span class="story-more">' + esc(t('story.moreSoon')) + '</span>') +
      '</nav>';

    app.querySelectorAll('[data-story-tr]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = btn.getAttribute('data-story-tr');
        var tr = document.getElementById('story-tr-' + i);
        if (!tr) return;
        var show = btn.getAttribute('aria-expanded') !== 'true';
        tr.hidden = !show;
        btn.setAttribute('aria-expanded', show ? 'true' : 'false');
        btn.textContent = show ? t('story.hideTranslation') : t('story.showTranslation');
      });
    });

    var mount = document.getElementById('story-ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-story-ex">' + esc(t('story.start', { n: ch.exercises.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('story.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-story-ex').addEventListener('click', function () {
      document.getElementById('story-practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, ch.exercises, {
        label: t('story.label', { title: ch.title }),
        onDone: function (res) {
          var prevSt = state.stories.chapters[ch.id];
          state.stories.chapters[ch.id] = {
            best: Math.max(prevSt ? prevSt.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();

          var failedItems = res.failed;
          ch.exercises.forEach(function (item, i) {
            var sig = 'story#' + ch.id + '#' + i;
            if (failedItems.indexOf(item) > -1) addReview(sig);
            else removeReview(sig);
          });

          save();
          refreshHud();

          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* =======================================================
     Robinson Crusoe: clásicos adaptados
     ======================================================= */

  function robinsonLive() {
    return ROBINSON.chapters.filter(function (ch) { return !ch.soon; });
  }

  function robinsonById(id) {
    return ROBINSON.chapters.find(function (ch) { return ch.id === id; }) || null;
  }

  function robinsonCompletedCount() {
    return robinsonLive().filter(function (ch) { return state.robinson.chapters[ch.id]; }).length;
  }

  function robinsonCard(ch) {
    if (ch.soon) {
      return '<div class="story-card robinson-card soon">' +
        '<div class="story-card-top"><span class="story-emoji">' + ch.emoji + '</span>' +
        '<span class="story-num">' + esc(t('story.chapter', { n: ch.num })) + '</span></div>' +
        '<h3>' + esc(ch.title) + '</h3>' +
        '<p class="sub">' + esc(t('story.soon')) + '</p>' +
        '<div class="foot"><span class="chip plain">' + esc(ch.level) + '</span></div></div>';
    }
    var st = state.robinson.chapters[ch.id];
    return '<a class="story-card robinson-card" href="#/robinson/' + ch.id + '">' +
      '<div class="story-card-top"><span class="story-emoji">' + ch.emoji + '</span>' +
      '<span class="story-num">' + esc(t('story.chapter', { n: ch.num })) + '</span></div>' +
      '<h3>' + esc(ch.title) + '</h3>' +
      '<p class="sub">' + esc(ch.subtitle) + '</p>' +
      '<p class="story-place">📍 ' + esc(ch.place) + '</p>' +
      '<div class="foot">' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('story.new')) + '</span>') +
      '<span class="chip plain">' + esc(tp('story.paragraphs', ch.paragraphs.length)) + '</span>' +
      '<span class="chip plain">' + esc(tp('lesson.exercises', ch.exercises.length)) + '</span>' +
      '</div></a>';
  }

  function renderRobinson() {
    var live = robinsonLive();
    var done = robinsonCompletedCount();
    var next = live.find(function (ch) { return !state.robinson.chapters[ch.id]; }) || live[0];

    app.innerHTML =
      '<section class="colo-intro robinson-intro">' +
      '  <span class="eyebrow">' + esc(t('robinson.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('robinson.title')) + '</h1>' +
      '  <p>' + esc(t('robinson.intro')) + '</p>' +
      '  <div class="story-progress"><span>' + esc(t('robinson.progress', { done: done, total: live.length })) + '</span>' +
      '    <span class="meter"><i style="width:' + (live.length ? Math.round((done / live.length) * 100) : 0) + '%"></i></span></div>' +
      '  <div class="fun-banner-actions story-actions">' +
      '    <a class="btn primary" href="#/robinson/' + next.id + '">' + esc(t('robinson.continue', { title: next.title })) + '</a>' +
      '  </div>' +
      '</section>' +
      '<h2 class="section-title">' + esc(t('robinson.chaptersTitle')) + ' <span>' + esc(t('robinson.roadmap', { n: live.length, total: ROBINSON.totalTarget })) + '</span></h2>' +
      '<div class="story-grid">' + ROBINSON.chapters.map(robinsonCard).join('') + '</div>' +
      '<section class="card story-note"><div class="tip">📖 <b>' + esc(t('robinson.noteTitle')) + ':</b> ' + esc(t('robinson.note')) + '</div></section>';
  }

  function mountRobinsonScene(ch) {
    var stage = document.getElementById('scene-stage');
    var fallback = document.getElementById('scene-fallback');
    if (!stage) return;
    if (!window.WebGLRenderingContext) {
      if (fallback) fallback.hidden = false;
      return;
    }
    var url = new URL('assets/js/robinson3d.js', document.baseURI).href;
    var timer = setTimeout(function () {
      if (fallback) fallback.hidden = false;
    }, 7000);
    import(url).then(function (mod) {
      clearTimeout(timer);
      if (!document.body.contains(stage)) return;
      if (fallback) fallback.hidden = true;
      window.__robinson3d = mod.mount(stage, {
        sceneId: ch.scene.id || 'york',
        hotspots: ch.scene.hotspots,
        speak: function (text) { if (window.TTS) window.TTS.speak(text); },
        taskText: function (done, total) { return t('robinson.sceneTask', { done: done, total: total }); },
        doneText: t('robinson.sceneDone'),
        hint: t('robinson.sceneHint'),
        reduceMotion: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        onProgress: function (done, total) {
          var el = document.getElementById('scene-count');
          if (el) el.textContent = t('robinson.sceneTask', { done: done, total: total });
        }
      });
    }).catch(function () {
      clearTimeout(timer);
      if (fallback) fallback.hidden = false;
    });
  }

  function renderRobinsonChapter(ch) {
    if (!ch || ch.soon) { renderRobinson(); return; }
    var st = state.robinson.chapters[ch.id];
    var live = robinsonLive();
    var pos = live.indexOf(ch);
    var prev = pos > 0 ? live[pos - 1] : null;
    var next = pos > -1 && pos < live.length - 1 ? live[pos + 1] : null;
    var words = ch.paragraphs.reduce(function (n, p) { return n + p.no.split(/\s+/).length; }, 0);
    var minutes = Math.max(1, Math.round(words / 90));
    var seq = ch.paragraphs.map(function (p) { return p.no; }).join('|||');

    app.innerHTML =
      '<div class="crumbs"><a href="#/robinson">' + esc(t('robinson.crumb')) + '</a> <span>›</span> <span>' + esc(ch.title) + '</span></div>' +

      '<header class="lesson-head story-head robinson-head">' +
      '  <div class="lesson-copy">' +
      '    <div class="kicker"><span class="emoji">' + ch.emoji + '</span>' +
      '      <span class="chip">' + esc(t('story.chapter', { n: ch.num })) + '</span>' +
      '      <span class="chip plain">' + esc(ch.level) + '</span>' +
      '      <span class="chip plain">' + esc(tp('story.paragraphs', ch.paragraphs.length)) + '</span>' +
      '      <span class="chip plain">' + esc(tp('lesson.exercises', ch.exercises.length)) + '</span></div>' +
      '    <h1>' + esc(ch.title) + '</h1>' +
      '    <p class="lead">' + esc(ch.subtitle) + '</p>' +
      '    <p class="story-intro-text">' + esc(ch.intro) + '</p>' +
      '    <p class="story-meta">📍 ' + esc(ch.place) + ' · ' + esc(t('story.readTime', { n: minutes })) + '</p>' +
      '    <div class="places">' + ch.places.map(function (p) { return '<span class="place-chip">' + esc(p) + '</span>'; }).join('') + '</div>' +
      '    <div class="fun-banner-actions story-actions">' +
      '      <button class="btn primary" type="button" data-say-seq="' + esc(seq) + '">🔊 ' + esc(t('story.listenAll')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="story-hero robinson-hero" aria-hidden="true"><span>' + ch.emoji + '</span><b>Robinson</b><small>' + esc(ch.scene.title) + '</small></div>' +
      '</header>' +

      '<section class="card scene-card">' +
      '  <div class="scene-head">' +
      '    <div><span class="eyebrow">' + esc(t('robinson.sceneLabel')) + '</span>' +
      '    <h2>' + esc(ch.scene.title) + '</h2>' +
      '    <p class="muted">' + esc(ch.scene.intro) + '</p></div>' +
      '    <span class="scene-count" id="scene-count">' + esc(t('robinson.sceneTask', { done: 0, total: ch.scene.hotspots.length })) + '</span>' +
      '  </div>' +
      '  <div class="scene-stage" id="scene-stage">' +
      '    <div class="scene-fallback" id="scene-fallback" hidden>' +
      '      <p>' + esc(t('robinson.sceneFallback')) + '</p>' +
      '      <div class="scene-fallback-words">' + ch.scene.hotspots.map(function (h) {
        return '<button type="button" class="scene-word" data-say="' + esc(h.no) + '"><b dir="ltr">' + esc(h.no) + '</b><span>' + esc(h.es) + '</span></button>';
      }).join('') + '</div>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      '<section class="card">' +
      '  <div class="story-toolbar"><h2>' + esc(t('story.text')) + '</h2></div>' +
      '  <div class="story-text">' + ch.paragraphs.map(function (p, i) {
        var art = p.image
          ? '<figure class="para-art"><img src="' + esc(p.image) + '" alt="' + esc(p.imageAlt || '') + '" width="600" height="400" loading="lazy" decoding="async"></figure>'
          : '';
        return '<div class="story-para' + (p.image ? ' has-art' : '') + '">' +
          '<div class="sp-no">' + say(p.no) + '<span>' + esc(p.no) + '</span></div>' +
          art +
          '<div class="story-es" id="story-tr-' + i + '" hidden>' + esc(p.es) + '</div>' +
          '<button class="story-tr-btn" type="button" data-story-tr="' + i + '" aria-expanded="false" aria-controls="story-tr-' + i + '">' +
          esc(t('story.showTranslation')) + '</button>' +
          '</div>';
      }).join('') + '</div>' +
      '</section>' +

      '<section class="card"><h2>' + esc(t('story.vocab')) + '</h2><div class="vocab story-vocab">' +
      ch.vocab.map(function (v) {
        return '<div class="row">' + say(v.no) +
          '<span class="txt"><span class="w">' + esc(v.no) + '</span>' +
          '<span class="t">' + esc(v.es) + '</span>' +
          (v.forms ? '<span class="story-forms">' + esc(v.forms) + '</span>' : '') +
          '</span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('story.grammar')) + '</h2>' +
      '<h3 class="story-grammar-title">' + esc(ch.grammar.title) + '</h3>' +
      '<p class="story-grammar-text">' + esc(ch.grammar.es) + '</p>' +
      '<div class="phrases story-examples">' + ch.grammar.examples.map(function (g) {
        return '<div class="phrase">' + say(g.no) +
          '<span class="txt"><span class="no">' + esc(g.no) + '</span>' +
          '<span class="es">' + esc(g.es) + '</span></span></div>';
      }).join('') + '</div></section>' +

      '<section class="card" id="story-practice"><h2>' + esc(t('story.practice')) + '</h2><div id="story-ex-mount"></div></section>' +

      '<nav class="story-nav">' +
      (prev ? '<a class="btn ghost" href="#/robinson/' + prev.id + '">← ' + esc(t('story.prev', { title: prev.title })) + '</a>' : '<span></span>') +
      '<a class="btn ghost" href="#/robinson">' + esc(t('story.all')) + '</a>' +
      (next ? '<a class="btn ghost" href="#/robinson/' + next.id + '">' + esc(t('story.next', { title: next.title })) + ' →</a>'
        : '<span class="story-more">' + esc(t('story.moreSoon')) + '</span>') +
      '</nav>';

    app.querySelectorAll('[data-story-tr]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = btn.getAttribute('data-story-tr');
        var tr = document.getElementById('story-tr-' + i);
        if (!tr) return;
        var show = btn.getAttribute('aria-expanded') !== 'true';
        tr.hidden = !show;
        btn.setAttribute('aria-expanded', show ? 'true' : 'false');
        btn.textContent = show ? t('story.hideTranslation') : t('story.showTranslation');
      });
    });

    mountRobinsonScene(ch);

    var mount = document.getElementById('story-ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-story-ex">' + esc(t('story.start', { n: ch.exercises.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('story.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-story-ex').addEventListener('click', function () {
      document.getElementById('story-practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, ch.exercises, {
        label: t('story.label', { title: ch.title }),
        onDone: function (res) {
          var prevSt = state.robinson.chapters[ch.id];
          state.robinson.chapters[ch.id] = {
            best: Math.max(prevSt ? prevSt.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();

          var failedItems = res.failed;
          ch.exercises.forEach(function (item, i) {
            var sig = 'robinson#' + ch.id + '#' + i;
            if (failedItems.indexOf(item) > -1) addReview(sig);
            else removeReview(sig);
          });

          save();
          refreshHud();

          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* =======================================================
     A0: empezar desde cero
     ======================================================= */

  function renderA0() {
    if (!A0) { renderHome(); return; }
    var st = state.a0;

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>A0</span></div>' +

      '<section class="colo-intro a0-intro">' +
      '  <span class="eyebrow">' + esc(t('a0.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('a0.title')) + '</h1>' +
      '  <p class="lead">' + esc(A0.subtitle) + '</p>' +
      '  <p class="a0-intro-text">' + esc(A0.intro) + '</p>' +
      '  <div class="kicker a0-kicker">' +
      '    <span class="chip">' + esc(t('a0.letters', { n: A0.alphabet.length })) + '</span>' +
      '    <span class="chip plain">' + esc(t('a0.vowelCount', { n: A0.vowels.length })) + '</span>' +
      '    <span class="chip plain">' + esc(tp('lesson.exercises', A0.exercises.length)) + '</span>' +
      '  </div>' +
      '</section>' +

      '<div class="a0-language">' + A0.language.map(function (x) {
        return '<div class="a0-language-card"><h2>' + esc(x.title) + '</h2><p>' + esc(x.text) + '</p></div>';
      }).join('') + '</div>' +

      '<section class="card a0-card"><h2>' + esc(t('a0.alphabetTitle')) + '</h2>' +
      '<p class="a0-note">' + esc(t('a0.alphabetIntro')) + '</p>' +
      '<div class="a0-alphabet">' + A0.alphabet.map(function (x) {
        return '<div class="a0-letter">' +
          '<span class="a0-char">' + esc(x.letter) + '</span>' +
          '<span class="a0-word">' + esc(x.word) + '</span>' +
          '<span class="a0-es">' + esc(x.es) + '</span>' +
          say(x.word) +
          '</div>';
      }).join('') + '</div></section>' +

      '<section class="card a0-card"><h2>' + esc(t('a0.vowelsTitle')) + '</h2>' +
      '<p class="a0-note">' + esc(t('a0.vowelsIntro')) + '</p>' +
      '<div class="a0-vowels">' + A0.vowels.map(function (v) {
        return '<div class="a0-vowel">' +
          '<span class="a0-vchar">' + esc(v.letter) + '</span>' +
          '<div class="a0-vbody"><b>' + esc(v.sound) + '</b>' +
          '<span class="a0-example">' + esc(v.example) + ' · ' + esc(v.exampleEs) + ' ' + say(v.example) + '</span>' +
          '<span class="a0-vnote">' + esc(v.note) + '</span></div>' +
          '</div>';
      }).join('') + '</div>' +
      '<h3 class="a0-subtitle">' + esc(t('a0.pairsTitle')) + '</h3>' +
      '<div class="a0-pairs">' + A0.pairs.map(function (p) {
        return '<div class="a0-pair">' +
          '<div><span class="a0-pair-label">' + esc(t('a0.long')) + '</span><b>' + esc(p.long) + '</b> ' + say(p.long) + '<small>' + esc(p.longEs) + '</small></div>' +
          '<div><span class="a0-pair-label">' + esc(t('a0.short')) + '</span><b>' + esc(p.short) + '</b> ' + say(p.short) + '<small>' + esc(p.shortEs) + '</small></div>' +
          '<p>' + esc(p.note) + '</p>' +
          '</div>';
      }).join('') + '</div></section>' +

      '<section class="card a0-card"><h2>' + esc(t('a0.consonantsTitle')) + '</h2>' +
      '<div class="a0-rules">' + A0.consonants.map(function (c) {
        return '<div class="a0-rule"><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p>' +
          '<div class="a0-rule-examples">' + c.examples.map(function (e) {
            return '<span>' + say(e.no) + '<b>' + esc(e.no) + '</b> <small>' + esc(e.es) + '</small></span>';
          }).join('') + '</div></div>';
      }).join('') + '</div></section>' +

      '<section class="card a0-card"><h2>' + esc(t('a0.phrasesTitle')) + '</h2>' +
      '<p class="a0-note">' + esc(t('a0.phrasesIntro')) + '</p>' +
      '<div class="phrases a0-phrases">' + A0.phrases.map(function (p) {
        return '<div class="phrase">' + say(p.no) +
          '<span class="txt"><span class="no">' + esc(p.no) + '</span>' +
          '<span class="es">' + esc(p.es) + '</span></span></div>';
      }).join('') + '</div></section>' +

      '<section class="card a0-card" id="a0-practice"><h2>' + esc(t('a0.practice')) + '</h2>' +
      '<div id="a0-ex-mount"></div></section>' +

      '<div class="a0-next"><a class="btn primary" href="#/leksjon/1">' + esc(t('a0.nextLesson')) + '</a></div>';

    var mount = document.getElementById('a0-ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-a0-ex">' + esc(t('a0.start', { n: A0.exercises.length })) + '</button>' +
      (st && st.total ? '<span class="ex-hint">' + esc(t('a0.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-a0-ex').addEventListener('click', function () {
      document.getElementById('a0-practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, A0.exercises, {
        label: t('a0.label'),
        onDone: function (res) {
          state.a0 = {
            best: Math.max(st ? st.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();
          var failedItems = res.failed;
          A0.exercises.forEach(function (item, i) {
            var sig = 'a0#' + i;
            if (failedItems.indexOf(item) > -1) addReview(sig);
            else removeReview(sig);
          });
          save();
          refreshHud();
          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* =======================================================
     Verbos esenciales
     ======================================================= */

  var verbosQuery = '';
  var verbosTheme = 'all';
  var verbosScope = 'all';

  var VERB_THEME_EMOJI = {
    basic: '🔑',
    modal: '🧩',
    movement: '🚶',
    communication: '💬',
    daily: '🏠',
    work: '💼',
    feelings: '❤️',
    thought: '💭',
    change: '🔄',
    body: '🫀'
  };

  function verbsForScope(scope) {
    return scope === 'all'
      ? VERBOS.items
      : VERBOS.items.filter(function (v) { return v.theme === scope; });
  }

  function verbKnownCount(list) {
    return list.filter(function (v) { return state.verbos.known[v.id]; }).length;
  }

  function verbosList() {
    var q = verbosQuery.trim().toLowerCase();
    return verbsForScope(verbosScope).filter(function (v) {
      if (verbosScope === 'all' && verbosTheme !== 'all' && v.theme !== verbosTheme) return false;
      if (!q) return true;
      return (v.inf + ' ' + v.es).toLowerCase().indexOf(q) > -1;
    });
  }

  function verbosListHTML(items) {
    var list = items || verbosList();
    if (!list.length) return '<p class="muted">' + esc(t('verbos.noResults')) + '</p>';
    return list.map(function (v) {
      var known = state.verbos.known[v.id];
      function form(label, value) {
        return '<div class="verb-form"><span>' + esc(label) + '</span><b dir="ltr">' + esc(value) + '</b>' +
          (value && value !== '—' ? say(value) : '') + '</div>';
      }
      return '<article class="verb-card' + (known ? ' known' : '') + '" data-verb-card="' + v.id + '">' +
        '<div class="verb-head"><div><h3><span dir="ltr">' + esc(v.inf) + '</span> ' + say(v.inf) + '</h3>' +
        '<p class="verb-es">' + esc(v.es) + '</p></div>' +
        '<div class="verb-tags"><span class="chip plain">' + esc(v.level) + '</span>' +
        '<span class="chip ' + (v.irregular ? 'done' : 'plain') + '">' + esc(t(v.irregular ? 'verbos.irregular' : 'verbos.regular')) + '</span></div></div>' +
        '<div class="verb-forms">' +
        form(t('verbos.present'), v.present) +
        form(t('verbos.past'), v.past) +
        form(t('verbos.perfect'), v.perfect) +
        form(t('verbos.imperative'), v.imperative) +
        '</div>' +
        '<div class="verb-example">' + say(v.example) + '<span dir="ltr">' + esc(v.example) + '</span>' +
        '<small>' + esc(v.exampleEs) + '</small></div>' +
        '<button class="verb-know' + (known ? ' on' : '') + '" type="button" data-verb-know="' + v.id + '">' +
        (known ? '✓ ' + esc(t('verbos.known')) : esc(t('verbos.know'))) + '</button>' +
        '</article>';
    }).join('');
  }

  function verbQuiz(scope) {
    var pool = shuffle(verbsForScope(scope || 'all')).slice(0, 10);
    return pool.map(function (v, i) {
      if (i % 2 === 0) {
        var seen = {};
        seen[v.es] = true;
        var others = [];
        shuffle(VERBOS.items).forEach(function (x) {
          if (others.length < 3 && !seen[x.es]) {
            seen[x.es] = true;
            others.push(x.es);
          }
        });
        var mOpts = shuffle([v.es].concat(others));
        return {
          type: 'mcq',
          prompt: t('verbos.quizMeaning', { inf: v.inf }),
          options: mOpts,
          answer: mOpts.indexOf(v.es),
          audio: v.inf,
          es: v.exampleEs
        };
      }
      var forms = [
        { key: 'present', label: t('verbos.present'), value: v.present },
        { key: 'past', label: t('verbos.past'), value: v.past },
        { key: 'perfect', label: t('verbos.perfect'), value: v.perfect }
      ];
      var picked = forms[Math.floor(Math.random() * forms.length)];
      var fOpts = shuffle([v.present, v.past, v.perfect, v.inf]);
      return {
        type: 'mcq',
        prompt: t('verbos.quizForm', { form: picked.label, inf: v.inf }),
        options: fOpts,
        answer: fOpts.indexOf(picked.value),
        audio: picked.value,
        es: v.exampleEs
      };
    });
  }

  function paintVerbos() {
    var mount = document.getElementById('verbos-list');
    if (mount) mount.innerHTML = verbosListHTML();
    var count = document.getElementById('verbos-count');
    if (count) {
      var base = verbsForScope(verbosScope);
      var known = verbKnownCount(base);
      count.textContent = t(verbosScope === 'all' ? 'verbos.learned' : 'verbos.packProgress', {
        done: known,
        total: base.length
      });
      var meter = document.getElementById('verbos-meter');
      if (meter) meter.style.width = (base.length ? Math.round((known / base.length) * 100) : 0) + '%';
    }
  }

  function startVerbTest(mount, scope) {
    var all = scope === 'all';
    var previous = all ? state.verbos.best : (state.verbos.packs[scope] || { best: 0, total: 0, at: 0 });
    runExercises(mount, verbQuiz(scope), {
      label: t('verbos.testLabel') + (all ? '' : ' · ' + t('verbos.theme.' + scope)),
      onDone: function (res) {
        var result = {
          best: Math.max(previous ? previous.best : 0, res.correct),
          total: res.total,
          at: Date.now()
        };
        if (all) state.verbos.best = result;
        else state.verbos.packs[scope] = result;
        addXp(res.correct * 10);
        markDay();
        save();
        refreshHud();
        var box = mount.querySelector('.result');
        if (box) {
          box.insertAdjacentHTML('beforeend',
            '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          var again = document.createElement('button');
          again.type = 'button';
          again.className = 'btn ghost';
          again.textContent = t('verbos.testAgain');
          again.addEventListener('click', function () { startVerbTest(mount, scope); });
          box.appendChild(again);
        }
      }
    });
  }

  function verbPackCard(theme) {
    var list = verbsForScope(theme);
    var known = verbKnownCount(list);
    var pct = list.length ? Math.round((known / list.length) * 100) : 0;
    var best = state.verbos.packs[theme];
    return '<a class="verb-pack-card" href="#/verbos/' + theme + '">' +
      '<div class="verb-pack-top"><span class="verb-pack-emoji">' + (VERB_THEME_EMOJI[theme] || '📚') + '</span>' +
      '<span class="chip plain">' + esc(t('verbos.packCount', { n: list.length })) + '</span></div>' +
      '<h3>' + esc(t('verbos.theme.' + theme)) + '</h3>' +
      '<p class="verb-pack-ex">' + list.slice(0, 3).map(function (v) { return v.inf; }).join(' · ') + '</p>' +
      '<div class="verb-pack-meter"><span class="meter"><i style="width:' + pct + '%"></i></span>' +
      '<small>' + known + '/' + list.length + '</small></div>' +
      '<div class="verb-pack-foot">' +
      (best ? '<span class="chip done">✓ ' + best.best + '/' + best.total + '</span>' : '<span class="chip">' + esc(t('verbos.packOpen')) + '</span>') +
      '</div></a>';
  }

  function verbosTestSection(scope) {
    var best = scope === 'all' ? state.verbos.best : state.verbos.packs[scope];
    var title = scope === 'all' ? t('verbos.testTitle') : t('verbos.packTestTitle');
    var text = scope === 'all' ? t('verbos.testText') : t('verbos.packTestText');
    var start = scope === 'all' ? t('verbos.testStart') : t('verbos.packTestStart');
    var bestKey = scope === 'all' ? 'verbos.testBest' : 'verbos.packBest';
    return '<section class="card verbos-test">' +
      '<div><h2>' + esc(title) + '</h2><p class="muted">' + esc(text) + '</p></div>' +
      '<div id="verbos-test-mount">' +
      '<div class="actions"><button class="btn primary" id="start-verb-test" type="button">' + esc(start) + '</button>' +
      (best && best.total ? '<span class="ex-hint">' + esc(t(bestKey, { best: best.best, total: best.total })) + '</span>' : '') +
      '</div></div></section>';
  }

  function bindVerbosTest(scope) {
    var mount = document.getElementById('verbos-test-mount');
    var btn = document.getElementById('start-verb-test');
    if (btn) btn.addEventListener('click', function () { startVerbTest(mount, scope); });
  }

  function renderVerbos() {
    var known = verbKnownCount(VERBOS.items);
    var per = VERBOS.themes.length ? Math.round(VERBOS.items.length / VERBOS.themes.length) : 0;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('verbos.title')) + '</span></div>' +
      '<section class="colo-intro verbos-intro">' +
      '  <span class="eyebrow">' + esc(t('verbos.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('verbos.title')) + '</h1>' +
      '  <p>' + esc(t('verbos.intro')) + '</p>' +
      '  <p class="verbos-count">' + esc(t('verbos.learned', { done: known, total: VERBOS.items.length })) + '</p>' +
      '</section>' +
      '<h2 class="section-title">' + esc(t('verbos.packsTitle')) + ' <span>' + esc(t('verbos.packsMeta', { n: VERBOS.themes.length, per: per })) + '</span></h2>' +
      '<div class="verb-pack-grid">' + VERBOS.themes.map(verbPackCard).join('') + '</div>' +
      verbosTestSection('all') +
      '<div class="actions verbos-actions"><a class="btn ghost" href="#/verbos/alle">' + esc(t('verbos.allLink')) + '</a></div>';

    bindVerbosTest('all');
  }

  function renderVerbPack(theme) {
    var list = verbsForScope(theme);
    if (!list.length) { renderVerbos(); return; }
    verbosScope = theme;
    verbosTheme = 'all';
    verbosQuery = '';
    var known = verbKnownCount(list);
    var pct = Math.round((known / list.length) * 100);
    app.innerHTML =
      '<div class="crumbs"><a href="#/verbos">' + esc(t('verbos.title')) + '</a> <span>›</span> <span>' + esc(t('verbos.theme.' + theme)) + '</span></div>' +
      '<section class="colo-intro verbos-intro verb-pack-intro">' +
      '  <span class="eyebrow">' + esc(t('verbos.packEyebrow')) + '</span>' +
      '  <h1>' + esc(t('verbos.theme.' + theme)) + '</h1>' +
      '  <p>' + esc(t('verbos.packIntro', { n: list.length })) + '</p>' +
      '  <div class="story-progress"><span id="verbos-count">' + esc(t('verbos.packProgress', { done: known, total: list.length })) + '</span>' +
      '    <span class="meter"><i id="verbos-meter" style="width:' + pct + '%"></i></span></div>' +
      '  <div class="fun-banner-actions story-actions">' +
      '    <a class="btn ghost" href="#/verbos">' + esc(t('verbos.packsLink')) + '</a>' +
      '    <a class="btn ghost" href="#/verbos/alle">' + esc(t('verbos.allLink')) + '</a>' +
      '  </div>' +
      '</section>' +
      verbosTestSection(theme) +
      '<div id="verbos-list" class="verbos-list"></div>';

    paintVerbos();
    bindVerbosTest(theme);
  }

  function renderVerbosAll() {
    verbosScope = 'all';
    verbosTheme = 'all';
    verbosQuery = '';
    var known = verbKnownCount(VERBOS.items);
    app.innerHTML =
      '<div class="crumbs"><a href="#/verbos">' + esc(t('verbos.title')) + '</a> <span>›</span> <span>' + esc(t('verbos.allTitle')) + '</span></div>' +
      '<section class="colo-intro verbos-intro">' +
      '  <span class="eyebrow">' + esc(t('verbos.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('verbos.allTitle')) + '</h1>' +
      '  <p>' + esc(t('verbos.allIntro')) + '</p>' +
      '  <p class="verbos-count" id="verbos-count"></p>' +
      '  <div class="fun-banner-actions story-actions">' +
      '    <a class="btn ghost" href="#/verbos">' + esc(t('verbos.packsLink')) + '</a>' +
      '  </div>' +
      '</section>' +
      verbosTestSection('all') +
      '<div class="verbos-toolbar">' +
      '  <input id="verbos-q" type="search" placeholder="' + esc(t('verbos.search')) + '" aria-label="' + esc(t('verbos.search')) + '">' +
      '  <div class="fchips" id="verbos-themes">' +
      '    <button type="button" class="fchip active" data-verb-theme="all">' + esc(t('verbos.all')) + '</button>' +
      VERBOS.themes.map(function (th) {
        return '<button type="button" class="fchip" data-verb-theme="' + th + '">' + esc(t('verbos.theme.' + th)) + '</button>';
      }).join('') +
      '  </div>' +
      '</div>' +
      '<div id="verbos-list" class="verbos-list"></div>';

    paintVerbos();
    bindVerbosTest('all');

    var input = document.getElementById('verbos-q');
    input.addEventListener('input', function () {
      verbosQuery = input.value;
      paintVerbos();
    });
    document.getElementById('verbos-themes').addEventListener('click', function (e) {
      var b = e.target.closest('[data-verb-theme]');
      if (!b) return;
      verbosTheme = b.getAttribute('data-verb-theme');
      app.querySelectorAll('[data-verb-theme]').forEach(function (x) {
        x.classList.toggle('active', x === b);
      });
      paintVerbos();
    });
  }

  /* =======================================================
     Flashcards: vocabulario con repaso espaciado
     ======================================================= */

  function flashPacks() {
    return (CORE.packs || []).filter(function (p) {
      return p && !p.soon && p.words && p.words.length;
    });
  }

  function flashSig(packId, wordId) {
    return 'flash:' + packId + ':' + wordId;
  }

  function flashDueCount(pack) {
    var today = todayKey();
    return pack.words.filter(function (w) {
      var e = state.srs[flashSig(pack.id, w.id)];
      return !e || e.due <= today;
    }).length;
  }

  function flashPackCard(pack) {
    var known = coreKnownCount(pack);
    var due = flashDueCount(pack);
    var pct = pack.words.length ? Math.round((known / pack.words.length) * 100) : 0;
    return '<a class="flash-deck-card" href="#/flashcards/' + pack.id + '">' +
      '<div class="flash-deck-top"><span class="flash-deck-emoji">' + (pack.emoji || '🗂️') + '</span>' +
      '<span class="chip ' + (due ? '' : 'done') + '">' + esc(due ? t('flash.due', { n: due }) : t('flash.noDue')) + '</span></div>' +
      '<h3>' + esc(pack.title) + '</h3>' +
      '<p>' + esc(pack.subtitle || '') + '</p>' +
      '<div class="flash-deck-meter"><span class="meter"><i style="width:' + pct + '%"></i></span>' +
      '<small>' + esc(t('flash.knownProgress', { done: known, total: pack.words.length })) + '</small></div>' +
      '<span class="chip">' + esc(t('flash.study')) + ' →</span></a>';
  }

  function renderFlashcards() {
    var packs = flashPacks();
    var total = packs.reduce(function (n, p) { return n + p.words.length; }, 0);
    var known = packs.reduce(function (n, p) { return n + coreKnownCount(p); }, 0);
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('flash.title')) + '</span></div>' +
      '<section class="colo-intro flash-intro">' +
      '  <span class="eyebrow">' + esc(t('flash.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('flash.title')) + '</h1>' +
      '  <p>' + esc(t('flash.intro')) + '</p>' +
      '  <p class="flash-overall">' + esc(t('flash.overall', { done: known, total: total })) + '</p>' +
      '</section>' +
      '<a class="kort-banner" href="#/kort">' +
      '  <span class="kort-banner-emoji" aria-hidden="true">🃏</span>' +
      '  <span class="kort-banner-copy"><b>' + esc(t('kort.title')) + '</b><small>' + esc(t('kort.banner')) + '</small></span>' +
      '  <span class="btn primary small">' + esc(t('kort.open')) + ' →</span>' +
      '</a>' +
      '<h2 class="section-title">' + esc(t('flash.packsTitle')) + ' <span>' + esc(t('flash.packsMeta', { n: packs.length, total: total })) + '</span></h2>' +
      '<div class="flash-deck-grid">' + packs.map(flashPackCard).join('') + '</div>' +
      '<section class="card story-note"><div class="tip">🧠 <b>' + esc(t('flash.noteTitle')) + ':</b> ' + esc(t('flash.note')) + '</div></section>';
  }

  function flashInit(packId) {
    var pack = corePack(packId);
    if (!pack || !pack.words || !pack.words.length) return null;
    var today = todayKey();
    var due = [];
    var fresh = [];
    pack.words.forEach(function (w) {
      var e = state.srs[flashSig(pack.id, w.id)];
      if (!e) fresh.push(w);
      else if (e.due <= today) due.push(w);
    });
    var queue = shuffle(due).concat(shuffle(fresh)).slice(0, 20);
    return {
      pack: pack,
      queue: queue,
      seen: {},
      total: queue.length,
      again: 0,
      good: 0,
      known: 0,
      revealed: false,
      dir: 'no',
      done: !queue.length,
      empty: !queue.length,
      current: null
    };
  }

  function flashSummaryHTML() {
    var s = flashSession;
    var done = Object.keys(s.seen).length;
    var text = s.empty
      ? t('flash.allDone')
      : t('flash.summaryText', { n: done, known: s.known, good: s.good, again: s.again });
    return '<div class="flash-summary">' +
      '<span class="flash-summary-emoji">' + (s.empty ? '🌱' : '🎉') + '</span>' +
      '<h2>' + esc(s.empty ? t('flash.noDue') : t('flash.summaryTitle')) + '</h2>' +
      '<p>' + esc(text) + '</p>' +
      '<div class="actions">' +
      (s.empty ? '' : '<button class="btn primary" type="button" id="flash-more">' + esc(t('flash.nextSession')) + '</button>') +
      '<a class="btn ghost" href="#/flashcards">' + esc(t('flash.back')) + '</a>' +
      '</div></div>';
  }

  function flashPaint() {
    var stage = document.getElementById('flash-stage');
    if (!stage || !flashSession) return;
    var s = flashSession;
    if (s.done || !s.queue.length) {
      stage.innerHTML = flashSummaryHTML();
      var more = document.getElementById('flash-more');
      if (more) more.addEventListener('click', function () { renderFlashcardsPack(s.pack.id); });
      return;
    }
    var w = s.queue[0];
    var seenCount = Object.keys(s.seen).length;
    var pct = s.total ? Math.round((seenCount / s.total) * 100) : 0;
    var front = s.dir === 'no' ? w.no : w.es;
    var back = s.dir === 'no' ? w.es : w.no;
    var frontLabel = s.dir === 'no' ? t('flash.frontNo') : t('flash.frontEs');
    var backLabel = s.dir === 'no' ? t('flash.frontEs') : t('flash.frontNo');
    var audioFront = s.dir === 'no' ? say(w.no) : '';
    var audioBack = s.dir === 'no' ? '' : say(w.no);
    var forms = w.forms ? '<p class="flash-forms"><b>' + esc(t('flash.forms')) + ':</b> ' + esc(w.forms) + '</p>' : '';
    stage.innerHTML =
      '<div class="flash-toolbar">' +
      '  <span class="flash-progress">' + esc(t('flash.progress', { done: seenCount, total: s.total })) + '</span>' +
      '  <div class="game-mode" id="flash-directions">' +
      '    <button type="button" data-flash-dir="no" class="' + (s.dir === 'no' ? 'active' : '') + '">' + esc(t('flash.noToEs')) + '</button>' +
      '    <button type="button" data-flash-dir="es" class="' + (s.dir === 'es' ? 'active' : '') + '">' + esc(t('flash.esToNo')) + '</button>' +
      '  </div></div>' +
      '<div class="meter flash-meter"><i style="width:' + pct + '%"></i></div>' +
      '<div class="flash-card' + (s.revealed ? ' revealed' : '') + '">' +
      '  <span class="flash-label">' + esc(s.revealed ? backLabel : frontLabel) + '</span>' +
      '  <div class="flash-word" dir="' + (s.dir === 'no' || s.revealed ? 'ltr' : 'auto') + '">' + esc(s.revealed ? back : front) + '</div>' +
      '  <div class="flash-word-audio">' + (s.revealed ? audioBack : audioFront) + '</div>' +
      (s.revealed ? forms : '') +
      '  ' + (s.revealed ? '' : '<button class="btn primary" type="button" id="flash-reveal">' + esc(t('flash.show')) + '</button>') +
      '</div>' +
      (s.revealed ? '<div class="flash-actions" id="flash-actions">' +
        '<button class="btn ghost flash-again" type="button" data-flash-rate="again">' + esc(t('flash.again')) + '</button>' +
        '<button class="btn primary flash-good" type="button" data-flash-rate="good">' + esc(t('flash.good')) + '</button>' +
        '<button class="btn ghost flash-known" type="button" data-flash-rate="known">' + esc(t('flash.known')) + '</button>' +
        '</div>' : '') +
      '<p class="flash-hint">' + esc(t('flash.sessionHint')) + '</p>';

    var reveal = document.getElementById('flash-reveal');
    if (reveal) reveal.addEventListener('click', function () {
      s.revealed = true;
      flashPaint();
    });
    document.querySelectorAll('[data-flash-rate]').forEach(function (btn) {
      btn.addEventListener('click', function () { flashAnswer(btn.getAttribute('data-flash-rate')); });
    });
    document.querySelectorAll('[data-flash-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.dir = btn.getAttribute('data-flash-dir');
        s.revealed = false;
        flashPaint();
      });
    });
  }

  function flashAnswer(mode) {
    if (!flashSession || !flashSession.queue.length) return;
    var s = flashSession;
    var w = s.queue[0];
    var sig = flashSig(s.pack.id, w.id);
    var e = state.srs[sig] || { step: 0, due: todayKey() };
    ensureWeekly();
    state.weekly.cards += 1;
    if (mode === 'again') {
      e.step = 0;
      e.due = addDays(1);
      s.again++;
    } else if (mode === 'known') {
      e.step = SRS_DAYS.length - 1;
      e.due = addDays(30);
      state.core.known[w.id] = true;
      s.known++;
      addXp(5);
    } else {
      var days = SRS_DAYS[Math.min(e.step, SRS_DAYS.length - 1)];
      e.step = Math.min(e.step + 1, SRS_DAYS.length - 1);
      e.due = addDays(days);
      s.good++;
      addXp(5);
      if (e.step >= 3) state.core.known[w.id] = true;
    }
    state.srs[sig] = e;
    s.seen[w.id] = true;
    s.queue.shift();
    s.revealed = false;
    markDay();
    save();
    refreshHud();
    if (!s.queue.length) s.done = true;
    flashPaint();
  }

  function renderFlashcardsPack(packId) {
    var pack = corePack(packId);
    if (!pack || !pack.words || !pack.words.length) { renderFlashcards(); return; }
    flashSession = flashInit(pack.id);
    app.innerHTML =
      '<div class="crumbs"><a href="#/flashcards">' + esc(t('flash.title')) + '</a> <span>›</span> <span>' + esc(pack.title) + '</span></div>' +
      '<section class="colo-intro flash-intro">' +
      '  <span class="eyebrow">' + esc(t('flash.sessionEyebrow', { pack: pack.title })) + '</span>' +
      '  <h1>' + esc(pack.title) + '</h1>' +
      '  <p>' + esc(t('flash.sessionIntro')) + '</p>' +
      '</section>' +
      '<section class="card flash-stage" id="flash-stage"></section>';
    flashPaint();
  }

  /* =======================================================
     Snakk: conversación guiada por voz
     ======================================================= */

  var snakkSession = null;
  var snakkRecognition = null;

  function snakkScenario(id) {
    return (SNAKK.scenarios || []).find(function (sc) { return sc.id === id; }) || null;
  }

  function snakkScenarioText(sc, key) {
    var lang = I18N.lang || 'es';
    if (lang === 'en') return sc[key + 'En'] || sc[key] || '';
    if (lang === 'fa') return sc[key + 'Fa'] || sc[key] || '';
    return sc[key] || '';
  }

  function snakkRole(sc) {
    var lang = I18N.lang || 'es';
    if (lang === 'en') return sc.roleEn || sc.role || t('snakk.barista');
    if (lang === 'fa') return sc.roleFa || sc.role || t('snakk.barista');
    return sc.role || t('snakk.barista');
  }

  function snakkGoals(sc) {
    var lang = I18N.lang || 'es';
    var list = lang === 'en' ? (sc.goalsEn || sc.goals) : lang === 'fa' ? (sc.goalsFa || sc.goals) : sc.goals;
    if (Array.isArray(list) && list.length) return list;
    return [t('snakk.goal1'), t('snakk.goal2'), t('snakk.goal3')];
  }

  function snakkNodeText(node, key) {
    var lang = I18N.lang || 'es';
    if (lang === 'en') return node[key + 'En'] || node[key] || '';
    if (lang === 'fa') return node[key + 'Fa'] || node[key] || '';
    return node[key] || '';
  }

  function snakkNodeNpc(node) {
    var lang = I18N.lang || 'es';
    if (lang === 'en') return node.en || node.es || '';
    if (lang === 'fa') return node.fa || node.es || '';
    return node.es || '';
  }

  function snakkCurrentNode() {
    if (!snakkSession) return null;
    return snakkSession.scenario.nodes[snakkSession.nodeId] || null;
  }

  function snakkPickLine(node) {
    if (!node) return '';
    var lines = [node.npc].concat(Array.isArray(node.variants) ? node.variants : []);
    return lines[Math.floor(Math.random() * lines.length)] || node.npc || '';
  }

  function snakkStars(n) {
    var out = '';
    for (var i = 1; i <= 3; i++) out += i <= n ? '★' : '☆';
    return out;
  }

  function snakkSpeakCurrent() {
    if (!snakkSession) return;
    var line = snakkSession.currentLine || (snakkCurrentNode() && snakkCurrentNode().npc);
    if (line && window.TTS) window.TTS.speak(line);
  }

  var SNAKK_SYNONYMS = {
    kaffe: ['latte', 'espresso', 'americano', 'cappuccino', 'en kaffe'],
    te: ['iste', 'tekopp', 'en te'],
    vann: ['vannflaske', 'drikkevann', 'et glass vann'],
    ja: ['jada', 'jepp', 'gjerne', 'ok', 'greit', 'det vil jeg', 'sikkert'],
    nei: ['neida', 'ikke', 'uten', 'takk'],
    stor: ['større', 'stor kopp'],
    liten: ['lille', 'medium', 'liten kopp'],
    bolle: ['boller', 'skillingsbolle', 'kake', 'smørbrød', 'sandwich'],
    kanelsnurr: ['kanelbolle', 'kanelsnurrer'],
    kort: ['bankkort', 'vipps', 'apple pay', 'kredittkort'],
    kontant: ['cash', 'kontanter'],
    hals: ['hode', 'mage', 'rygg', 'kvalm', 'svimmel', 'hoste', 'forkjølelse'],
    dag: ['dager', 'uke', 'uker', 'måned', 'måneder', 'lenge', 'siden', 'i går'],
    leilighet: ['leiligheten', 'leiligheta'],
    dyrt: ['dyr', 'for dyrt'],
    spørsmål: ['husdyr', 'strøm', 'kjøkken', 'bad', 'parkering', 'når', 'flytte'],
    neste: ['om en uke', 'om to uker', 'snart', 'i morgen', 'mandag'],
    år: ['måned', 'måneder', 'års', 'erfaring'],
    kunder: ['kunde', 'service', 'mennesker'],
    god: ['flink', 'bra', 'sterk'],
    heter: ['jeg er', 'navnet mitt er'],
    erfaring: ['jobbet', 'erfaren', 'utdannet']
  };

  function snakkKeyMatches(norm, key) {
    var base = pronNorm(key);
    if (norm.indexOf(base) > -1) return true;
    var synonyms = SNAKK_SYNONYMS[key] || [];
    for (var i = 0; i < synonyms.length; i++) {
      if (norm.indexOf(pronNorm(synonyms[i])) > -1) return true;
    }
    return false;
  }

  function snakkFindRule(text, node) {
    var norm = pronNorm(text);
    if (!norm || !node || !node.accept) return null;
    for (var i = 0; i < node.accept.length; i++) {
      var rule = node.accept[i];
      for (var j = 0; j < rule.keys.length; j++) {
        if (snakkKeyMatches(norm, rule.keys[j])) return rule;
      }
    }
    return null;
  }

  function snakkComplete() {
    var s = snakkSession;
    var sc = s.scenario;
    s.stars = s.mistakes <= 1 ? 3 : s.mistakes <= 3 ? 2 : 1;
    var prev = state.snakk.best[sc.id];
    state.snakk.best[sc.id] = {
      score: Math.max(prev ? Number(prev.score) || 0 : 0, s.score),
      stars: Math.max(prev ? Number(prev.stars) || 0 : 0, s.stars),
      at: Date.now()
    };
    state.snakk.played += 1;
    if (!s.awarded) {
      s.awarded = true;
      s.xp = 20;
      addXp(20);
    }
    markDay();
    save();
    refreshHud();
  }

  function snakkSubmit(text) {
    if (!snakkSession || snakkSession.completed) return;
    text = String(text || '').trim();
    if (!text) return;
    var node = snakkCurrentNode();
    if (!node || node.final) return;
    var rule = snakkFindRule(text, node);
    if (!rule) {
      snakkSession.mistakes += 1;
      snakkSession.error = t('snakk.notUnderstood');
      snakkSession.showHint = true;
      snakkSession.history.push({ role: 'user', text: text, bad: true });
      snakkPaint();
      return;
    }
    snakkSession.score += 10;
    snakkSession.step += 1;
    snakkSession.history.push({ role: 'npc', text: snakkSession.currentLine || node.npc, translation: snakkNodeNpc(node) });
    snakkSession.history.push({ role: 'user', text: text });
    snakkSession.nodeId = rule.next;
    snakkSession.error = '';
    snakkSession.showHint = false;
    snakkSession.showTranslation = false;
    var next = snakkCurrentNode();
    snakkSession.currentLine = snakkPickLine(next);
    if (next && next.final) {
      snakkSession.completed = true;
      snakkComplete();
      snakkPaint();
      snakkSpeakCurrent();
      sprintConfetti(true);
      sprintSfx('finish');
    } else {
      snakkPaint();
      snakkSpeakCurrent();
    }
  }

  function snakkError(code) {
    if (!snakkSession) return;
    snakkRecognition = null;
    snakkSession.listening = false;
    var keys = {
      'not-allowed': 'snakk.micDenied',
      'service-not-allowed': 'snakk.micDenied',
      'no-speech': 'snakk.noSpeech',
      'network': 'snakk.network',
      'audio-capture': 'snakk.micDenied'
    };
    snakkSession.error = t(keys[code] || 'snakk.error');
    snakkPaint();
  }

  function snakkListen() {
    if (!snakkSession || snakkSession.listening || snakkSession.completed) return;
    if (!pronSpeechSupported()) {
      snakkSession.mode = 'text';
      snakkSession.error = t('snakk.micUnsupported');
      snakkPaint();
      return;
    }
    if (window.TTS) window.TTS.stop();
    snakkSession.listening = true;
    snakkSession.error = '';
    snakkPaint();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec = new SR();
    snakkRecognition = rec;
    rec.lang = 'nb-NO';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    var settled = false;
    rec.onresult = function (ev) {
      if (settled) return;
      settled = true;
      var alts = ev.results && ev.results[0];
      var node = snakkCurrentNode();
      var best = '';
      if (alts) {
        for (var i = 0; i < alts.length; i++) {
          var text = alts[i].transcript || '';
          if (snakkFindRule(text, node)) { best = text; break; }
          if (!best) best = text;
        }
      }
      snakkSession.listening = false;
      snakkRecognition = null;
      if (!best) { snakkError('no-speech'); return; }
      snakkSubmit(best);
    };
    rec.onerror = function (ev) {
      if (settled) return;
      settled = true;
      if (ev && ev.error === 'aborted') return;
      snakkError(ev && ev.error);
    };
    rec.onend = function () {
      if (snakkRecognition === rec) snakkRecognition = null;
      if (!snakkSession || !snakkSession.listening) return;
      snakkSession.listening = false;
      if (!snakkSession.error) snakkSession.error = t('snakk.noSpeech');
      snakkPaint();
    };
    try { rec.start(); } catch (e) { snakkError('generic'); }
  }

  function snakkStop() {
    if (snakkRecognition) {
      var rec = snakkRecognition;
      snakkRecognition = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.abort(); } catch (e) { /* terminado */ }
    }
    if (snakkSession) snakkSession.listening = false;
    snakkSession = null;
  }

  function snakkHistoryHTML() {
    var s = snakkSession;
    return s.history.map(function (m) {
      var isNpc = m.role === 'npc';
      return '<div class="snakk-bubble ' + (isNpc ? 'npc' : 'user') + (m.bad ? ' bad' : '') + '">' +
        '<span class="snakk-who">' + (isNpc ? esc(snakkSession.scenario.emoji) + ' ' + esc(snakkRole(snakkSession.scenario)) : esc(t('snakk.you'))) + '</span>' +
        '<div class="snakk-line">' + (isNpc ? say(m.text) : '') +
        '<span' + (isNpc ? ' lang="nb" dir="ltr"' : ' dir="auto"') + '>' + esc(m.text) + '</span></div>' +
        '</div>';
    }).join('');
  }

  function snakkControlsHTML(node) {
    var s = snakkSession;
    var supported = pronSpeechSupported();
    if (!supported && s.mode === 'mic') s.mode = 'text';
    var mode = '<div class="snakk-modes" role="group" aria-label="' + esc(t('snakk.modeLabel')) + '">' +
      (supported ? '<button type="button" class="' + (s.mode === 'mic' ? 'active' : '') + '" data-snakk-mode="mic">🎙️ ' + esc(t('snakk.mic')) + '</button>' : '') +
      '<button type="button" class="' + (s.mode === 'text' ? 'active' : '') + '" data-snakk-mode="text">⌨️ ' + esc(t('snakk.text')) + '</button>' +
      '</div>';
    var panel;
    if (s.mode === 'mic' && supported) {
      panel = '<div class="snakk-mic-area">' +
        '<button type="button" class="snakk-mic' + (s.listening ? ' listening' : '') + '" data-snakk-action="listen"' + (s.listening ? ' disabled' : '') + '>' +
        '<span aria-hidden="true">' + (s.listening ? '🎧' : '🎙️') + '</span>' +
        '<span>' + esc(s.listening ? t('snakk.listening') : t('snakk.startBtn')) + '</span></button>' +
        '<p class="snakk-mic-hint">' + esc(t('snakk.startHint')) + '</p></div>';
    } else {
      panel = '<form class="snakk-form" id="snakk-form"><input id="snakk-input" type="text" lang="nb" dir="ltr" autocomplete="off" placeholder="' + esc(t('snakk.placeholder')) + '">' +
        '<button type="submit" class="btn primary">' + esc(t('snakk.send')) + '</button></form>';
    }
    var hint = '';
    if (s.showHint && node.hint) {
      var hintTranslation = snakkNodeText(node, 'hint');
      var showTranslation = hintTranslation && hintTranslation !== node.hint;
      hint = '<div class="snakk-hint"><span class="snakk-hint-label">💡 ' + esc(t('snakk.hint')) + '</span>' +
        '<div class="snakk-line">' + say(node.hint) + '<b lang="nb" dir="ltr">' + esc(node.hint) + '</b></div>' +
        (showTranslation ? '<small>' + esc(hintTranslation) + '</small>' : '') + '</div>';
    }
    var translation = '';
    if (s.showTranslation && node.npc) {
      translation = '<p class="snakk-translation">' + esc(snakkNodeNpc(node)) + '</p>';
    }
    return '<div class="snakk-turn">' +
      '<span class="snakk-turn-label">' + esc(t('snakk.yourTurn')) + '</span>' +
      '<p class="snakk-prompt">' + esc(snakkNodeText(node, 'prompt')) + '</p>' +
      mode + panel +
      '<div class="snakk-tools">' +
      '  <button type="button" class="snakk-tool" data-snakk-action="hint">💡 ' + esc(t('snakk.hint')) + '</button>' +
      '  <button type="button" class="snakk-tool" data-snakk-action="translate">🌐 ' + esc(t('snakk.translation')) + '</button>' +
      '  <button type="button" class="snakk-tool" data-snakk-action="replay">🔊 ' + esc(t('snakk.replay')) + '</button>' +
      '</div>' +
      (s.error ? '<p class="snakk-error" role="alert">' + esc(s.error) + '</p>' : '') +
      hint + translation +
      '</div>';
  }

  function snakkResultHTML() {
    var s = snakkSession;
    var node = snakkCurrentNode();
    return '<div class="snakk-result" role="status" aria-live="polite">' +
      '<div class="snakk-result-stars">' + snakkStars(s.stars) + '</div>' +
      '<h2>' + esc(t('snakk.finishTitle')) + '</h2>' +
      '<p>' + esc(t('snakk.finishText', { score: s.score, mistakes: s.mistakes })) + '</p>' +
      '<div class="snakk-result-stats">' +
      '  <div><b>' + s.score + '</b><small>' + esc(t('snakk.score')) + '</small></div>' +
      '  <div><b>' + s.mistakes + '</b><small>' + esc(t('snakk.mistakes')) + '</small></div>' +
      '  <div><b>+' + s.xp + '</b><small>XP</small></div>' +
      '</div>' +
      '<p class="snakk-stars-line">' + esc(t('snakk.stars', { n: s.stars })) + '</p>' +
      '<div class="snakk-result-actions">' +
      '  <button type="button" class="btn primary" data-snakk-action="again">' + esc(t('snakk.again')) + '</button>' +
      '  <a class="btn ghost" href="#/snakk">' + esc(t('snakk.back')) + '</a>' +
      '</div></div>';
  }

  function snakkPaint() {
    var box = document.getElementById('snakk-chat');
    if (!box || !snakkSession) return;
    var s = snakkSession;
    if (!s.started) {
      box.innerHTML = '<div class="snakk-start">' +
        '<div class="snakk-start-emoji">' + s.scenario.emoji + '</div>' +
        '<span class="eyebrow">' + esc(t('snakk.eyebrow')) + '</span>' +
        '<h2>' + esc(s.scenario.title) + '</h2>' +
        '<p>' + esc(snakkScenarioText(s.scenario, 'intro')) + '</p>' +
        '<div class="snakk-goals"><b>' + esc(t('snakk.goalsTitle')) + '</b><ul>' +
        snakkGoals(s.scenario).map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
        '<button type="button" class="btn primary" data-snakk-action="start">' + esc(t('snakk.start')) + ' →</button>' +
        '<p class="snakk-start-hint">' + esc(t('snakk.tips')) + '</p></div>';
      return;
    }
    var node = snakkCurrentNode();
    var pct = s.completed ? 100 : Math.min(100, Math.round((s.step / 6) * 100));
    var stepLabel = Math.min(6, Math.max(1, s.step + 1));
    var result = s.completed ? snakkResultHTML() : '';
    var current = node ? '<div class="snakk-bubble npc current">' +
      '<span class="snakk-who">' + esc(s.scenario.emoji) + ' ' + esc(snakkRole(s.scenario)) + '</span>' +
      '<div class="snakk-line">' + say(s.currentLine || node.npc) + '<span lang="nb" dir="ltr">' + esc(s.currentLine || node.npc) + '</span></div>' +
      '</div>' : '';
    box.innerHTML = '<div class="snakk-chat-head"><span>' + esc(t('snakk.progress', { n: stepLabel })) + '</span>' +
      '<span class="snakk-chat-level">' + esc(s.scenario.level) + '</span></div>' +
      '<div class="snakk-progress"><i style="width:' + pct + '%"></i></div>' +
      result +
      '<div class="snakk-log" id="snakk-log">' + snakkHistoryHTML() + current + '</div>' +
      (s.completed ? '' : snakkControlsHTML(node));
    var log = document.getElementById('snakk-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  function bindSnakk() {
    var box = document.getElementById('snakk-chat');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var mode = e.target.closest('[data-snakk-mode]');
      if (mode) {
        snakkSession.mode = mode.getAttribute('data-snakk-mode');
        snakkSession.error = '';
        snakkPaint();
        return;
      }
      var action = e.target.closest('[data-snakk-action]');
      if (!action) return;
      var a = action.getAttribute('data-snakk-action');
      if (a === 'start') {
        snakkSession.started = true;
        snakkPaint();
        snakkSpeakCurrent();
      } else if (a === 'listen') {
        snakkListen();
      } else if (a === 'hint') {
        snakkSession.showHint = !snakkSession.showHint;
        snakkPaint();
      } else if (a === 'translate') {
        snakkSession.showTranslation = !snakkSession.showTranslation;
        snakkPaint();
      } else if (a === 'replay') {
        snakkSpeakCurrent();
      } else if (a === 'again') {
        renderSnakkScenario(snakkSession.scenario.id);
      }
    });
    box.addEventListener('submit', function (e) {
      if (e.target.id !== 'snakk-form') return;
      e.preventDefault();
      var input = document.getElementById('snakk-input');
      if (!input) return;
      var text = input.value;
      input.value = '';
      snakkSubmit(text);
    });
  }

  function renderSnakkScenario(id) {
    var sc = snakkScenario(id);
    if (!sc) { renderSnakkHub(); return; }
    snakkSession = {
      scenario: sc, nodeId: sc.start, currentLine: snakkPickLine(sc.nodes[sc.start]), history: [], score: 0, mistakes: 0, step: 0,
      started: false, completed: false, listening: false, error: '', mode: pronSpeechSupported() ? 'mic' : 'text',
      showHint: false, showTranslation: false, stars: 0, xp: 0, awarded: false
    };
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/snakk">' + esc(t('snakk.title')) + '</a> <span>›</span> <span>' + esc(sc.title) + '</span></div>' +
      '<section class="snakk-hero">' +
      '  <div class="snakk-hero-copy"><span class="eyebrow">' + esc(t('snakk.eyebrow')) + '</span>' +
      '  <h1>' + esc(sc.title) + '</h1><p>' + esc(snakkScenarioText(sc, 'subtitle')) + '</p>' +
      '  <div class="snakk-badges"><span>📍 ' + esc(sc.place) + '</span><span>' + esc(sc.level) + '</span><span>🎙️ ' + esc(t('snakk.mic')) + ' / ⌨️ ' + esc(t('snakk.text')) + '</span></div></div>' +
      '  <div class="snakk-hero-emoji" aria-hidden="true">' + sc.emoji + '</div>' +
      '</section>' +
      '<div class="snakk-layout"><section class="snakk-chat-card" id="snakk-chat"></section>' +
      '<aside class="snakk-side"><div class="card snakk-side-card"><h3>' + esc(t('snakk.goalsTitle')) + '</h3><ul>' +
      snakkGoals(sc).map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card snakk-side-card"><h3>' + esc(t('snakk.tipsTitle')) + '</h3><p>' + esc(t('snakk.tips')) + '</p></div></aside></div>' +
      '<div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>';
    bindSnakk();
    snakkPaint();
  }

  function renderSnakkHub() {
    ensureSnakk();
    var scenarios = SNAKK.scenarios || [];
    var played = state.snakk.played;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('snakk.title')) + '</span></div>' +
      '<section class="snakk-hub-hero"><div><span class="eyebrow">' + esc(t('snakk.eyebrow')) + '</span>' +
      '<h1>' + esc(t('snakk.title')) + '</h1><p>' + esc(t('snakk.intro')) + '</p>' +
      '<div class="snakk-badges"><span>🎙️ ' + esc(t('snakk.mic')) + '</span><span>⌨️ ' + esc(t('snakk.text')) + '</span><span>' + esc(t('snakk.played', { n: played })) + '</span></div></div>' +
      '<div class="snakk-hub-emoji" aria-hidden="true">☕</div></section>' +
      '<h2 class="section-title">' + esc(t('snakk.hubTitle')) + ' <span>' + esc(t('snakk.hubSub')) + '</span></h2>' +
      '<div class="snakk-scenarios">' + scenarios.map(function (sc) {
        var best = state.snakk.best[sc.id];
        return '<a class="snakk-scenario" href="#/snakk/' + esc(sc.id) + '">' +
          '<div class="snakk-scenario-top"><span class="snakk-scenario-emoji">' + sc.emoji + '</span><span class="chip done">' + esc(t('snakk.live')) + '</span></div>' +
          '<h2>' + esc(sc.title) + '</h2><p>' + esc(snakkScenarioText(sc, 'subtitle')) + '</p>' +
          '<div class="snakk-scenario-stats"><span>' + esc(sc.level) + '</span>' +
          (best ? '<span>' + esc(t('snakk.best', { n: best.score })) + '</span><span class="snakk-stars">' + snakkStars(best.stars) + '</span>' : '') +
          '</div><span class="btn primary">' + esc(t('snakk.start')) + '</span></a>';
      }).join('') +
      '</div>' +
      '<p class="snakk-more">' + esc(t('snakk.moreSoon')) + '</p>';
  }

  /* =======================================================
     Frasebank: ejercicios generados a partir de frases reales
     ======================================================= */

  var fraseCache = null;
  var fraseUi = { level: 'all', source: 'all', search: '', limit: 40 };
  var DAILY_PHRASES = window.DAILY_PHRASES || {};
  var dailyCache = null;
  var dailyUi = { cat: 'all', search: '', limit: 60 };

  function dailyPhrasePool() {
    if (dailyCache) return dailyCache;
    var out = [];
    var seen = {};
    Object.keys(DAILY_PHRASES).forEach(function (cat) {
      (DAILY_PHRASES[cat] || []).forEach(function (row, i) {
        var no = String(row[0] || '').trim();
        var es = String(row[1] || '').trim();
        var level = row[2] || 'A2';
        if (!no || !es) return;
        var key = pronNorm(no);
        if (!key || seen[key]) return;
        seen[key] = true;
        out.push({ id: 'daily-' + cat + '-' + i, no: no, es: es, source: 'daily', level: level, cat: cat });
      });
    });
    dailyCache = out;
    return out;
  }

  function dailyCategories() {
    var out = [];
    var counts = {};
    dailyPhrasePool().forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    Object.keys(DAILY_PHRASES).forEach(function (cat) {
      if (counts[cat]) out.push({ id: cat, count: counts[cat] });
    });
    return out;
  }

  function dailyFiltered() {
    var search = pronNorm(dailyUi.search);
    return dailyPhrasePool().filter(function (p) {
      if (dailyUi.cat !== 'all' && p.cat !== dailyUi.cat) return false;
      if (search && pronNorm(p.no + ' ' + p.es).indexOf(search) === -1) return false;
      return true;
    });
  }

  function dailyListHTML(list) {
    var shown = list.slice(0, dailyUi.limit);
    if (!shown.length) return '<p class="frases-empty">' + esc(t('daily.empty')) + '</p>';
    return shown.map(function (p) {
      return '<div class="frase-row">' +
        '<div class="frase-row-main"><span class="frase-meta">' + esc(t('daily.cat.' + p.cat)) + ' · ' + esc(p.level) + '</span>' +
        '<p class="frase-no" lang="nb" dir="ltr">' + esc(p.no) + '</p>' +
        '<p class="frase-es">' + esc(p.es) + '</p></div>' +
        say(p.no) +
        '</div>';
    }).join('');
  }

  function dailyPaint() {
    var list = dailyFiltered();
    var count = document.getElementById('daily-count');
    var listEl = document.getElementById('daily-list');
    var more = document.getElementById('daily-more');
    var start = document.getElementById('daily-start');
    if (count) count.textContent = t('daily.available', { n: list.length });
    if (listEl) listEl.innerHTML = dailyListHTML(list);
    if (more) more.hidden = list.length <= dailyUi.limit;
    if (start) start.disabled = !list.length;
    document.querySelectorAll('[data-daily-cat]').forEach(function (b) {
      var on = b.getAttribute('data-daily-cat') === dailyUi.cat;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function dailyStartSession() {
    var pool = dailyFiltered();
    if (!pool.length) return;
    var mount = document.getElementById('daily-practice');
    if (!mount) return;
    mount.hidden = false;
    var items = fraseBuildSession(pool, 10);
    runExercises(mount, items, {
      label: t('daily.practiceLabel'),
      onDone: function (res) {
        ensureFrases();
        state.frases.played += 1;
        state.frases.correct += res.correct;
        addXp(res.correct * 5);
        markDay();
        save();
        refreshHud();
        var stats = document.getElementById('daily-stats');
        if (stats) stats.textContent = t('daily.stats', { n: state.frases.correct });
        mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function frasePool() {
    if (fraseCache) return fraseCache;
    var out = [];
    var seen = {};
    function add(no, es, source, level, id) {
      no = String(no || '').trim();
      es = String(es || '').trim();
      if (!no || !es) return;
      var words = no.split(/\s+/);
      if (words.length < 2 || words.length > 14 || no.length > 100 || es.length > 170) return;
      var key = pronNorm(no);
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push({ id: id || source + '-' + out.length, no: no, es: es, source: source, level: level || 'A2' });
    }
    if (A0 && A0.phrases) {
      A0.phrases.forEach(function (p, i) { add(p.no, p.es, 'a0', 'A0', 'a0-' + i); });
    }
    LESSONS.forEach(function (l) {
      (l.phrases || []).forEach(function (p, i) { add(p.no, p.es, 'lessons', l.level, l.id + '-' + i); });
      if (l.grammar && l.grammar.examples) {
        l.grammar.examples.forEach(function (e, i) { add(e.no, e.es, 'grammar', l.level, l.id + '-g' + i); });
      }
    });
    (GRAMMAR.topics || []).forEach(function (topic) {
      (topic.examples || []).forEach(function (e, i) { add(e.no, e.es, 'grammar', topic.level, topic.id + '-' + i); });
    });
    DIALOGUES.forEach(function (d) {
      (d.lines || []).forEach(function (l, i) { add(l.no, l.es, 'dialogues', d.level, d.id + '-l' + i); });
      (d.phrases || []).forEach(function (p, i) { add(p.no, p.es, 'dialogues', d.level, d.id + '-p' + i); });
    });
    CHATS.forEach(function (c) {
      (c.messages || []).forEach(function (m, i) { add(m.no, m.es, 'chats', c.level || 'A2', c.id + '-m' + i); });
    });
    VERBOS.items.forEach(function (v) {
      if (v.example && v.exampleEs) add(v.example, v.exampleEs, 'verbs', v.level || 'A2', 'verb-' + v.id);
    });
    (COURSE.colloquial || []).forEach(function (c, i) {
      (c.example || []).forEach(function (e, j) { add(e.no, e.es, 'colloquial', 'B1', 'col-' + i + '-' + j); });
    });
    (BODY.phrases || []).forEach(function (p, i) { add(p.no, p.es, 'body', 'A2', 'body-p' + i); });
    (BODY.scenarios || []).forEach(function (sc, i) {
      (sc.lines || []).forEach(function (l, j) { add(l.no, l.es, 'body', 'B1', 'body-s' + i + '-' + j); });
    });
    dailyPhrasePool().forEach(function (p) {
      add(p.no, p.es, 'daily', p.level, p.id);
    });
    fraseCache = out;
    return out;
  }

  function fraseSourceLabel(source) {
    return t('frases.source.' + source);
  }

  function fraseLevels() {
    var order = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var levels = [];
    frasePool().forEach(function (p) {
      if (levels.indexOf(p.level) === -1) levels.push(p.level);
    });
    return levels.sort(function (a, b) {
      var ia = order.indexOf(a);
      var ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }

  function fraseSources() {
    var out = [];
    frasePool().forEach(function (p) { if (out.indexOf(p.source) === -1) out.push(p.source); });
    return out;
  }

  function fraseFiltered() {
    var search = pronNorm(fraseUi.search);
    return frasePool().filter(function (p) {
      if (fraseUi.level !== 'all' && p.level !== fraseUi.level) return false;
      if (fraseUi.source !== 'all' && p.source !== fraseUi.source) return false;
      if (search && pronNorm(p.no + ' ' + p.es).indexOf(search) === -1) return false;
      return true;
    });
  }

  function fraseListHTML(list) {
    var shown = list.slice(0, fraseUi.limit);
    if (!shown.length) return '<p class="frases-empty">' + esc(t('frases.empty')) + '</p>';
    return shown.map(function (p) {
      return '<div class="frase-row">' +
        '<div class="frase-row-main"><span class="frase-meta">' + esc(fraseSourceLabel(p.source)) + ' · ' + esc(p.level) + '</span>' +
        '<p class="frase-no" lang="nb" dir="ltr">' + esc(p.no) + '</p>' +
        '<p class="frase-es">' + esc(p.es) + '</p></div>' +
        say(p.no) +
        '</div>';
    }).join('');
  }

  function frasePaint() {
    var list = fraseFiltered();
    var count = document.getElementById('frases-count');
    var listEl = document.getElementById('frases-list');
    var more = document.getElementById('frases-more');
    var start = document.getElementById('frases-start');
    if (count) count.textContent = t('frases.available', { n: list.length });
    if (listEl) listEl.innerHTML = fraseListHTML(list);
    if (more) more.hidden = list.length <= fraseUi.limit;
    if (start) start.disabled = !list.length;
    document.querySelectorAll('[data-frase-level]').forEach(function (b) {
      var on = b.getAttribute('data-frase-level') === fraseUi.level;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('[data-frase-source]').forEach(function (b) {
      var on = b.getAttribute('data-frase-source') === fraseUi.source;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function fraseGapItem(phrase, pool) {
    var words = phrase.no.split(/\s+/);
    var candidates = [];
    words.forEach(function (w, i) {
      if (i > 0 && w.replace(/[^\p{L}æøåÆØÅ]/gu, '').length >= 3) candidates.push(i);
    });
    if (!candidates.length) return null;
    var index = candidates[Math.floor(Math.random() * candidates.length)];
    var answer = words[index];
    var distractors = [];
    pool.forEach(function (p) {
      p.no.split(/\s+/).forEach(function (w) {
        if (w !== answer && distractors.indexOf(w) === -1 && w.length > 2) distractors.push(w);
      });
    });
    distractors = shuffle(distractors).slice(0, 3);
    var bank = shuffle([answer].concat(distractors));
    return {
      type: 'gap',
      prompt: t('frases.gapPrompt'),
      sentence: words.map(function (w, i) { return i === index ? '___' : w; }).join(' '),
      answers: [answer],
      bank: bank,
      es: phrase.es
    };
  }

  function fraseMcqItem(phrase, pool) {
    var options = [phrase.es];
    var candidates = pool.map(function (p) { return p.es; }).filter(function (es) {
      return es !== phrase.es && options.indexOf(es) === -1;
    });
    shuffle(candidates).slice(0, 3).forEach(function (es) { options.push(es); });
    if (options.length < 2) return null;
    var answer = options.indexOf(phrase.es);
    options = shuffle(options);
    answer = options.indexOf(phrase.es);
    return {
      type: 'mcq',
      prompt: t('frases.mcqPrompt'),
      options: options,
      answer: answer,
      audio: phrase.no,
      es: phrase.es,
      explain: t('frases.mcqExplain')
    };
  }

  function fraseBuildSession(pool, count) {
    var picks = shuffle(pool).slice(0, count || 10);
    var items = [];
    picks.forEach(function (phrase, i) {
      var item;
      if (i % 3 === 0) {
        item = {
          type: 'order',
          prompt: t('frases.orderPrompt'),
          words: phrase.no.split(/\s+/),
          es: phrase.es
        };
      } else if (i % 3 === 1) {
        item = fraseGapItem(phrase, pool);
      } else {
        item = fraseMcqItem(phrase, pool);
      }
      if (!item) {
        item = {
          type: 'mcq',
          prompt: t('frases.mcqPrompt'),
          options: [phrase.es].concat(pool.filter(function (p) { return p.es !== phrase.es; }).slice(0, 3).map(function (p) { return p.es; })),
          answer: 0,
          audio: phrase.no,
          es: phrase.es,
          explain: t('frases.mcqExplain')
        };
      }
      if (item.type === 'mcq') item.answer = item.options.indexOf(phrase.es);
      items.push(item);
    });
    return items;
  }

  function fraseStartSession() {
    var pool = fraseFiltered();
    if (!pool.length) return;
    var mount = document.getElementById('frases-practice');
    if (!mount) return;
    mount.hidden = false;
    var items = fraseBuildSession(pool, 10);
    runExercises(mount, items, {
      label: t('frases.practiceLabel'),
      onDone: function (res) {
        ensureFrases();
        state.frases.played += 1;
        state.frases.correct += res.correct;
        addXp(res.correct * 5);
        markDay();
        save();
        refreshHud();
        var stats = document.getElementById('frases-stats');
        if (stats) stats.textContent = t('frases.stats', { n: state.frases.correct });
        mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderDailyPhrases() {
    ensureFrases();
    var pool = dailyPhrasePool();
    var cats = dailyCategories();
    var catBtns = '<button type="button" data-daily-cat="all">' + esc(t('daily.all')) + '</button>' +
      cats.map(function (c) {
        return '<button type="button" data-daily-cat="' + esc(c.id) + '">' + esc(t('daily.cat.' + c.id)) + ' <span>' + c.count + '</span></button>';
      }).join('');
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/frases">' + esc(t('frases.title')) + '</a> <span>›</span> <span>' + esc(t('daily.title')) + '</span></div>' +
      '<section class="frases-hero daily-hero"><div><span class="eyebrow">' + esc(t('daily.eyebrow')) + '</span>' +
      '<h1>' + esc(t('daily.title')) + '</h1><p>' + esc(t('daily.intro')) + '</p>' +
      '<div class="frases-badges"><span>💬 ' + esc(t('daily.available', { n: pool.length })) + '</span>' +
      '<span>📚 ' + esc(t('daily.categories', { n: cats.length })) + '</span>' +
      '<span id="daily-stats">' + esc(t('daily.stats', { n: state.frases.correct })) + '</span></div></div>' +
      '<div class="frases-hero-emoji" aria-hidden="true">🌍</div></section>' +
      '<section class="card frases-controls">' +
      '<div class="frases-filter-group"><span class="frases-filter-label">' + esc(t('daily.category')) + '</span><div class="frases-chips" id="daily-cats">' + catBtns + '</div></div>' +
      '<label class="frases-search"><span>' + esc(t('daily.searchLabel')) + '</span><input id="daily-search" type="search" autocomplete="off" placeholder="' + esc(t('daily.searchPlaceholder')) + '"></label>' +
      '</section>' +
      '<div class="frases-run"><div><b id="daily-count"></b><small>' + esc(t('daily.runHint')) + '</small></div>' +
      '<button type="button" class="btn primary" id="daily-start">' + esc(t('daily.run10')) + ' →</button></div>' +
      '<section class="card frases-practice" id="daily-practice" hidden></section>' +
      '<section class="card frases-list-card"><div id="daily-list"></div><button type="button" class="btn ghost" id="daily-more">' + esc(t('daily.showMore')) + '</button></section>' +
      '<div class="actions"><a class="btn ghost" href="#/frases">' + esc(t('daily.back')) + '</a></div>';
    var search = document.getElementById('daily-search');
    if (search) {
      search.addEventListener('input', function () {
        dailyUi.search = search.value;
        dailyUi.limit = 60;
        dailyPaint();
      });
    }
    var catsBox = document.getElementById('daily-cats');
    if (catsBox) {
      catsBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-daily-cat]');
        if (!b) return;
        dailyUi.cat = b.getAttribute('data-daily-cat');
        dailyUi.limit = 60;
        dailyPaint();
      });
    }
    var more = document.getElementById('daily-more');
    if (more) {
      more.addEventListener('click', function () {
        dailyUi.limit += 60;
        dailyPaint();
      });
    }
    var start = document.getElementById('daily-start');
    if (start) start.addEventListener('click', dailyStartSession);
    dailyPaint();
  }

  function renderFrases() {
    ensureFrases();
    var pool = frasePool();
    var levels = fraseLevels();
    var sources = fraseSources();
    var levelBtns = '<button type="button" data-frase-level="all">' + esc(t('frases.all')) + '</button>' +
      levels.map(function (lv) {
        return '<button type="button" data-frase-level="' + esc(lv) + '">' + esc(lv) + '</button>';
      }).join('');
    var sourceBtns = '<button type="button" data-frase-source="all">' + esc(t('frases.all')) + '</button>' +
      sources.map(function (source) {
        return '<button type="button" data-frase-source="' + esc(source) + '">' + esc(fraseSourceLabel(source)) + '</button>';
      }).join('');
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('frases.title')) + '</span></div>' +
      '<section class="frases-hero"><div><span class="eyebrow">' + esc(t('frases.eyebrow')) + '</span>' +
      '<h1>' + esc(t('frases.title')) + '</h1><p>' + esc(t('frases.intro')) + '</p>' +
      '<div class="frases-badges"><span>💬 ' + esc(t('frases.available', { n: pool.length })) + '</span>' +
      '<span>📚 ' + esc(t('frases.sources', { n: sources.length })) + '</span>' +
      '<span id="frases-stats">' + esc(t('frases.stats', { n: state.frases.correct })) + '</span></div>' +
      '<div class="frases-hero-actions"><a class="btn ghost" href="#/frases/diario">' + esc(t('daily.open')) + ' →</a></div></div>' +
      '<div class="frases-hero-emoji" aria-hidden="true">🗣️</div></section>' +
      '<section class="card frases-controls">' +
      '<div class="frases-filter-group"><span class="frases-filter-label">' + esc(t('frases.level')) + '</span><div class="frases-chips" id="frases-levels">' + levelBtns + '</div></div>' +
      '<div class="frases-filter-group"><span class="frases-filter-label">' + esc(t('frases.source')) + '</span><div class="frases-chips" id="frases-sources">' + sourceBtns + '</div></div>' +
      '<label class="frases-search"><span>' + esc(t('frases.searchLabel')) + '</span><input id="frases-search" type="search" autocomplete="off" placeholder="' + esc(t('frases.searchPlaceholder')) + '"></label>' +
      '</section>' +
      '<div class="frases-run"><div><b id="frases-count"></b><small>' + esc(t('frases.runHint')) + '</small></div>' +
      '<button type="button" class="btn primary" id="frases-start">' + esc(t('frases.run10')) + ' →</button></div>' +
      '<section class="card frases-practice" id="frases-practice" hidden></section>' +
      '<section class="card frases-list-card"><div id="frases-list"></div><button type="button" class="btn ghost" id="frases-more">' + esc(t('frases.showMore')) + '</button></section>';
    var search = document.getElementById('frases-search');
    if (search) {
      search.addEventListener('input', function () {
        fraseUi.search = search.value;
        fraseUi.limit = 40;
        frasePaint();
      });
    }
    var levelsBox = document.getElementById('frases-levels');
    if (levelsBox) {
      levelsBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-frase-level]');
        if (!b) return;
        fraseUi.level = b.getAttribute('data-frase-level');
        fraseUi.limit = 40;
        frasePaint();
      });
    }
    var sourcesBox = document.getElementById('frases-sources');
    if (sourcesBox) {
      sourcesBox.addEventListener('click', function (e) {
        var b = e.target.closest('[data-frase-source]');
        if (!b) return;
        fraseUi.source = b.getAttribute('data-frase-source');
        fraseUi.limit = 40;
        frasePaint();
      });
    }
    var more = document.getElementById('frases-more');
    if (more) {
      more.addEventListener('click', function () {
        fraseUi.limit += 40;
        frasePaint();
      });
    }
    var start = document.getElementById('frases-start');
    if (start) start.addEventListener('click', fraseStartSession);
    frasePaint();
  }

  /* =======================================================
     Kortmodus: tarjetas con swipe y repaso inteligente
     ======================================================= */

  var kortSession = null;
  var kortKeyHandler = null;
  var KORT_EMOJI = {
    greet: '👋', pron: '🔤', q: '❓', verb1: '🏃', verb2: '🏃', time: '⏰', place: '📍', food: '🍽️',
    health: '🩺', link: '🔗', home: '🏠', objects: '🧰', kitchen: '🍳', shop: '🛒', transport: '🚌',
    directions: '🧭', routine: '🔁', actions: '⚡', money: '💰', social: '💬', family: '👨‍👩‍👧',
    people: '👥', feelings: '💛', plans: '🗓️', freetime: '🎉', future: '🔮', socialfood: '☕',
    personality: '🌟', communication: '💬', celebration: '🎈', bodyparts: '🧍', organs: '🫀',
    symptoms: '🤒', doctor: '👨‍⚕️', pharmacy: '💊', emergency: '🚨', habits: '🌿', mental: '🧠',
    appointments: '📅', movement: '🏃'
  };

  function kortCustomPack() {
    return { id: 'custom', title: t('kort.customTitle'), words: state.kort.custom || [] };
  }

  function kortAll() {
    var out = [];
    var customPack = kortCustomPack();
    customPack.words.forEach(function (w) {
      out.push({ pack: customPack, word: w, sig: flashSig('custom', w.id), custom: true });
    });
    flashPacks().forEach(function (pack) {
      pack.words.forEach(function (w) {
        out.push({ pack: pack, word: w, sig: flashSig(pack.id, w.id), custom: false });
      });
    });
    return out;
  }

  function kortDueCount() {
    var today = todayKey();
    var custom = state.kort.custom.filter(function (w) {
      var e = state.srs[flashSig('custom', w.id)];
      return !e || e.due <= today;
    }).length;
    return custom + flashPacks().reduce(function (n, pack) { return n + flashDueCount(pack); }, 0);
  }

  function kortKnownTotal() {
    var custom = state.kort.custom.filter(function (w) { return !!state.core.known[w.id]; }).length;
    return custom + flashPacks().reduce(function (n, pack) { return n + coreKnownCount(pack); }, 0);
  }

  function kortBuild() {
    var today = todayKey();
    var due = [];
    var fresh = [];
    var later = [];
    kortAll().forEach(function (c) {
      var e = state.srs[c.sig];
      if (!e) fresh.push(c);
      else if (e.due <= today) due.push(c);
      else later.push(c);
    });
    function customFirst(arr) {
      return arr.filter(function (c) { return c.custom; });
    }
    function coreOnly(arr) {
      return arr.filter(function (c) { return !c.custom; });
    }
    var picks = shuffle(customFirst(due)).concat(shuffle(coreOnly(due))).slice(0, 20);
    var free = false;
    if (!picks.length && !fresh.length) {
      free = true;
      picks = shuffle(customFirst(later)).concat(shuffle(coreOnly(later))).slice(0, 20);
    } else {
      picks = picks.concat(shuffle(customFirst(fresh)).concat(shuffle(coreOnly(fresh))).slice(0, 20 - picks.length));
    }
    if (picks.length < 20) picks = picks.concat(shuffle(customFirst(later)).concat(shuffle(coreOnly(later))).slice(0, 20 - picks.length));
    var queue = picks.map(function (c, i) {
      return Object.assign({}, c, { dir: i % 2 ? 'es' : 'no' });
    });
    return {
      queue: queue,
      total: queue.length,
      index: 0,
      known: 0,
      good: 0,
      again: 0,
      xp: 0,
      revealed: false,
      locked: false,
      free: free,
      rewarded: false
    };
  }

  function kortItem() {
    if (!kortSession || kortSession.index >= kortSession.queue.length) return null;
    return kortSession.queue[kortSession.index];
  }

  function kortDirectionLabel(item) {
    return t(item.dir === 'no' ? 'kort.directionNo' : 'kort.directionEs');
  }

  function kortFront(item) {
    return item.dir === 'no' ? item.word.no : item.word.es;
  }

  function kortBack(item) {
    return item.dir === 'no' ? item.word.es : item.word.no;
  }

  function kortPaintStats() {
    var dueEl = document.getElementById('kort-due-count');
    var knownEl = document.getElementById('kort-known-count');
    if (dueEl) dueEl.textContent = tp('kort.due', kortDueCount());
    if (knownEl) knownEl.textContent = tp('kort.knownTotal', kortKnownTotal());
  }

  function kortStore(mode) {
    var item = kortItem();
    if (!item) return;
    var e = state.srs[item.sig] || { step: 0, due: todayKey() };
    if (mode === 'again') {
      e.step = 0;
      e.due = addDays(1);
      kortSession.again += 1;
    } else if (mode === 'known') {
      e.step = SRS_DAYS.length - 1;
      e.due = addDays(30);
      state.core.known[item.word.id] = true;
      kortSession.known += 1;
      kortSession.xp += 5;
      addXp(5);
    } else {
      var days = SRS_DAYS[Math.min(e.step, SRS_DAYS.length - 1)];
      e.step = Math.min(e.step + 1, SRS_DAYS.length - 1);
      e.due = addDays(days);
      kortSession.good += 1;
      kortSession.xp += 5;
      addXp(5);
      if (e.step >= 3) state.core.known[item.word.id] = true;
    }
    state.srs[item.sig] = e;
    markDay();
    save();
    refreshHud();
    kortPaintStats();
  }

  function kortFlip() {
    if (!kortSession || kortSession.locked) return;
    var card = document.getElementById('kort-card');
    if (!card) return;
    kortSession.revealed = !kortSession.revealed;
    card.classList.toggle('flipped', kortSession.revealed);
    sprintSfx('click');
  }

  function kortRate(mode) {
    if (!kortSession || kortSession.locked || !kortItem()) return;
    var card = document.getElementById('kort-card');
    kortSession.locked = true;
    kortStore(mode);
    sprintSfx(mode === 'again' ? 'wrong' : 'correct', mode === 'again' ? 0 : 3);
    if (card) card.classList.add(mode === 'known' ? 'fly-right' : mode === 'good' ? 'fly-up' : 'fly-left');
    setTimeout(function () {
      if (!kortSession) return;
      kortSession.index += 1;
      kortSession.revealed = false;
      kortSession.locked = false;
      paintKort();
    }, 260);
  }

  function kortAgain() {
    kortSession = kortBuild();
    kortPaintStats();
    paintKort();
  }

  function kortSummaryHTML() {
    var s = kortSession;
    if (!s.rewarded && s.total >= 10) {
      s.rewarded = true;
      s.xp += 10;
      addXp(10);
      save();
      refreshHud();
    }
    if (!s.celebrated) {
      s.celebrated = true;
      sprintConfetti(true);
      sprintSfx('finish');
    }
    return '<div class="kort-summary" role="status" aria-live="polite">' +
      '<div class="kort-summary-icon" aria-hidden="true">🎉</div>' +
      '<span class="eyebrow">' + esc(t('kort.eyebrow')) + '</span>' +
      '<h2>' + esc(t('kort.summaryTitle')) + '</h2>' +
      '<p>' + esc(t('kort.summaryText', { n: s.total, known: s.known, good: s.good, again: s.again })) + '</p>' +
      '<div class="kort-summary-stats">' +
      '  <div><b>' + s.known + '</b><small>' + esc(t('kort.known')) + '</small></div>' +
      '  <div><b>' + s.good + '</b><small>' + esc(t('kort.good')) + '</small></div>' +
      '  <div><b>' + s.again + '</b><small>' + esc(t('kort.again')) + '</small></div>' +
      '</div>' +
      '<p class="kort-summary-xp">+' + s.xp + ' XP</p>' +
      '<div class="kort-summary-actions">' +
      '  <button type="button" class="btn primary" data-kort-again>' + esc(t('kort.newRound')) + '</button>' +
      '  <a class="btn ghost" href="#/flashcards">' + esc(t('kort.back')) + '</a>' +
      '</div></div>';
  }

  function kortEmptyHTML() {
    return '<div class="kort-empty"><div class="kort-empty-icon">✅</div><h2>' + esc(t('kort.emptyTitle')) + '</h2>' +
      '<p>' + esc(t('kort.emptyText')) + '</p>' +
      '<div class="kort-summary-actions"><button type="button" class="btn primary" data-kort-again>' + esc(t('kort.free')) + '</button>' +
      '<a class="btn ghost" href="#/flashcards">' + esc(t('kort.back')) + '</a></div></div>';
  }

  function paintKort() {
    var stage = document.getElementById('kort-stage');
    if (!stage || !kortSession) return;
    if (!kortSession.total) { stage.innerHTML = kortEmptyHTML(); return; }
    if (kortSession.index >= kortSession.queue.length) { stage.innerHTML = kortSummaryHTML(); return; }
    var item = kortItem();
    if (!item) return;
    var w = item.word;
    var emoji = item.custom ? '🃏' : (KORT_EMOJI[w.cat] || '🗂️');
    var pct = Math.round((kortSession.index / kortSession.total) * 100);
    var front = kortFront(item);
    var back = kortBack(item);
    var frontNo = item.dir === 'no';
    var forms = w.forms ? '<p class="kort-forms"><b>' + esc(t('flash.forms')) + ':</b> ' + esc(w.forms) + '</p>' : '';
    var example = w.example ? '<p class="kort-example" lang="nb" dir="ltr">' + esc(w.example) + '</p>' : '';
    stage.innerHTML =
      '<div class="kort-hud">' +
      '  <span class="kort-progress">' + esc(t('kort.progress', { done: kortSession.index, total: kortSession.total })) + '</span>' +
      '  <span class="kort-pack">' + esc(item.pack.title) + '</span>' +
      '</div>' +
      '<div class="kort-progressbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="kort-stack" id="kort-stack">' +
      '  <div class="kort-ghost ghost-2"></div><div class="kort-ghost ghost-1"></div>' +
      '  <div class="kort-card' + (kortSession.revealed ? ' flipped' : '') + '" id="kort-card">' +
      '    <div class="kort-card-inner">' +
      '      <div class="kort-face front">' +
      '        <span class="kort-emoji" aria-hidden="true">' + emoji + '</span>' +
      '        <span class="kort-dir">' + esc(kortDirectionLabel(item)) + '</span>' +
      '        <p class="kort-word' + (frontNo ? '' : ' es') + '"' + (frontNo ? ' lang="nb" dir="ltr"' : ' dir="auto"') + '>' + esc(front) + '</p>' +
      (frontNo ? '<div class="kort-audio">' + say(w.no) + '</div>' : '') +
      '        <span class="kort-hint">' + esc(t('kort.tap')) + '</span>' +
      '      </div>' +
      '      <div class="kort-face back">' +
      '        <span class="kort-emoji" aria-hidden="true">' + emoji + '</span>' +
      '        <span class="kort-back-front"' + (frontNo ? ' lang="nb" dir="ltr"' : ' dir="auto"') + '>' + esc(front) + '</span>' +
      '        <p class="kort-word' + (frontNo ? ' es' : '') + '"' + (frontNo ? ' dir="auto"' : ' lang="nb" dir="ltr"') + '>' + esc(back) + '</p>' +
      forms + example +
      (!frontNo ? '<div class="kort-audio">' + say(w.no) + '</div>' : '') +
      '        <span class="kort-hint">' + esc(t('kort.swipe')) + '</span>' +
      '      </div>' +
      '    </div>' +
      '    <span class="kort-stamp stamp-again">' + esc(t('kort.again')) + '</span>' +
      '    <span class="kort-stamp stamp-known">' + esc(t('kort.known')) + '</span>' +
      '  </div>' +
      '</div>' +
      '<div class="kort-actions">' +
      '  <button type="button" class="kort-action again" data-kort-rate="again">✕ <span>' + esc(t('kort.again')) + '</span></button>' +
      '  <button type="button" class="kort-action good" data-kort-rate="good">↻ <span>' + esc(t('kort.good')) + '</span></button>' +
      '  <button type="button" class="kort-action known" data-kort-rate="known">✓ <span>' + esc(t('kort.known')) + '</span></button>' +
      '</div>' +
      '<p class="kort-swipe-hint">' + esc(t('kort.swipe')) + '</p>';
    bindKortCard();
  }

  function bindKortCard() {
    var card = document.getElementById('kort-card');
    if (!card) return;
    var startX = 0;
    var startY = 0;
    var dragging = false;
    var moved = false;
    var stampAgain = card.querySelector('.stamp-again');
    var stampKnown = card.querySelector('.stamp-known');
    card.addEventListener('pointerdown', function (e) {
      if (!kortSession || kortSession.locked) return;
      if (e.target.closest('[data-say], button, a')) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      card.classList.add('dragging');
      try { card.setPointerCapture(e.pointerId); } catch (err) { /* ignorar */ }
    });
    card.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      card.style.transform = 'translate(' + dx + 'px,' + (dy * 0.28) + 'px) rotate(' + (dx / 22) + 'deg)';
      if (stampAgain) stampAgain.style.opacity = Math.max(0, Math.min(1, -dx / 110));
      if (stampKnown) stampKnown.style.opacity = Math.max(0, Math.min(1, dx / 110));
    });
    card.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('dragging');
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      card.style.transform = '';
      if (stampAgain) stampAgain.style.opacity = '';
      if (stampKnown) stampKnown.style.opacity = '';
      if (dx > 90) kortRate('known');
      else if (dx < -90) kortRate('again');
      else if (dy < -70) { card.dataset.skipClick = '1'; kortFlip(); }
      else if (moved) card.dataset.skipClick = '1';
    });
    card.addEventListener('pointercancel', function () {
      dragging = false;
      card.classList.remove('dragging');
      card.style.transform = '';
      if (stampAgain) stampAgain.style.opacity = '';
      if (stampKnown) stampKnown.style.opacity = '';
    });
  }

  function shortKortKey(e) {
    if (!kortSession || kortSession.locked) return;
    if (e.key === ' ') { e.preventDefault(); kortFlip(); }
    else if (e.key === '1') { e.preventDefault(); kortRate('again'); }
    else if (e.key === '2') { e.preventDefault(); kortRate('good'); }
    else if (e.key === '3') { e.preventDefault(); kortRate('known'); }
  }

  function bindKortKeys() {
    if (kortKeyHandler) document.removeEventListener('keydown', kortKeyHandler);
    kortKeyHandler = shortKortKey;
    document.addEventListener('keydown', kortKeyHandler);
  }

  function kortStop() {
    kortSession = null;
    if (kortKeyHandler) {
      document.removeEventListener('keydown', kortKeyHandler);
      kortKeyHandler = null;
    }
  }

  function renderKort() {
    var due = kortDueCount();
    var known = kortKnownTotal();
    var total = flashPacks().reduce(function (n, p) { return n + p.words.length; }, 0);
    kortSession = kortBuild();
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/flashcards">' + esc(t('flash.title')) + '</a> <span>›</span> <span>' + esc(t('kort.title')) + '</span></div>' +
      '<section class="kort-hero">' +
      '  <div class="kort-hero-copy">' +
      '    <span class="eyebrow">' + esc(t('kort.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('kort.title')) + '</h1>' +
      '    <p>' + esc(t('kort.intro')) + '</p>' +
      '    <div class="kort-badges">' +
      '      <span>🗂️ ' + esc(t('kort.smart')) + '</span>' +
      '      <span id="kort-due-count">⏰ ' + esc(tp('kort.due', due)) + '</span>' +
      '      <span id="kort-known-count">✓ ' + esc(tp('kort.knownTotal', known)) + '</span>' +
      '    </div>' +
      '    <a class="btn ghost small kort-custom-link" href="#/kort/mis">🃏 ' + esc(t('kort.customLink')) + ' →</a>' +
      '  </div>' +
      '  <div class="kort-hero-side">' + sprintSoundHTML() + '</div>' +
      '</section>' +
      '<section class="kort-board">' +
      '  <div id="kort-stage"></div>' +
      '  <div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>' +
      '</section>';
    var stage = document.getElementById('kort-stage');
    if (stage) {
      stage.addEventListener('click', function (e) {
        if (e.target.closest('[data-say]')) return;
        var rate = e.target.closest('[data-kort-rate]');
        if (rate) { kortRate(rate.getAttribute('data-kort-rate')); return; }
        if (e.target.closest('[data-kort-again]')) { kortAgain(); return; }
        var cardEl = e.target.closest('#kort-card');
        if (cardEl) {
          if (cardEl.dataset.skipClick) { delete cardEl.dataset.skipClick; return; }
          kortFlip();
        }
      });
    }
    bindKortKeys();
    paintKort();
  }

  /* =======================================================
     Mis tarjetas: tarjetas propias e importación de texto
     ======================================================= */

  var kortImportMatches = [];
  var kortImportUnknown = 0;

  function kortCardId() {
    return 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function kortAddCustom(no, es, example) {
    no = String(no || '').trim();
    es = String(es || '').trim();
    example = String(example || '').trim();
    if (!no || !es) return { error: t('kort.customMissing') };
    if (no.length > 120 || es.length > 160 || example.length > 240) return { error: t('kort.customTooLong') };
    var key = pronNorm(no) + '|' + pronNorm(es);
    var exists = state.kort.custom.some(function (c) {
      return pronNorm(c.no) + '|' + pronNorm(c.es) === key;
    });
    if (exists) return { error: t('kort.customDuplicate') };
    state.kort.custom.unshift({
      id: kortCardId(), no: no, es: es, example: example, createdAt: Date.now()
    });
    save();
    return { ok: true };
  }

  function kortRemoveCustom(id) {
    state.kort.custom = state.kort.custom.filter(function (c) { return c.id !== id; });
    delete state.srs[flashSig('custom', id)];
    delete state.core.known[id];
    save();
  }

  function kortCustomListHTML() {
    if (!state.kort.custom.length) {
      return '<p class="kort-empty-list">' + esc(t('kort.customEmpty')) + '</p>';
    }
    return state.kort.custom.map(function (c) {
      return '<div class="kort-custom-item">' +
        '<span class="kort-custom-emoji" aria-hidden="true">🃏</span>' +
        '<div class="kort-custom-main"><b lang="nb" dir="ltr">' + esc(c.no) + '</b>' +
        '<span dir="auto">' + esc(c.es) + '</span>' +
        (c.example ? '<small lang="nb" dir="ltr">' + esc(c.example) + '</small>' : '') +
        '</div>' +
        '<div class="kort-custom-actions">' + say(c.no) +
        '<button type="button" class="kort-delete" data-kort-delete="' + esc(c.id) + '" aria-label="' + esc(t('kort.customDelete')) + '">✕</button></div>' +
        '</div>';
    }).join('');
  }

  function kortCustomCount() {
    return state.kort.custom.length;
  }

  function kortUpdateCounts() {
    var n = kortCustomCount();
    var total = document.getElementById('kort-custom-total');
    var badge = document.getElementById('kort-custom-count');
    if (total) total.textContent = tp('kort.customCount', n);
    if (badge) badge.textContent = String(n);
  }

  function kortDictionary() {
    var dict = {};
    var seen = {};
    function add(word) {
      if (!word || !word.no || !word.es) return;
      var key = pronNorm(word.no);
      if (!key || seen[key]) return;
      seen[key] = true;
      dict[key] = { no: String(word.no), es: String(word.es) };
    }
    (CORE.packs || []).forEach(function (pack) {
      (pack.words || []).forEach(add);
    });
    LESSONS.forEach(function (lesson) {
      (lesson.vocab || []).forEach(add);
    });
    return dict;
  }

  function kortScanImport(text) {
    var dict = kortDictionary();
    var tokens = String(text || '').toLowerCase().match(/[a-zæøåäöüéèêç]+/g) || [];
    var seen = {};
    var matches = [];
    var unknown = 0;
    tokens.forEach(function (token) {
      if (seen[token]) return;
      seen[token] = true;
      if (dict[token]) {
        var already = state.kort.custom.some(function (c) { return pronNorm(c.no) === token; });
        if (!already) matches.push(dict[token]);
      } else {
        unknown += 1;
      }
    });
    kortImportMatches = matches.slice(0, 40);
    kortImportUnknown = unknown;
    return kortImportMatches;
  }

  function kortImportResultsHTML() {
    if (!kortImportMatches.length) {
      return '<p class="kort-empty-list">' + esc(t('kort.importNone')) + '</p>' +
        (kortImportUnknown ? '<p class="kort-unknown">' + esc(t('kort.importUnknown', { n: kortImportUnknown })) + '</p>' : '');
    }
    return '<p class="kort-import-summary">' + esc(t('kort.importFound', { n: kortImportMatches.length })) + '</p>' +
      '<div class="kort-import-list">' + kortImportMatches.map(function (m, i) {
        return '<label class="kort-import-item"><input type="checkbox" data-import-i="' + i + '" checked>' +
          '<span><b lang="nb" dir="ltr">' + esc(m.no) + '</b><small>' + esc(m.es) + '</small></span></label>';
      }).join('') + '</div>' +
      (kortImportUnknown ? '<p class="kort-unknown">' + esc(t('kort.importUnknown', { n: kortImportUnknown })) + '</p>' : '') +
      '<button type="button" class="btn primary" data-import-add>' + esc(t('kort.importAdd')) + '</button>';
  }

  function bindKortCustom() {
    var form = document.getElementById('kort-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var no = document.getElementById('kort-no').value;
        var es = document.getElementById('kort-es').value;
        var ex = document.getElementById('kort-example').value;
        var res = kortAddCustom(no, es, ex);
        var msg = document.getElementById('kort-form-msg');
        if (res.error) {
          if (msg) msg.textContent = res.error;
          return;
        }
        form.reset();
        if (msg) msg.textContent = t('kort.customAdded');
        var list = document.getElementById('kort-custom-list');
        if (list) list.innerHTML = kortCustomListHTML();
        kortUpdateCounts();
      });
    }
    var scan = document.getElementById('kort-scan');
    if (scan) {
      scan.addEventListener('click', function () {
        var area = document.getElementById('kort-import-text');
        var results = document.getElementById('kort-import-results');
        if (!area || !results) return;
        kortScanImport(area.value);
        results.hidden = false;
        results.innerHTML = kortImportResultsHTML();
        sprintSfx('click');
      });
    }
    var list = document.getElementById('kort-custom-list');
    if (list) {
      list.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-kort-delete]');
        if (!btn) return;
        kortRemoveCustom(btn.getAttribute('data-kort-delete'));
        list.innerHTML = kortCustomListHTML();
        kortUpdateCounts();
      });
    }
    var results = document.getElementById('kort-import-results');
    if (results) {
      results.addEventListener('click', function (e) {
        if (!e.target.closest('[data-import-add]')) return;
        var checked = results.querySelectorAll('input[data-import-i]:checked');
        var added = 0;
        checked.forEach(function (cb) {
          var m = kortImportMatches[Number(cb.getAttribute('data-import-i'))];
          if (!m) return;
          var res = kortAddCustom(m.no, m.es, '');
          if (res.ok) added += 1;
        });
        results.innerHTML = '<p class="kort-notice">' + esc(t('kort.importAdded', { n: added })) + '</p>';
        var listEl = document.getElementById('kort-custom-list');
        if (listEl) listEl.innerHTML = kortCustomListHTML();
        kortUpdateCounts();
        sprintSfx(added ? 'correct' : 'click');
      });
    }
  }

  function renderKortCards() {
    ensureKort();
    kortImportMatches = [];
    kortImportUnknown = 0;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/kort">' + esc(t('kort.title')) + '</a> <span>›</span> <span>' + esc(t('kort.customTitle')) + '</span></div>' +
      '<section class="kort-hero kort-custom-hero">' +
      '  <div class="kort-hero-copy">' +
      '    <span class="eyebrow">' + esc(t('kort.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('kort.customTitle')) + '</h1>' +
      '    <p>' + esc(t('kort.customIntro')) + '</p>' +
      '    <div class="kort-badges">' +
      '      <span>🃏 <span id="kort-custom-total">' + esc(tp('kort.customCount', kortCustomCount())) + '</span></span>' +
      '      <span>💡 ' + esc(t('kort.customReviewHint')) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="kort-hero-side">' + sprintSoundHTML() + '<a class="btn ghost small" href="#/kort">' + esc(t('kort.reviewCustom')) + ' →</a></div>' +
      '</section>' +
      '<div class="kort-custom-layout">' +
      '  <section class="card kort-form-card">' +
      '    <h2>' + esc(t('kort.customAddTitle')) + '</h2>' +
      '    <form id="kort-form">' +
      '      <label class="kort-field"><span>' + esc(t('kort.customNo')) + '</span><input id="kort-no" type="text" maxlength="120" required autocomplete="off"></label>' +
      '      <label class="kort-field"><span>' + esc(t('kort.customEs')) + '</span><input id="kort-es" type="text" maxlength="160" required autocomplete="off"></label>' +
      '      <label class="kort-field"><span>' + esc(t('kort.customExample')) + '</span><input id="kort-example" type="text" maxlength="240" autocomplete="off"></label>' +
      '      <button type="submit" class="btn primary">' + esc(t('kort.customSave')) + '</button>' +
      '      <p class="kort-msg" id="kort-form-msg" aria-live="polite"></p>' +
      '    </form>' +
      '  </section>' +
      '  <section class="card kort-import-card">' +
      '    <h2>' + esc(t('kort.importTitle')) + '</h2>' +
      '    <p class="kort-muted">' + esc(t('kort.importIntro')) + '</p>' +
      '    <textarea id="kort-import-text" class="kort-textarea" rows="6" placeholder="' + esc(t('kort.importPlaceholder')) + '"></textarea>' +
      '    <button type="button" class="btn ghost" id="kort-scan">' + esc(t('kort.importScan')) + '</button>' +
      '    <div id="kort-import-results" class="kort-import-results" hidden></div>' +
      '  </section>' +
      '</div>' +
      '<section class="card kort-custom-list-card">' +
      '  <div class="kort-custom-head"><h2>' + esc(t('kort.customTitle')) + ' <span id="kort-custom-count">' + kortCustomCount() + '</span></h2>' +
      '  <a class="btn ghost small" href="#/kort">' + esc(t('kort.reviewCustom')) + '</a></div>' +
      '  <div id="kort-custom-list">' + kortCustomListHTML() + '</div>' +
      '</section>';
    bindKortCustom();
  }

  /* =======================================================
     Gramática: referencia A0–A2
     ======================================================= */


  function grammarTopic(id) {
    return GRAMMAR.topics.find(function (t) { return t.id === id; }) || null;
  }

  function grammarCard(topic) {
    var st = state.grammar.topics[topic.id];
    return '<a class="grammar-card" href="#/gramatica/' + topic.id + '">' +
      '<div class="grammar-card-top"><span class="grammar-emoji">' + topic.emoji + '</span>' +
      '<span class="chip plain">' + esc(topic.level) + '</span></div>' +
      '<h3>' + esc(topic.title) + '</h3>' +
      '<p>' + esc(topic.subtitle) + '</p>' +
      '<div class="foot">' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('grammar.new')) + '</span>') +
      '<span class="chip plain">' + esc(tp('lesson.exercises', topic.exercises.length)) + '</span>' +
      '</div></a>';
  }

  function addGrammarPractice() {
    if (!GRAMMAR || GRAMMAR._practiceAdded) return;
    var base = window.GRAMMAR_PRACTICE || {};
    var extra = window.GRAMMAR_PRACTICE_EXTRA || {};
    GRAMMAR.topics.forEach(function (topic) {
      var list = (base[topic.id] || []).concat(extra[topic.id] || []);
      if (list.length) topic.exercises = list;
    });
    GRAMMAR._practiceAdded = true;
  }

  function grammarAllExercises() {
    var out = [];
    GRAMMAR.topics.forEach(function (topic) {
      (topic.exercises || []).forEach(function (item) { out.push(item); });
    });
    return out;
  }

  function renderGrammarPractice(mode) {
    var challenge = mode === 'reto';
    var count = challenge ? 10 : 20;
    var title = challenge ? t('grammar.challengeTitle') : t('grammar.practiceTitle');
    var intro = challenge ? t('grammar.challengeIntro') : t('grammar.practiceIntro');
    var items = shuffle(grammarAllExercises()).slice(0, count);
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/gramatica">' + esc(t('grammar.title')) + '</a> <span>›</span> <span>' + esc(title) + '</span></div>' +
      '<section class="colo-intro grammar-intro">' +
      '  <span class="eyebrow">' + esc(t('grammar.eyebrow')) + '</span>' +
      '  <h1>' + esc(title) + '</h1>' +
      '  <p>' + esc(intro) + '</p>' +
      '</section>' +
      '<section class="card"><div id="grammar-practice-mount"></div></section>' +
      '<div class="actions"><a class="btn ghost" href="#/gramatica">' + esc(t('grammar.practiceBack')) + '</a></div>';
    var mount = document.getElementById('grammar-practice-mount');
    runExercises(mount, items, {
      challenge: challenge,
      label: challenge ? t('grammar.challengeLabel') : t('grammar.practiceLabel'),
      onDone: function (res) {
        addXp(res.correct * 10);
        markDay();
        save();
        refreshHud();
        if (mount) mount.insertAdjacentHTML('beforeend', '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
      }
    });
  }

  function renderGrammar() {
    var levels = [];
    GRAMMAR.topics.forEach(function (t) {
      if (levels.indexOf(t.level) === -1) levels.push(t.level);
    });
    var done = GRAMMAR.topics.filter(function (t) { return state.grammar.topics[t.id]; }).length;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('grammar.title')) + '</span></div>' +
      '<section class="colo-intro grammar-intro">' +
      '  <span class="eyebrow">' + esc(t('grammar.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('grammar.title')) + '</h1>' +
      '  <p>' + esc(t('grammar.intro', { n: GRAMMAR.topics.length })) + '</p>' +
      '  <div class="story-progress"><span>' + esc(t('grammar.progress', { done: done, total: GRAMMAR.topics.length })) + '</span>' +
      '    <span class="meter"><i style="width:' + Math.round((done / GRAMMAR.topics.length) * 100) + '%"></i></span></div>' +
      '  <div class="fun-banner-actions story-actions"><a class="btn primary" href="#/gramatica/practica">' + esc(t('grammar.practiceCta')) + ' →</a>' +
      '  <a class="btn ghost" href="#/gramatica/reto">' + esc(t('grammar.challengeCta')) + ' →</a></div>' +
      '</section>' +
      levels.map(function (lv) {
        var list = GRAMMAR.topics.filter(function (t) { return t.level === lv; });
        return '<h2 class="section-title">' + esc(lv) + ' <span>' + esc(t('grammar.levelSub', { n: list.length })) + '</span></h2>' +
          '<div class="grammar-grid">' + list.map(grammarCard).join('') + '</div>';
      }).join('');
  }

  function renderGrammarTopic(topic) {
    if (!topic) { renderGrammar(); return; }
    var st = state.grammar.topics[topic.id];
    var pos = GRAMMAR.topics.indexOf(topic);
    var prev = pos > 0 ? GRAMMAR.topics[pos - 1] : null;
    var next = pos > -1 && pos < GRAMMAR.topics.length - 1 ? GRAMMAR.topics[pos + 1] : null;

    app.innerHTML =
      '<div class="crumbs"><a href="#/gramatica">' + esc(t('grammar.title')) + '</a> <span>›</span> <span>' + esc(topic.title) + '</span></div>' +
      '<header class="gra-head">' +
      '  <div class="kicker"><span class="emoji">' + topic.emoji + '</span>' +
      '    <span class="chip">' + esc(topic.level) + '</span>' +
      '    <span class="chip plain">' + esc(tp('lesson.exercises', topic.exercises.length)) + '</span></div>' +
      '  <h1>' + esc(topic.title) + '</h1>' +
      '  <p class="lead">' + esc(topic.subtitle) + '</p>' +
      '  <p class="gra-intro">' + esc(topic.intro) + '</p>' +
      '</header>' +

      '<section class="card gra-card"><h2>' + esc(t('grammar.rule')) + '</h2>' +
      '<ul class="gra-notes">' + topic.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></section>' +

      '<section class="card gra-card"><h2>' + esc(t('grammar.examples')) + '</h2>' +
      '<div class="phrases gra-examples">' + topic.examples.map(function (e) {
        return '<div class="phrase">' + say(e.no) +
          '<span class="txt"><span class="no">' + esc(e.no) + '</span>' +
          '<span class="es">' + esc(e.es) + '</span></span></div>';
      }).join('') + '</div></section>' +

      '<section class="card gra-card gra-mistake"><h2>' + esc(t('grammar.mistake')) + '</h2>' +
      '<p class="gra-wrong">✗ ' + esc(topic.mistake.wrong) + '</p>' +
      '<p class="gra-right">✓ ' + esc(topic.mistake.right) + ' ' + say(topic.mistake.right) + '</p>' +
      '<p class="muted">' + esc(topic.mistake.why) + '</p></section>' +

      '<section class="card gra-card" id="gra-practice"><h2>' + esc(t('grammar.practice')) + '</h2>' +
      '<p class="gra-extra">' + esc(t('grammar.extraNote')) + '</p><div id="gra-ex-mount"></div></section>' +

      '<nav class="story-nav">' +
      (prev ? '<a class="btn ghost" href="#/gramatica/' + prev.id + '">← ' + esc(t('grammar.prev', { title: prev.title })) + '</a>' : '<span></span>') +
      '<a class="btn ghost" href="#/gramatica">' + esc(t('grammar.all')) + '</a>' +
      (next ? '<a class="btn ghost" href="#/gramatica/' + next.id + '">' + esc(t('grammar.nextTopic', { title: next.title })) + ' →</a>' : '<span class="story-more">' + esc(t('grammar.end')) + '</span>') +
      '</nav>';

    var mount = document.getElementById('gra-ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-gra-ex">' + esc(t('grammar.start', { n: topic.exercises.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('grammar.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-gra-ex').addEventListener('click', function () {
      document.getElementById('gra-practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, topic.exercises, {
        label: t('grammar.label', { title: topic.title }),
        onDone: function (res) {
          var prevSt = state.grammar.topics[topic.id];
          state.grammar.topics[topic.id] = {
            best: Math.max(prevSt ? prevSt.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();
          topic.exercises.forEach(function (item, i) {
            var sig = 'grammar#' + topic.id + '#' + i;
            if (res.failed.indexOf(item) > -1) addReview(sig);
            else removeReview(sig);
          });
          save();
          refreshHud();
          var box = mount.querySelector('.result');
          if (box) box.insertAdjacentHTML('beforeend',
            '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
        }
      });
    });
  }

  /* =======================================================
     Juegos: Dagens ord
     ======================================================= */

  var WORDLE_VALID = null;

  function wordleAnswers() {
    var seen = {};
    var out = [];
    CORE.packs.forEach(function (p) {
      (p.words || []).forEach(function (w) {
        if (/^[a-zæøå]{5}$/.test(w.no) && !seen[w.no]) {
          seen[w.no] = true;
          out.push({ no: w.no, es: w.es });
        }
      });
    });
    return out;
  }

  function wordleIsValid(word) {
    if (!WORDLE_VALID) {
      WORDLE_VALID = {};
      (GAMES.dagensOrd.valid || []).forEach(function (w) { WORDLE_VALID[w] = true; });
      wordleAnswers().forEach(function (w) { WORDLE_VALID[w.no] = true; });
    }
    return !!WORDLE_VALID[word];
  }

  function wordleHash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  function wordleYesterday() {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return todayKey(d);
  }

  function wordleEvaluate(guess, answer) {
    var result = [];
    var left = answer.split('');
    var i;
    for (i = 0; i < 5; i++) {
      if (guess[i] === answer[i]) {
        result[i] = 'correct';
        left[i] = null;
      }
    }
    for (i = 0; i < 5; i++) {
      if (result[i]) continue;
      var j = left.indexOf(guess[i]);
      if (j > -1) {
        result[i] = 'present';
        left[j] = null;
      } else {
        result[i] = 'absent';
      }
    }
    return result;
  }

  function wordleKeys(guesses, answer) {
    var rank = { absent: 1, present: 2, correct: 3 };
    var map = {};
    guesses.forEach(function (guess) {
      var ev = wordleEvaluate(guess, answer);
      guess.split('').forEach(function (ch, i) {
        if (!map[ch] || rank[ev[i]] > rank[map[ch]]) map[ch] = ev[i];
      });
    });
    return map;
  }

  function wordleInit(mode) {
    var answers = wordleAnswers();
    if (!answers.length) { wordle = null; return false; }
    var g = state.games.dagensOrd;
    var today = todayKey();
    if (mode !== 'practice') {
      if (g.date !== today) {
        g.date = today;
        g.guesses = [];
        g.status = 'playing';
        save();
      }
    }
    var answer;
    var guesses = [];
    var status = 'playing';
    if (mode === 'practice') {
      answer = answers[Math.floor(Math.random() * answers.length)];
    } else {
      answer = answers[wordleHash(today) % answers.length];
      guesses = g.guesses.slice();
      status = g.status;
    }
    wordle = {
      active: true,
      mode: mode === 'practice' ? 'practice' : 'daily',
      answer: answer,
      guesses: guesses,
      status: status,
      current: '',
      message: '',
      copied: false
    };
    wordle.keyStates = wordleKeys(guesses, answer.no);
    return true;
  }

  function wordleFinish(win) {
    if (!wordle || wordle.mode !== 'daily') return;
    var g = state.games.dagensOrd;
    var today = todayKey();
    g.status = win ? 'won' : 'lost';
    g.guesses = wordle.guesses.slice();
    if (win) {
      g.played += 1;
      g.wins += 1;
      if (g.lastWin !== today) {
        g.streak = g.lastWin === wordleYesterday() ? (g.streak || 0) + 1 : 1;
        g.lastWin = today;
      }
      g.best = Math.max(g.best || 0, g.streak);
      var idx = Math.min(5, Math.max(0, wordle.guesses.length - 1));
      g.distribution[idx] = (g.distribution[idx] || 0) + 1;
    } else {
      g.played += 1;
      g.streak = 0;
    }
    save();
  }

  function wordleStatsHTML() {
    var g = state.games.dagensOrd;
    var pct = g.played ? Math.round((g.wins / g.played) * 100) : 0;
    var max = 1;
    g.distribution.forEach(function (n) { if (n > max) max = n; });
    return '<div class="wordle-stats">' +
      '<div><b>' + g.played + '</b><span>' + esc(t('wordle.played')) + '</span></div>' +
      '<div><b>' + pct + '%</b><span>' + esc(t('wordle.winPct')) + '</span></div>' +
      '<div><b>' + g.streak + '</b><span>' + esc(t('wordle.streak')) + '</span></div>' +
      '<div><b>' + g.best + '</b><span>' + esc(t('wordle.best')) + '</span></div>' +
      '</div>' +
      '<div class="wordle-dist"><h3>' + esc(t('wordle.distribution')) + '</h3>' +
      g.distribution.map(function (n, i) {
        return '<div class="wordle-dist-row"><span>' + (i + 1) + '</span>' +
          '<i style="width:' + (n ? Math.max(4, Math.round((n / max) * 100)) : 0) + '%"></i>' +
          '<b>' + n + '</b></div>';
      }).join('') + '</div>';
  }

  function wordleBoardHTML() {
    var rows = [];
    for (var r = 0; r < 6; r++) {
      var guess = r < wordle.guesses.length ? wordle.guesses[r] : (r === wordle.guesses.length ? wordle.current : '');
      var ev = r < wordle.guesses.length ? wordleEvaluate(guess, wordle.answer.no) : [];
      var cells = [];
      for (var c = 0; c < 5; c++) {
        var ch = guess[c] || '';
        var cls = 'wordle-tile';
        if (ch) cls += ' filled';
        if (r < wordle.guesses.length) cls += ' ' + ev[c];
        cells.push('<div class="' + cls + '">' + esc(ch) + '</div>');
      }
      rows.push('<div class="wordle-row' + (r === wordle.guesses.length && wordle.status === 'playing' ? ' current' : '') + '">' + cells.join('') + '</div>');
    }
    return rows.join('');
  }

  function wordleKeyboardHTML() {
    var rows = ['qwertyuiopå', 'asdfghjkløæ', 'zxcvbnm'];
    return rows.map(function (row, ri) {
      var keys = row.split('').map(function (ch) {
        var stateCls = wordle.keyStates[ch] || '';
        return '<button class="wordle-key ' + stateCls + '" type="button" data-k="' + ch + '"' +
          (wordle.status !== 'playing' ? ' disabled' : '') + '>' + esc(ch) + '</button>';
      }).join('');
      if (ri === 2) {
        keys = '<button class="wordle-key wide" type="button" data-k="enter" aria-label="' + esc(t('wordle.enter')) + '"' +
          (wordle.status !== 'playing' ? ' disabled' : '') + '>⏎</button>' + keys +
          '<button class="wordle-key wide" type="button" data-k="delete" aria-label="' + esc(t('wordle.delete')) + '"' +
          (wordle.status !== 'playing' ? ' disabled' : '') + '>⌫</button>';
      }
      return '<div class="wordle-keyrow">' + keys + '</div>';
    }).join('');
  }

  function wordleStatusHTML() {
    if (wordle.status === 'playing') {
      return '<p class="wordle-help">' + esc(t('wordle.help')) + '</p>';
    }
    var won = wordle.status === 'won';
    return '<div class="wordle-result ' + (won ? 'won' : 'lost') + '">' +
      '<h2>' + esc(won ? t('wordle.win') : t('wordle.lose')) + '</h2>' +
      '<p>' + esc(t('wordle.answer')) + ' <b dir="ltr">' + esc(wordle.answer.no) + '</b> ' + say(wordle.answer.no) + '</p>' +
      '<p class="wordle-translation">' + esc(wordle.answer.es) + '</p>' +
      (wordle.mode === 'daily' ? '<p class="wordle-tomorrow">' + esc(t('wordle.tomorrow')) + '</p>' : '') +
      '<div class="actions">' +
      (wordle.mode === 'daily' ? '<button class="btn primary" type="button" id="wordle-share">' + esc(wordle.copied ? t('wordle.copied') : t('wordle.share')) + '</button>' : '') +
      '<button class="btn ghost" type="button" id="wordle-new">' + esc(wordle.mode === 'daily' ? t('wordle.tryPractice') : t('wordle.newPractice')) + '</button>' +
      '</div></div>';
  }

  function paintWordle() {
    if (!wordle) return;
    var grid = document.getElementById('wordle-grid');
    var keys = document.getElementById('wordle-keys');
    var status = document.getElementById('wordle-status');
    var msg = document.getElementById('wordle-message');
    var stats = document.getElementById('wordle-stats');
    if (grid) grid.innerHTML = wordleBoardHTML();
    if (keys) keys.innerHTML = wordleKeyboardHTML();
    if (status) status.innerHTML = wordleStatusHTML();
    if (msg) msg.textContent = wordle.message || '';
    if (stats) stats.innerHTML = wordleStatsHTML();
  }

  function wordleShare() {
    if (!wordle || wordle.mode !== 'daily' || wordle.status === 'playing') return;
    var rows = wordle.guesses.map(function (guess) {
      return wordleEvaluate(guess, wordle.answer.no).map(function (x) {
        return x === 'correct' ? '🟩' : x === 'present' ? '🟨' : '⬛';
      }).join('');
    }).join('\n');
    var text = 'Norsk Kjekt · Dagens ord ' + todayKey() + '\n' + wordle.guesses.length + '/6\n' + rows;
    function done() {
      wordle.copied = true;
      paintWordle();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        wordle.message = text;
        paintWordle();
      });
    } else {
      wordle.message = text;
      paintWordle();
    }
  }

  function wordleSubmit() {
    if (!wordle || wordle.status !== 'playing') return;
    var guess = wordle.current;
    if (guess.length < 5) {
      wordle.message = t('wordle.notEnough');
      paintWordle();
      return;
    }
    if (!wordleIsValid(guess)) {
      wordle.message = t('wordle.notInList');
      paintWordle();
      return;
    }
    if (wordle.guesses.indexOf(guess) > -1) {
      wordle.message = t('wordle.already');
      paintWordle();
      return;
    }
    wordle.guesses.push(guess);
    wordle.current = '';
    wordle.message = '';
    wordle.keyStates = wordleKeys(wordle.guesses, wordle.answer.no);
    if (guess === wordle.answer.no) {
      wordle.status = 'won';
      wordleFinish(true);
    } else if (wordle.guesses.length >= 6) {
      wordle.status = 'lost';
      wordleFinish(false);
    } else if (wordle.mode === 'daily') {
      save();
    }
    paintWordle();
  }

  function wordlePress(key) {
    if (!wordle || wordle.status !== 'playing') return;
    key = String(key).toLowerCase();
    if (key === 'enter') { wordleSubmit(); return; }
    if (key === 'delete' || key === 'backspace') {
      wordle.current = wordle.current.slice(0, -1);
      wordle.message = '';
      paintWordle();
      return;
    }
    if (/^[a-zæøå]$/.test(key) && wordle.current.length < 5) {
      wordle.current += key;
      wordle.message = '';
      paintWordle();
    }
  }

  /* =======================================================
     Norsk Sprint: juego rápido con combo, sonidos y estrellas
     ======================================================= */

  var SPRINT_TYPES = ['no-es', 'es-no', 'listen'];
  var sprintRun = null;
  var sprintKeyHandler = null;
  var sprintAudioCtx = null;
  var sprintSfxOn = true;
  try { sprintSfxOn = localStorage.getItem('norsk-kjekt-sfx') !== 'off'; } catch (e) { /* modo privado */ }

  function sprintStages() {
    return (CORE.packs || []).filter(function (p) {
      return p && !p.soon && p.words && p.words.length;
    }).map(function (p, i) {
      return { id: String(p.id), num: i + 1, title: p.title, level: p.level || '', pack: p };
    });
  }

  function sprintPool(pack) {
    var seen = {};
    return (pack.words || []).filter(function (w) {
      var no = String(w.no || '').trim();
      var es = String(w.es || '').trim();
      if (!no || !es || no.length > 34 || es.length > 90) return false;
      var key = pronNorm(no) + '|' + pronNorm(es);
      if (seen[key]) return false;
      seen[key] = 1;
      return true;
    });
  }

  function sprintAllWords() {
    var out = [];
    sprintStages().forEach(function (stage) {
      sprintPool(stage.pack).forEach(function (word) {
        out.push({ word: word, stage: stage });
      });
    });
    return out;
  }

  function sprintStageById(id) {
    return sprintStages().find(function (s) { return s.id === String(id); }) || null;
  }

  function sprintUnlocked(index, stages) {
    if (index <= 0) return true;
    var prev = stages[index - 1];
    return prev ? (Number(state.sprint.stars[prev.id]) || 0) > 0 : false;
  }

  function sprintTotalStars() {
    return Object.keys(state.sprint.stars).reduce(function (n, id) {
      return n + (Number(state.sprint.stars[id]) || 0);
    }, 0);
  }

  function sprintStars(n) {
    var out = '';
    for (var i = 1; i <= 3; i++) out += i <= n ? '★' : '☆';
    return out;
  }

  function sprintHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function sprintRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function sprintShuffle(arr, rng) {
    var a = arr.slice();
    var r = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function sprintUnique(arr) {
    var seen = {};
    return arr.filter(function (v) {
      if (seen[v]) return false;
      seen[v] = true;
      return true;
    });
  }

  function sprintBuildQuestion(item, pool, type, rng) {
    var word = item.word;
    var key = type === 'no-es' ? 'es' : 'no';
    var answer = String(word[key] || '');
    var candidates = [];
    pool.forEach(function (it) {
      var v = String(it.word[key] || '');
      if (v && v !== answer) candidates.push(v);
    });
    if (candidates.length < 3) {
      sprintAllWords().forEach(function (it) {
        var v = String(it.word[key] || '');
        if (v && v !== answer) candidates.push(v);
      });
    }
    candidates = sprintUnique(candidates);
    candidates = sprintShuffle(candidates, rng).slice(0, 3);
    var options = sprintShuffle([answer].concat(candidates), rng);
    return {
      type: type,
      word: word,
      stage: item.stage,
      prompt: type === 'no-es' ? String(word.no) : type === 'es-no' ? String(word.es) : '',
      audio: String(word.no),
      answer: answer,
      options: options
    };
  }

  function sprintBuildRun(stage, daily) {
    var rng = daily ? sprintRng(sprintHash(todayKey() + '|sprint')) : Math.random;
    var items = [];
    if (daily) {
      var all = sprintAllWords();
      var used = {};
      sprintStages().forEach(function (st) {
        var pool = sprintPool(st.pack);
        if (!pool.length) return;
        var pick = pool[Math.floor(rng() * pool.length)];
        var key = String(pick.id || pick.no);
        if (!used[key]) {
          used[key] = true;
          items.push({ word: pick, stage: st });
        }
      });
      var guard = 0;
      while (items.length < 10 && all.length && guard < 200) {
        guard++;
        var it = all[Math.floor(rng() * all.length)];
        var k = String(it.word.id || it.word.no);
        if (used[k]) continue;
        used[k] = true;
        items.push(it);
      }
    } else {
      var pool = sprintPool(stage.pack);
      var picks = sprintShuffle(pool, rng).slice(0, 10);
      items = picks.map(function (w) { return { word: w, stage: stage }; });
    }
    var questions = items.map(function (item, i) {
      var type = SPRINT_TYPES[(i + Math.floor(rng() * 3)) % SPRINT_TYPES.length];
      return sprintBuildQuestion(item, items, type, rng);
    });
    return {
      mode: daily ? 'daily' : 'stage',
      stage: stage || null,
      stageId: daily ? 'diario' : stage.id,
      title: daily ? t('sprint.dailyTitle') : stage.title,
      questions: questions,
      total: questions.length,
      index: 0,
      correct: 0,
      combo: 0,
      bestCombo: 0,
      chosen: -1,
      answered: false,
      wasCorrect: false,
      lastGain: 0,
      xpEarned: 0,
      bonus: 0,
      wrong: [],
      marked: false,
      done: false,
      stars: 0,
      newRecord: false,
      unlockedNext: false,
      nextStage: null
    };
  }

  function sprintSoundButtonHTML() {
    return '<button type="button" class="sprint-sound" data-sprint-sound aria-pressed="' +
      (sprintSfxOn ? 'true' : 'false') + '" title="' + esc(t(sprintSfxOn ? 'sprint.soundOn' : 'sprint.soundOff')) + '">' +
      (sprintSfxOn ? '🔊' : '🔇') + ' <span>' + esc(t('sprint.sfx')) + '</span></button>';
  }

  function sprintToggleSound() {
    sprintSfxOn = !sprintSfxOn;
    try { localStorage.setItem('norsk-kjekt-sfx', sprintSfxOn ? 'on' : 'off'); } catch (e) { /* modo privado */ }
    document.querySelectorAll('[data-sprint-sound]').forEach(function (btn) {
      btn.textContent = (sprintSfxOn ? '🔊 ' : '🔇 ') + t('sprint.sfx');
      btn.setAttribute('aria-pressed', sprintSfxOn ? 'true' : 'false');
      btn.title = t(sprintSfxOn ? 'sprint.soundOn' : 'sprint.soundOff');
    });
    if (sprintSfxOn) sprintSfx('click');
  }

  function sprintTone(ctx, freq, start, duration, type, volume) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  function sprintSfx(kind, combo) {
    if (!sprintSfxOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!sprintAudioCtx) sprintAudioCtx = new Ctx();
      if (sprintAudioCtx.state === 'suspended') sprintAudioCtx.resume();
      var t0 = sprintAudioCtx.currentTime + 0.01;
      if (kind === 'correct') {
        sprintTone(sprintAudioCtx, 660, t0, 0.11, 'sine', 0.07);
        sprintTone(sprintAudioCtx, 990, t0 + 0.08, 0.13, 'sine', 0.06);
        if (combo > 1) sprintTone(sprintAudioCtx, 990 + Math.min(combo, 8) * 35, t0 + 0.17, 0.1, 'triangle', 0.04);
      } else if (kind === 'wrong') {
        var osc = sprintAudioCtx.createOscillator();
        var gain = sprintAudioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, t0);
        osc.frequency.exponentialRampToValueAtTime(110, t0 + 0.2);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.045, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        osc.connect(gain); gain.connect(sprintAudioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.25);
      } else if (kind === 'finish') {
        [523, 659, 784, 1046].forEach(function (f, i) {
          sprintTone(sprintAudioCtx, f, t0 + i * 0.1, 0.17, 'triangle', 0.06);
        });
      } else if (kind === 'star') {
        sprintTone(sprintAudioCtx, 1200, t0, 0.1, 'sine', 0.05);
        sprintTone(sprintAudioCtx, 1600, t0 + 0.07, 0.12, 'sine', 0.04);
      } else {
        sprintTone(sprintAudioCtx, 520, t0, 0.05, 'triangle', 0.035);
      }
    } catch (e) { /* audio bloqueado */ }
  }

  function sprintVibrate(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* no soportado */ }
  }

  function sprintConfetti(big) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var host = document.getElementById('sprint-confetti');
    if (!host) return;
    var colors = ['#38d6e6', '#7cf0d0', '#ffd166', '#ff4d6a', '#8db4ff'];
    var count = big ? 46 : 8;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('i');
      p.style.setProperty('--x', Math.random() * 100 + '%');
      p.style.setProperty('--d', (big ? 1.1 + Math.random() * 0.8 : 0.55 + Math.random() * 0.35) + 's');
      p.style.setProperty('--r', Math.random() * 360 + 'deg');
      p.style.setProperty('--c', colors[i % colors.length]);
      p.style.left = Math.random() * 100 + '%';
      host.appendChild(p);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2200); })(p);
    }
  }

  function sprintSoundHTML() {
    return sprintSoundButtonHTML();
  }

  function sprintPaintHub() {
    ensureSprint();
    var stages = sprintStages();
    var totalStars = sprintTotalStars();
    var maxStars = stages.length * 3;
    var daily = state.sprint.daily;
    var dailyDone = daily.date === todayKey() && daily.done;
    var dailyBest = daily.date === todayKey() ? daily.best : 0;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <span>Norsk Sprint</span></div>' +
      '<section class="sprint-hero">' +
      '  <div class="sprint-hero-copy">' +
      '    <span class="eyebrow">' + esc(t('sprint.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('sprint.title')) + '</h1>' +
      '    <p>' + esc(t('sprint.intro')) + '</p>' +
      '    <div class="sprint-hero-badges">' +
      '      <span>🔥 ' + esc(t('sprint.noHearts')) + '</span>' +
      '      <span>★ ' + totalStars + '/' + maxStars + '</span>' +
      '      <span>' + esc(t('sprint.played', { n: state.sprint.played })) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="sprint-hero-side">' + sprintSoundHTML() + '</div>' +
      '</section>' +
      '<section class="sprint-daily">' +
      '  <div class="sprint-daily-icon" aria-hidden="true">🎯</div>' +
      '  <div class="sprint-daily-copy">' +
      '    <span class="eyebrow">' + esc(t('sprint.today')) + '</span>' +
      '    <h2>' + esc(t('sprint.dailyTitle')) + '</h2>' +
      '    <p>' + esc(t('sprint.dailyText')) + '</p>' +
      '    <span class="sprint-daily-best">' + esc(dailyDone ? t('sprint.dailyDone', { n: dailyBest }) : t('sprint.dailyBest', { n: dailyBest })) + '</span>' +
      '  </div>' +
      '  <a class="btn primary" href="#/juegos/sprint/diario">' + esc(dailyDone ? t('sprint.replay') : t('sprint.dailyPlay')) + '</a>' +
      '</section>' +
      '<h2 class="section-title">' + esc(t('sprint.pathTitle')) + ' <span>' + esc(t('sprint.pathIntro')) + '</span></h2>' +
      '<div class="sprint-levels">' +
      stages.map(function (stage, i) {
        var unlocked = sprintUnlocked(i, stages);
        var stars = Number(state.sprint.stars[stage.id]) || 0;
        var best = Number(state.sprint.best[stage.id]) || 0;
        if (!unlocked) {
          return '<div class="sprint-level locked" aria-disabled="true">' +
            '<span class="sprint-node">' + (i + 1) + '</span>' +
            '<span class="sprint-level-main"><small>' + esc(t('sprint.level', { n: i + 1 })) + ' · ' + esc(stage.level) + '</small>' +
            '<b>' + esc(stage.title) + '</b><span class="sprint-stars">☆ ☆ ☆</span>' +
            '<small class="sprint-best">🔒 ' + esc(t('sprint.locked')) + '</small></span></div>';
        }
        return '<a class="sprint-level' + (stars ? ' done' : '') + '" href="#/juegos/sprint/' + esc(stage.id) + '">' +
          '<span class="sprint-node">' + (i + 1) + '</span>' +
          '<span class="sprint-level-main"><small>' + esc(t('sprint.level', { n: i + 1 })) + ' · ' + esc(stage.level) + '</small>' +
          '<b>' + esc(stage.title) + '</b><span class="sprint-stars">' + sprintStars(stars) + '</span>' +
          '<small class="sprint-best">' + esc(t('sprint.best', { n: best })) + '</small></span>' +
          '<span class="sprint-level-go">' + (stars ? '↻' : '→') + '</span></a>';
      }).join('') +
      '</div>' +
      '<section class="card sprint-how">' +
      '  <h2>' + esc(t('sprint.howTitle')) + '</h2>' +
      '  <div class="sprint-how-grid">' +
      '    <p>⚡ ' + esc(t('sprint.tip1')) + '</p>' +
      '    <p>🛡️ ' + esc(t('sprint.tip2')) + '</p>' +
      '    <p>⭐ ' + esc(t('sprint.tip3')) + '</p>' +
      '  </div>' +
      '</section>';
  }

  function sprintHomeBanner() {
    ensureSprint();
    var total = sprintTotalStars();
    var max = sprintStages().length * 3;
    var daily = state.sprint.daily;
    var done = daily.date === todayKey() && daily.done;
    return '<section class="sprint-banner">' +
      '<div class="sprint-banner-icon" aria-hidden="true">⚡</div>' +
      '<div class="sprint-banner-copy">' +
      '  <span class="eyebrow">' + esc(t('sprint.eyebrow')) + '</span>' +
      '  <h2>' + esc(t('sprint.title')) + '</h2>' +
      '  <p>' + esc(t('sprint.homeText')) + '</p>' +
      '</div>' +
      '<div class="sprint-banner-side">' +
      '  <span class="sprint-banner-stars">★ ' + total + '/' + max + '</span>' +
      '  <span class="sprint-banner-daily">' + esc(done ? t('sprint.todayDone') : t('sprint.todayOpen')) + '</span>' +
      '  <a class="btn primary" href="#/juegos/sprint">' + esc(t('sprint.playNow')) + '</a>' +
      '</div>' +
      '</section>';
  }

  function renderSprintHub() {
    sprintRun = null;
    sprintPaintHub();
  }

  function sprintPaintQuestion() {
    if (!sprintRun) return;
    var run = sprintRun;
    var q = run.questions[run.index];
    if (!q) return;
    var answered = run.answered;
    var chosen = run.chosen;
    var pct = Math.round(((run.index + (answered ? 1 : 0)) / run.total) * 100);
    var typeLabel = q.type === 'listen' ? t('sprint.listenType')
      : q.type === 'es-no' ? t('sprint.esNoType') : t('sprint.noEsType');
    var prompt = '';
    if (q.type === 'listen') {
      prompt = '<button type="button" class="sprint-audio" data-say="' + esc(q.audio) + '">🔊 ' + esc(t('sprint.listen')) + '</button>';
    } else if (q.type === 'es-no') {
      prompt = '<p class="sprint-word" dir="auto">' + esc(q.prompt) + '</p>';
    } else {
      prompt = '<p class="sprint-word" lang="nb" dir="ltr">' + esc(q.prompt) + '</p>' +
        '<div class="sprint-word-audio">' + say(q.audio) + '</div>';
    }
    var options = q.options.map(function (opt, i) {
      var cls = 'sprint-opt';
      if (answered) {
        if (opt === q.answer) cls += ' correct';
        else if (i === chosen) cls += ' wrong';
      }
      return '<button type="button" class="' + cls + '" data-sprint-option="' + i + '"' + (answered ? ' disabled' : '') + '>' +
        '<span class="sprint-key">' + (i + 1) + '</span>' +
        '<span class="sprint-opt-text" ' + (q.type === 'no-es' ? 'dir="auto"' : 'lang="nb" dir="ltr"') + '>' + esc(opt) + '</span>' +
        '</button>';
    }).join('');
    var feedback = '';
    if (answered) {
      var ok = run.wasCorrect;
      feedback = '<div class="sprint-feedback ' + (ok ? 'ok' : 'bad') + '" role="status" aria-live="polite">' +
        '<div class="sprint-feedback-copy">' +
        '  <b>' + esc(ok ? t('sprint.correct') : t('sprint.wrong')) + '</b>' +
        '  <span>' + esc(t('sprint.answerWas')) + ' <b lang="nb" dir="ltr">' + esc(q.word.no) + '</b> · ' + esc(q.word.es) + '</span>' +
        '</div>' +
        (ok ? '<span class="sprint-gain">+' + run.lastGain + ' XP</span>' : '') +
        '<button type="button" class="sprint-next" data-sprint-next>' +
        esc(run.index + 1 >= run.total ? t('sprint.seeResult') : t('sprint.next')) + ' →</button>' +
        '</div>';
    }
    var game = document.getElementById('sprint-game');
    if (!game) return;
    game.innerHTML =
      '<div class="sprint-game-top">' +
      '  <span class="sprint-question-count">' + esc(t('sprint.question', { n: run.index + 1, total: run.total })) + '</span>' +
      '  <span class="sprint-combo' + (run.combo > 1 ? ' hot' : '') + '">🔥 ' + esc(t('sprint.combo', { n: run.combo })) + '</span>' +
      '  <span class="sprint-score">✓ ' + run.correct + '/' + run.total + '</span>' +
      '</div>' +
      '<div class="sprint-progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sprint-question">' +
      '  <span class="sprint-type">' + esc(typeLabel) + '</span>' +
      prompt +
      '</div>' +
      '<div class="sprint-options">' + options + '</div>' +
      feedback;
  }

  function sprintPaintResults() {
    if (!sprintRun) return;
    var run = sprintRun;
    var isDaily = run.mode === 'daily';
    var stars = run.stars;
    var review = run.wrong.length ? '<ul class="sprint-review">' + run.wrong.map(function (q) {
      return '<li>' + say(q.word.no) + '<b lang="nb" dir="ltr">' + esc(q.word.no) + '</b><span>' + esc(q.word.es) + '</span></li>';
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('sprint.reviewEmpty')) + '</p>';
    var next = run.nextStage;
    var canNext = !!(next && (run.unlockedNext || (Number(state.sprint.stars[run.stageId]) || 0) > 0));
    var game = document.getElementById('sprint-game');
    if (!game) return;
    game.innerHTML =
      '<div class="sprint-results">' +
      '  <div class="sprint-results-stars">' +
      [0, 1, 2].map(function (i) {
        return '<span class="sprint-star' + (i < stars ? ' on' : '') + '" style="--i:' + i + '">★</span>';
      }).join('') +
      '  </div>' +
      '  <span class="eyebrow">' + esc(t('sprint.finishEyebrow')) + '</span>' +
      '  <h2>' + esc(isDaily ? t('sprint.dailyTitle') : t('sprint.finishTitle')) + '</h2>' +
      '  <p>' + esc(t('sprint.finishText', { correct: run.correct, total: run.total })) + '</p>' +
      '  <div class="sprint-result-stats">' +
      '    <div><b>' + run.correct + '/' + run.total + '</b><small>' + esc(t('sprint.hits')) + '</small></div>' +
      '    <div><b>x' + run.bestCombo + '</b><small>' + esc(t('sprint.bestCombo')) + '</small></div>' +
      '    <div><b>+' + run.xpEarned + '</b><small>XP</small></div>' +
      '  </div>' +
      (run.newRecord ? '<p class="sprint-new">✨ ' + esc(t('sprint.newRecord')) + '</p>' : '') +
      (run.unlockedNext && next ? '<p class="sprint-new">🔓 ' + esc(t('sprint.levelUnlocked', { n: next.num })) + '</p>' : '') +
      '  <div class="sprint-result-actions">' +
      '    <button type="button" class="btn primary" data-sprint-again>' + esc(t('sprint.replay')) + '</button>' +
      (canNext ? '<a class="btn ghost" href="#/juegos/sprint/' + esc(next.id) + '">' + esc(t('sprint.nextLevel')) + '</a>' : '') +
      '    <a class="btn ghost" href="#/juegos/sprint">' + esc(t('sprint.map')) + '</a>' +
      '  </div>' +
      '  <div class="sprint-review-box"><h3>' + esc(t('sprint.reviewTitle')) + '</h3>' + review + '</div>' +
      '</div>';
    sprintConfetti(true);
    sprintSfx('finish');
  }

  function sprintPaint() {
    if (!sprintRun) return;
    if (sprintRun.done) sprintPaintResults();
    else sprintPaintQuestion();
  }

  function sprintFinish() {
    if (!sprintRun || sprintRun.done) return;
    var run = sprintRun;
    var stars = run.correct >= 9 ? 3 : run.correct >= 7 ? 2 : run.correct >= 5 ? 1 : 0;
    var next = null;
    var unlocked = false;
    if (run.mode === 'stage') {
      var stages = sprintStages();
      var pos = stages.findIndex(function (s) { return s.id === run.stageId; });
      next = pos > -1 ? stages[pos + 1] || null : null;
      var prevStars = Number(state.sprint.stars[run.stageId]) || 0;
      var prevBest = Number(state.sprint.best[run.stageId]) || 0;
      run.newRecord = run.correct > prevBest;
      unlocked = !!(next && stars > 0 && prevStars === 0);
      state.sprint.stars[run.stageId] = Math.max(prevStars, stars);
      state.sprint.best[run.stageId] = Math.max(prevBest, run.correct);
      if (stars > prevStars) {
        run.bonus = stars === 3 ? 60 : stars === 2 ? 40 : 20;
        addXp(run.bonus);
        run.xpEarned += run.bonus;
      }
    } else {
      var daily = state.sprint.daily;
      var first = !daily.done || daily.date !== todayKey();
      run.newRecord = run.correct > (Number(daily.best) || 0);
      daily.date = todayKey();
      daily.best = Math.max(Number(daily.best) || 0, run.correct);
      daily.done = true;
      if (first) {
        run.bonus = 40;
        addXp(run.bonus);
        run.xpEarned += run.bonus;
      }
    }
    state.sprint.played += 1;
    markDay();
    save();
    refreshHud();
    run.stars = stars;
    run.nextStage = next;
    run.unlockedNext = unlocked;
    run.done = true;
    sprintPaint();
  }

  function sprintAnswer(i) {
    if (!sprintRun || sprintRun.done || sprintRun.answered) return;
    var run = sprintRun;
    var q = run.questions[run.index];
    if (!q || q.options[i] === undefined) return;
    if (window.TTS) window.TTS.stop();
    run.chosen = i;
    run.answered = true;
    run.wasCorrect = q.options[i] === q.answer;
    if (run.wasCorrect) {
      run.correct += 1;
      run.combo += 1;
      if (run.combo > run.bestCombo) run.bestCombo = run.combo;
      run.lastGain = 5 + Math.min(5, Math.max(0, run.combo - 1));
      run.xpEarned += run.lastGain;
      addXp(run.lastGain);
      sprintSfx('correct', run.combo);
      sprintVibrate(10);
    } else {
      run.combo = 0;
      run.lastGain = 0;
      run.wrong.push(q);
      sprintSfx('wrong');
      sprintVibrate(30);
    }
    if (!run.marked) { markDay(); run.marked = true; }
    save();
    refreshHud();
    sprintPaint();
    if (run.wasCorrect) sprintConfetti(false);
  }

  function sprintNext() {
    if (!sprintRun || sprintRun.done || !sprintRun.answered) return;
    if (sprintRun.index + 1 >= sprintRun.total) {
      sprintFinish();
      return;
    }
    sprintRun.index += 1;
    sprintRun.answered = false;
    sprintRun.chosen = -1;
    sprintRun.wasCorrect = false;
    sprintRun.lastGain = 0;
    sprintPaint();
  }

  function sprintAgain() {
    if (!sprintRun) return;
    var id = sprintRun.stageId;
    sprintStart(id);
  }

  function sprintStart(stageId) {
    ensureSprint();
    var daily = stageId === 'diario';
    var stage = daily ? null : sprintStageById(stageId);
    if (!daily && !stage) return;
    if (!daily) {
      var stages = sprintStages();
      var pos = stages.findIndex(function (s) { return s.id === stage.id; });
      if (!sprintUnlocked(pos, stages)) return;
    }
    sprintRun = sprintBuildRun(stage, daily);
    sprintBindKeys();
    sprintPaint();
  }

  function sprintKeyDown(e) {
    if (!sprintRun || sprintRun.done) return;
    if (!sprintRun.answered && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      sprintAnswer(Number(e.key) - 1);
    } else if (sprintRun.answered && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      sprintNext();
    }
  }

  function sprintBindKeys() {
    if (sprintKeyHandler) document.removeEventListener('keydown', sprintKeyHandler);
    sprintKeyHandler = sprintKeyDown;
    document.addEventListener('keydown', sprintKeyHandler);
  }

  function sprintStop() {
    sprintRun = null;
    if (sprintKeyHandler) {
      document.removeEventListener('keydown', sprintKeyHandler);
      sprintKeyHandler = null;
    }
  }

  function renderSprintGame(stageId) {
    ensureSprint();
    var daily = stageId === 'diario';
    var stage = daily ? null : sprintStageById(stageId);
    if (!daily && !stage) { renderSprintHub(); return; }
    if (!daily) {
      var stages = sprintStages();
      var pos = stages.findIndex(function (s) { return s.id === stage.id; });
      if (!sprintUnlocked(pos, stages)) {
        app.innerHTML = '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <a href="#/juegos/sprint">Norsk Sprint</a></div>' +
          '<section class="card sprint-locked"><div class="sprint-lock-icon" aria-hidden="true">🔒</div><h1>' + esc(t('sprint.lockedTitle')) + '</h1><p>' + esc(t('sprint.lockedText')) + '</p><a class="btn primary" href="#/juegos/sprint">' + esc(t('sprint.backGames')) + '</a></section>';
        return;
      }
    }
    var title = daily ? t('sprint.dailyTitle') : stage.title;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <a href="#/juegos/sprint">Norsk Sprint</a> <span>›</span> <span>' + esc(title) + '</span></div>' +
      '<div class="sprint-play-head">' +
      '  <a class="sprint-exit" href="#/juegos/sprint">← ' + esc(t('sprint.exit')) + '</a>' +
      '  <span class="sprint-play-title">' + esc(title) + '</span>' +
      '  ' + sprintSoundHTML() +
      '</div>' +
      '<section class="sprint-shell">' +
      '  <div id="sprint-game"></div>' +
      '  <div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>' +
      '</section>';
    var board = document.getElementById('sprint-game');
    if (board) {
      board.addEventListener('click', function (e) {
        var opt = e.target.closest('[data-sprint-option]');
        if (opt) { sprintAnswer(Number(opt.getAttribute('data-sprint-option'))); return; }
        if (e.target.closest('[data-sprint-next]')) { sprintNext(); return; }
        if (e.target.closest('[data-sprint-again]')) { sprintAgain(); return; }
      });
    }
    sprintStart(stageId);
  }

  function renderGames() {
    var h = state.games.hukommelse;
    var played = (h.easy.played || 0) + (h.medium.played || 0) + (h.hard.played || 0);
    var best = h.easy.bestMoves || 0;
    if (h.medium.bestMoves && (!best || h.medium.bestMoves < best)) best = h.medium.bestMoves;
    if (h.hard.bestMoves && (!best || h.hard.bestMoves < best)) best = h.hard.bestMoves;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('games.title')) + '</span></div>' +
      '<section class="colo-intro games-intro">' +
      '  <span class="eyebrow">' + esc(t('games.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('games.title')) + '</h1>' +
      '  <p>' + esc(t('games.intro')) + '</p>' +
      '</section>' +
      '<div class="games-grid">' +
      '  <a class="game-card live" href="#/juegos/hukommelse">' +
      '    <span class="game-emoji">🧠</span>' +
      '    <span class="chip done">' + esc(t('games.live')) + '</span>' +
      '    <h2>' + esc(t('games.memoryTitle')) + '</h2>' +
      '    <p>' + esc(t('games.memoryText')) + '</p>' +
      '    <div class="game-card-stats"><span>' + played + ' ' + esc(t('memory.played')) + '</span>' +
      (best ? '<span>' + esc(t('memory.best')) + ': ' + best + '</span>' : '') + '</div>' +
      '    <span class="btn primary">' + esc(t('games.play')) + '</span>' +
      '  </a>' +
      '  <a class="game-card live" href="#/juegos/kryssord">' +
      '    <span class="game-emoji">🔤</span>' +
      '    <span class="chip done">' + esc(t('games.live')) + '</span>' +
      '    <h2>' + esc(t('games.crosswordTitle')) + '</h2>' +
      '    <p>' + esc(t('games.crosswordText')) + '</p>' +
      '    <div class="game-card-stats"><span>' + (state.games.kryssord.solved || 0) + ' ' + esc(tp('crossword.solvedCount', state.games.kryssord.solved || 0)) + '</span></div>' +
      '    <span class="btn primary">' + esc(t('games.play')) + '</span>' +
      '  </a>' +
      '  <a class="game-card live" href="#/juegos/sprint">' +
      '    <span class="game-emoji">⚡</span>' +
      '    <span class="chip done">' + esc(t('games.live')) + '</span>' +
      '    <h2>' + esc(t('games.sprintTitle')) + '</h2>' +
      '    <p>' + esc(t('games.sprintText')) + '</p>' +
      '    <div class="game-card-stats"><span>★ ' + sprintTotalStars() + '/' + (sprintStages().length * 3) + '</span><span>' + esc(t('sprint.played', { n: state.sprint.played })) + '</span></div>' +
      '    <span class="btn primary">' + esc(t('games.play')) + '</span>' +
      '  </a>' +
      '  <div class="game-card soon"><span class="game-emoji">🔍</span><h2>' + esc(t('games.errorTitle')) + '</h2><p>' + esc(t('games.soonText')) + '</p><span class="chip plain">' + esc(t('games.soon')) + '</span></div>' +
      '</div>';
  }

  /* =======================================================
     Juegos: Crucigrama
     ======================================================= */

  function crosswordPool() {
    var out = [];
    var seen = {};
    (CORE.packs || []).forEach(function (p) {
      (p.words || []).forEach(function (w) {
        var no = String(w.no || '').toLowerCase().trim();
        if (!/^[a-zæøå]{4,10}$/.test(no)) return;
        if (!w.es || String(w.es).length > 70) return;
        if (seen[no]) return;
        seen[no] = true;
        out.push({ answer: no, clue: w.es });
      });
    });
    return out;
  }

  function cwBuildGrid(placed, size) {
    var grid = [];
    for (var r = 0; r < size; r++) {
      grid.push(new Array(size).fill(null));
    }
    for (var k = 0; k < placed.length; k++) {
      var w = placed[k];
      for (var i = 0; i < w.answer.length; i++) {
        var row = w.row + (w.dir === 'down' ? i : 0);
        var col = w.col + (w.dir === 'across' ? i : 0);
        if (row < 0 || col < 0 || row >= size || col >= size) return null;
        var letter = w.answer.charAt(i);
        if (grid[row][col] && grid[row][col] !== letter) return null;
        grid[row][col] = letter;
      }
    }
    return grid;
  }

  function cwValid(placed, size) {
    var grid = cwBuildGrid(placed, size);
    if (!grid) return false;
    var valid = {};
    placed.forEach(function (w) {
      valid[w.dir + '|' + w.row + '|' + w.col + '|' + w.answer.length] = true;
    });
    for (var r = 0; r < size; r++) {
      var c = 0;
      while (c < size) {
        if (!grid[r][c]) { c++; continue; }
        var start = c;
        while (c < size && grid[r][c]) c++;
        var len = c - start;
        if (len > 1 && !valid['across|' + r + '|' + start + '|' + len]) return false;
      }
    }
    for (var col = 0; col < size; col++) {
      var row = 0;
      while (row < size) {
        if (!grid[row][col]) { row++; continue; }
        var st = row;
        while (row < size && grid[row][col]) row++;
        var l = row - st;
        if (l > 1 && !valid['down|' + st + '|' + col + '|' + l]) return false;
      }
    }
    return true;
  }

  function cwPlacements(word, placed, size) {
    var out = [];
    var seen = {};
    placed.forEach(function (p) {
      for (var i = 0; i < p.answer.length; i++) {
        for (var j = 0; j < word.answer.length; j++) {
          if (p.answer.charAt(i) !== word.answer.charAt(j)) continue;
          var dir = p.dir === 'across' ? 'down' : 'across';
          var row = p.dir === 'across' ? p.row - j : p.row + i;
          var col = p.dir === 'across' ? p.col + i : p.col - j;
          if (row < 0 || col < 0 || row + (dir === 'down' ? word.answer.length : 0) > size || col + (dir === 'across' ? word.answer.length : 0) > size) continue;
          var key = dir + '|' + row + '|' + col;
          if (seen[key]) continue;
          seen[key] = true;
          var candidate = { answer: word.answer, clue: word.clue, row: row, col: col, dir: dir };
          if (cwValid(placed.concat([candidate]), size)) out.push(candidate);
        }
      }
    });
    return out;
  }

  function cwNumber(placed) {
    var starts = {};
    placed.forEach(function (w) {
      var key = w.row + ',' + w.col;
      starts[key] = starts[key] || {};
      starts[key][w.dir] = w;
    });
    var keys = Object.keys(starts).sort(function (a, b) {
      var pa = a.split(',').map(Number);
      var pb = b.split(',').map(Number);
      return pa[0] - pb[0] || pa[1] - pb[1];
    });
    keys.forEach(function (key, index) {
      var s = starts[key];
      if (s.across) s.across.number = index + 1;
      if (s.down) s.down.number = index + 1;
    });
  }

  function cwGenerate() {
    var pool = crosswordPool();
    if (pool.length < 12) return null;
    for (var attempt = 0; attempt < 45; attempt++) {
      var candidates = shuffle(pool).slice(0, 75);
      var seed = candidates.find(function (w) { return w.answer.length >= 6 && w.answer.length <= 9; }) || candidates[0];
      var size = 13;
      var placed = [{
        answer: seed.answer,
        clue: seed.clue,
        row: Math.floor(size / 2),
        col: Math.floor((size - seed.answer.length) / 2),
        dir: 'across'
      }];
      for (var i = 0; i < candidates.length && placed.length < 10; i++) {
        var w = candidates[i];
        if (placed.some(function (x) { return x.answer === w.answer; })) continue;
        var options = cwPlacements(w, placed, size);
        if (!options.length) continue;
        placed.push(options[Math.floor(Math.random() * options.length)]);
      }
      if (placed.length >= 7 && cwValid(placed, size)) {
        cwNumber(placed);
        var grid = cwBuildGrid(placed, size);
        var cellWords = {};
        placed.forEach(function (w) {
          for (var i = 0; i < w.answer.length; i++) {
            var r = w.row + (w.dir === 'down' ? i : 0);
            var c = w.col + (w.dir === 'across' ? i : 0);
            var key = r + ',' + c;
            cellWords[key] = cellWords[key] || {};
            cellWords[key][w.dir] = w;
          }
        });
        return { size: size, placed: placed, grid: grid, cellWords: cellWords };
      }
    }
    return null;
  }

  function cwFindWord(p, row, col, dir) {
    return p.placed.find(function (w) {
      if (w.dir !== dir) return false;
      if (dir === 'across') return row === w.row && col >= w.col && col < w.col + w.answer.length;
      return col === w.col && row >= w.row && row < w.row + w.answer.length;
    }) || null;
  }

  function cwSelect(row, col, dir, focus) {
    if (!crosswordGame || !crosswordGame.puzzle) return;
    var p = crosswordGame.puzzle;
    var word = cwFindWord(p, row, col, dir);
    if (!word) {
      dir = dir === 'across' ? 'down' : 'across';
      word = cwFindWord(p, row, col, dir);
    }
    if (!word) return;
    crosswordGame.selected = { row: row, col: col, dir: dir };
    app.querySelectorAll('.cw-cell').forEach(function (el) {
      el.classList.remove('in-word', 'active');
    });
    for (var i = 0; i < word.answer.length; i++) {
      var r = word.row + (word.dir === 'down' ? i : 0);
      var c = word.col + (word.dir === 'across' ? i : 0);
      var cell = app.querySelector('.cw-cell[data-r="' + r + '"][data-c="' + c + '"]');
      if (cell) cell.classList.add('in-word');
    }
    var active = app.querySelector('.cw-cell[data-r="' + row + '"][data-c="' + col + '"]');
    if (active) {
      active.classList.add('active');
      if (focus) {
        var input = active.querySelector('input');
        if (input) input.focus();
      }
    }
    var clueId = word.dir + '-' + word.number;
    app.querySelectorAll('.cw-clue').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-cw-word') === clueId);
    });
  }

  function cwClueWord(id) {
    if (!crosswordGame || !crosswordGame.puzzle) return null;
    return crosswordGame.puzzle.placed.find(function (w) { return w.dir + '-' + w.number === id; }) || null;
  }

  function cwAdvance(row, col, dir) {
    var p = crosswordGame.puzzle;
    var word = cwFindWord(p, row, col, dir);
    if (!word) return;
    var index = dir === 'across' ? col - word.col : row - word.row;
    if (index + 1 >= word.answer.length) return;
    var nr = row + (dir === 'down' ? 1 : 0);
    var nc = col + (dir === 'across' ? 1 : 0);
    cwSelect(nr, nc, dir, true);
  }

  function cwKeyMove(row, col, key) {
    var p = crosswordGame.puzzle;
    var nr = row + (key === 'ArrowDown' ? 1 : key === 'ArrowUp' ? -1 : 0);
    var nc = col + (key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0);
    if (nr < 0 || nc < 0 || nr >= p.size || nc >= p.size || !p.grid[nr][nc]) return;
    cwSelect(nr, nc, key === 'ArrowLeft' || key === 'ArrowRight' ? 'across' : 'down', true);
  }

  function cwSetMessage(text, cls) {
    var msg = document.getElementById('cw-msg');
    if (!msg) return;
    msg.textContent = text;
    msg.className = 'cw-msg' + (cls ? ' ' + cls : '');
  }

  function cwCheck() {
    if (!crosswordGame || !crosswordGame.puzzle) return;
    var p = crosswordGame.puzzle;
    var total = 0;
    var correct = 0;
    for (var r = 0; r < p.size; r++) {
      for (var c = 0; c < p.size; c++) {
        if (!p.grid[r][c]) continue;
        total++;
        var key = r + ',' + c;
        var cell = app.querySelector('.cw-cell[data-r="' + r + '"][data-c="' + c + '"]');
        var val = String(crosswordGame.answers[key] || '').toUpperCase();
        if (!cell) continue;
        cell.classList.remove('ok', 'bad');
        if (val === p.grid[r][c].toUpperCase()) {
          correct++;
          cell.classList.add('ok');
        } else if (val) {
          cell.classList.add('bad');
        }
      }
    }
    p.placed.forEach(function (w) {
      var done = true;
      for (var i = 0; i < w.answer.length; i++) {
        var r = w.row + (w.dir === 'down' ? i : 0);
        var c = w.col + (w.dir === 'across' ? i : 0);
        if (String(crosswordGame.answers[r + ',' + c] || '').toUpperCase() !== w.answer.charAt(i).toUpperCase()) done = false;
      }
      var btn = app.querySelector('.cw-clue[data-cw-word="' + w.dir + '-' + w.number + '"]');
      if (btn) btn.classList.toggle('done', done);
    });
    if (correct === total && total > 0) {
      if (!crosswordGame.solved) {
        crosswordGame.solved = true;
        state.games.kryssord.solved = (state.games.kryssord.solved || 0) + 1;
        addXp(50);
        markDay();
        save();
        refreshHud();
      }
      cwSetMessage(t('crossword.solved'), 'ok');
    } else {
      cwSetMessage(t('crossword.result', { correct: correct, total: total }), '');
    }
  }

  function cwHint() {
    if (!crosswordGame || !crosswordGame.puzzle) return;
    var p = crosswordGame.puzzle;
    var row;
    var col;
    if (crosswordGame.selected) {
      row = crosswordGame.selected.row;
      col = crosswordGame.selected.col;
    } else {
      for (var r = 0; r < p.size && row === undefined; r++) {
        for (var c = 0; c < p.size; c++) {
          if (p.grid[r][c] && !crosswordGame.answers[r + ',' + c]) { row = r; col = c; break; }
        }
      }
    }
    if (row === undefined || !p.grid[row][col]) return;
    var input = app.querySelector('.cw-input[data-r="' + row + '"][data-c="' + col + '"]');
    if (!input) return;
    input.value = p.grid[row][col].toUpperCase();
    crosswordGame.answers[row + ',' + col] = input.value;
    var cell = input.closest('.cw-cell');
    if (cell) cell.classList.add('hinted');
    cwSelect(row, col, crosswordGame.selected ? crosswordGame.selected.dir : (p.cellWords[row + ',' + col].across ? 'across' : 'down'), false);
    if (crosswordGame.selected) cwAdvance(row, col, crosswordGame.selected.dir);
  }

  function cwClear() {
    if (!crosswordGame) return;
    crosswordGame.answers = {};
    crosswordGame.solved = false;
    app.querySelectorAll('.cw-input').forEach(function (input) { input.value = ''; });
    app.querySelectorAll('.cw-cell').forEach(function (cell) { cell.classList.remove('ok', 'bad', 'hinted'); });
    app.querySelectorAll('.cw-clue').forEach(function (btn) { btn.classList.remove('done'); });
    cwSetMessage('', '');
  }

  function cwBind() {
    var board = document.getElementById('cw-board');
    if (!board) return;
    board.addEventListener('focusin', function (e) {
      var input = e.target.closest('.cw-input');
      if (!input) return;
      var row = Number(input.getAttribute('data-r'));
      var col = Number(input.getAttribute('data-c'));
      var key = row + ',' + col;
      var cell = crosswordGame.puzzle.cellWords[key] || {};
      var dir = crosswordGame.selected && cwFindWord(crosswordGame.puzzle, row, col, crosswordGame.selected.dir)
        ? crosswordGame.selected.dir
        : (cell.across ? 'across' : 'down');
      cwSelect(row, col, dir, false);
    });
    board.addEventListener('input', function (e) {
      var input = e.target.closest('.cw-input');
      if (!input) return;
      var row = Number(input.getAttribute('data-r'));
      var col = Number(input.getAttribute('data-c'));
      var value = input.value.toUpperCase().replace(/[^A-ZÆØÅ]/g, '');
      input.value = value.slice(-1);
      crosswordGame.answers[row + ',' + col] = input.value;
      var cell = input.closest('.cw-cell');
      if (cell) cell.classList.remove('ok', 'bad', 'hinted');
      if (input.value && crosswordGame.selected) cwAdvance(row, col, crosswordGame.selected.dir);
    });
    board.addEventListener('keydown', function (e) {
      var input = e.target.closest('.cw-input');
      if (!input) return;
      var row = Number(input.getAttribute('data-r'));
      var col = Number(input.getAttribute('data-c'));
      if (e.key === 'Backspace' && !input.value) {
        var p = crosswordGame.puzzle;
        var dir = crosswordGame.selected ? crosswordGame.selected.dir : 'across';
        var word = cwFindWord(p, row, col, dir);
        if (!word) return;
        var index = dir === 'across' ? col - word.col : row - word.row;
        if (index <= 0) return;
        e.preventDefault();
        var pr = row - (dir === 'down' ? 1 : 0);
        var pc = col - (dir === 'across' ? 1 : 0);
        cwSelect(pr, pc, dir, true);
        var prev = app.querySelector('.cw-input[data-r="' + pr + '"][data-c="' + pc + '"]');
        if (prev) {
          prev.value = '';
          crosswordGame.answers[pr + ',' + pc] = '';
        }
        return;
      }
      if (e.key.indexOf('Arrow') === 0) {
        e.preventDefault();
        cwKeyMove(row, col, e.key);
      }
    });
    app.querySelectorAll('.cw-clue').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var word = cwClueWord(btn.getAttribute('data-cw-word'));
        if (!word) return;
        var first = { row: word.row, col: word.col };
        for (var i = 0; i < word.answer.length; i++) {
          var r = word.row + (word.dir === 'down' ? i : 0);
          var c = word.col + (word.dir === 'across' ? i : 0);
          if (!crosswordGame.answers[r + ',' + c]) { first = { row: r, col: c }; break; }
        }
        cwSelect(first.row, first.col, word.dir, true);
      });
    });
    var check = document.getElementById('cw-check');
    if (check) check.addEventListener('click', cwCheck);
    var hint = document.getElementById('cw-hint');
    if (hint) hint.addEventListener('click', cwHint);
    var clear = document.getElementById('cw-clear');
    if (clear) clear.addEventListener('click', cwClear);
    var fresh = document.getElementById('cw-new');
    if (fresh) fresh.addEventListener('click', renderCrossword);
  }

  function renderCrossword() {
    var puzzle = cwGenerate();
    if (!puzzle) {
      app.innerHTML =
        '<div class="crumbs"><a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <span>' + esc(t('crossword.title')) + '</span></div>' +
        '<section class="card"><h1>' + esc(t('crossword.title')) + '</h1><p>' + esc(t('crossword.noPuzzle')) + '</p>' +
        '<div class="actions"><button class="btn primary" id="cw-retry" type="button">' + esc(t('crossword.retry')) + '</button>' +
        '<a class="btn ghost" href="#/juegos">' + esc(t('crossword.back')) + '</a></div></section>';
      var retry = document.getElementById('cw-retry');
      if (retry) retry.addEventListener('click', renderCrossword);
      return;
    }
    crosswordGame = { puzzle: puzzle, selected: null, answers: {}, solved: false };
    var cells = '';
    for (var r = 0; r < puzzle.size; r++) {
      for (var c = 0; c < puzzle.size; c++) {
        var letter = puzzle.grid[r][c];
        if (!letter) {
          cells += '<div class="cw-cell block" aria-hidden="true"></div>';
          continue;
        }
        var key = r + ',' + c;
        var words = puzzle.cellWords[key] || {};
        var number = '';
        if (words.across && words.across.row === r && words.across.col === c) number = words.across.number;
        else if (words.down && words.down.row === r && words.down.col === c) number = words.down.number;
        cells += '<div class="cw-cell' + (number ? ' start' : '') + '" data-r="' + r + '" data-c="' + c + '">' +
          (number ? '<span class="cw-num">' + number + '</span>' : '') +
          '<input class="cw-input" data-r="' + r + '" data-c="' + c + '" maxlength="1" inputmode="text" ' +
          'autocomplete="off" autocapitalize="characters" spellcheck="false" ' +
          'aria-label="' + esc(t('crossword.cell', { r: r + 1, c: c + 1 })) + '"></div>';
      }
    }
    var across = puzzle.placed.filter(function (w) { return w.dir === 'across'; }).sort(function (a, b) { return a.number - b.number; });
    var down = puzzle.placed.filter(function (w) { return w.dir === 'down'; }).sort(function (a, b) { return a.number - b.number; });
    function clueList(list) {
      return list.map(function (w) {
        return '<button type="button" class="cw-clue" data-cw-word="' + w.dir + '-' + w.number + '">' +
          '<b>' + w.number + '</b><span>' + esc(w.clue) + '</span><small>' + esc(t('crossword.length', { n: w.answer.length })) + '</small></button>';
      }).join('');
    }
    app.innerHTML =
      '<div class="crumbs"><a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <span>' + esc(t('crossword.title')) + '</span></div>' +
      '<section class="game-hero">' +
      '  <div><span class="eyebrow">' + esc(t('crossword.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('crossword.title')) + '</h1>' +
      '    <p>' + esc(t('crossword.intro')) + '</p></div>' +
      '  <button class="btn ghost" type="button" id="cw-new">' + esc(t('crossword.new')) + '</button>' +
      '</section>' +
      '<div class="cw-layout">' +
      '  <section class="card cw-board-card">' +
      '    <div class="cw-board" id="cw-board" style="--n:' + puzzle.size + '" role="group" aria-label="' + esc(t('crossword.title')) + '">' + cells + '</div>' +
      '    <div class="cw-actions">' +
      '      <button class="btn primary" type="button" id="cw-check">' + esc(t('crossword.check')) + '</button>' +
      '      <button class="btn ghost" type="button" id="cw-hint">' + esc(t('crossword.hint')) + '</button>' +
      '      <button class="btn ghost" type="button" id="cw-clear">' + esc(t('crossword.clear')) + '</button>' +
      '    </div>' +
      '    <p class="cw-msg" id="cw-msg" aria-live="polite"></p>' +
      '  </section>' +
      '  <aside class="card cw-clues">' +
      '    <div class="cw-clue-group"><h2>' + esc(t('crossword.across')) + '</h2><div class="cw-clue-list">' + clueList(across) + '</div></div>' +
      '    <div class="cw-clue-group"><h2>' + esc(t('crossword.down')) + '</h2><div class="cw-clue-list">' + clueList(down) + '</div></div>' +
      '  </aside>' +
      '</div>';

    cwBind();
    var first = across[0] || down[0] || puzzle.placed[0];
    if (first) cwSelect(first.row, first.col, first.dir, false);
  }

  function renderDagensOrd(mode) {
    if (!wordleInit(mode || 'daily')) { renderGames(); return; }
    app.innerHTML =
      '<div class="crumbs"><a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <span>' + esc(t('games.dailyTitle')) + '</span></div>' +
      '<section class="game-hero">' +
      '  <div><span class="eyebrow">' + esc(t('games.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('games.dailyTitle')) + '</h1>' +
      '    <p>' + esc(t('wordle.subtitle')) + '</p></div>' +
      '  <div class="game-mode">' +
      '    <button type="button" class="' + (wordle.mode === 'daily' ? 'active' : '') + '" id="wordle-daily">' + esc(t('wordle.daily')) + '</button>' +
      '    <button type="button" class="' + (wordle.mode === 'practice' ? 'active' : '') + '" id="wordle-practice">' + esc(t('wordle.practice')) + '</button>' +
      '  </div>' +
      '</section>' +
      '<div class="wordle-layout">' +
      '  <section class="wordle-panel">' +
      '    <div class="wordle-grid" id="wordle-grid" role="grid" aria-label="' + esc(t('games.dailyTitle')) + '"></div>' +
      '    <p class="wordle-message" id="wordle-message" aria-live="polite"></p>' +
      '    <div class="wordle-keyboard" id="wordle-keys"></div>' +
      '  </section>' +
      '  <aside class="wordle-side">' +
      '    <div class="wordle-side-card"><h2>' + esc(t('games.dailyTitle')) + '</h2><p>' + esc(t('wordle.subtitle')) + '</p>' +
      '      <p class="wordle-small">' + esc(t('wordle.rules')) + '</p></div>' +
      '    <div class="wordle-side-card" id="wordle-status"></div>' +
      '    <div class="wordle-side-card" id="wordle-stats"></div>' +
      '  </aside>' +
      '</div>';

    paintWordle();

    document.getElementById('wordle-keys').addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (b) wordlePress(b.getAttribute('data-k'));
    });
    document.getElementById('wordle-daily').addEventListener('click', function () { renderDagensOrd('daily'); });
    document.getElementById('wordle-practice').addEventListener('click', function () { renderDagensOrd('practice'); });
  }

  /* =======================================================
     Juegos: Hukommelse
     ======================================================= */

  function memoryPool(level) {
    var maxPack = level === 'easy' ? 2 : level === 'medium' ? 4 : 6;
    var seenNo = {};
    var seenEs = {};
    var out = [];
    CORE.packs.slice(0, maxPack).forEach(function (p) {
      (p.words || []).forEach(function (w) {
        if (w.no.indexOf(' ') > -1 || w.no.length > 12 || !w.es || w.es.length > 26) return;
        if (seenNo[w.no] || seenEs[w.es]) return;
        seenNo[w.no] = true;
        seenEs[w.es] = true;
        out.push({ no: w.no, es: w.es });
      });
    });
    return out;
  }

  function memoryFmt(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function memoryInit(level) {
    level = level === 'medium' || level === 'hard' ? level : 'easy';
    var count = level === 'easy' ? 6 : level === 'medium' ? 8 : 10;
    var pool = memoryPool(level);
    var chosen = shuffle(pool).slice(0, Math.min(count, pool.length));
    var cards = [];
    chosen.forEach(function (pair, i) {
      cards.push({ pair: i, text: pair.no, lang: 'no' });
      cards.push({ pair: i, text: pair.es, lang: 'es' });
    });
    memoryGame = {
      active: true,
      level: level,
      cards: shuffle(cards),
      flipped: [],
      matched: {},
      moves: 0,
      started: false,
      startAt: 0,
      elapsed: 0,
      timer: null,
      locked: false,
      won: false,
      newBest: false
    };
  }

  function memoryStop() {
    if (memoryGame && memoryGame.timer) {
      clearInterval(memoryGame.timer);
      memoryGame.timer = null;
    }
  }

  function memoryElapsed() {
    if (!memoryGame) return 0;
    if (!memoryGame.started) return 0;
    if (memoryGame.won) return memoryGame.elapsed;
    return Math.max(0, Math.floor((Date.now() - memoryGame.startAt) / 1000));
  }

  function memoryStart() {
    if (!memoryGame || memoryGame.started) return;
    memoryGame.started = true;
    memoryGame.startAt = Date.now();
    memoryGame.timer = setInterval(function () {
      var el = document.getElementById('memory-time');
      if (el) el.textContent = memoryFmt(memoryElapsed());
    }, 250);
  }

  function memoryMatchedCount() {
    return Object.keys(memoryGame.matched).length / 2;
  }

  function memoryBestLine(level) {
    var g = state.games.hukommelse[level];
    if (!g || !g.bestMoves) return esc(t('memory.noRecord'));
    return esc(t('memory.bestLine', {
      moves: g.bestMoves,
      time: memoryFmt(g.bestTime)
    }));
  }

  function memoryStatsHTML() {
    var total = memoryGame.cards.length / 2;
    var done = memoryMatchedCount();
    var g = state.games.hukommelse[memoryGame.level];
    return '<div class="memory-stats">' +
      '<div><b id="memory-moves">' + memoryGame.moves + '</b><span>' + esc(t('memory.moves')) + '</span></div>' +
      '<div><b id="memory-time">' + memoryFmt(memoryElapsed()) + '</b><span>' + esc(t('memory.time')) + '</span></div>' +
      '<div><b>' + done + '/' + total + '</b><span>' + esc(t('memory.pairs')) + '</span></div>' +
      '<div><b>' + (g ? g.played : 0) + '</b><span>' + esc(t('memory.played')) + '</span></div>' +
      '</div>' +
      '<p class="memory-best">' + esc(t('memory.best')) + ': ' + memoryBestLine(memoryGame.level) + '</p>';
  }

  function memoryResultHTML() {
    if (memoryGame.won) {
      return '<div class="memory-result">' +
        '<h2>' + esc(t('memory.win')) + '</h2>' +
        '<p>' + esc(t('memory.result', { moves: memoryGame.moves, time: memoryFmt(memoryGame.elapsed) })) + '</p>' +
        (memoryGame.newBest ? '<p class="memory-record">🏆 ' + esc(t('memory.newBest')) + '</p>' : '') +
        '<div class="actions"><button class="btn primary" type="button" id="memory-new">' + esc(t('memory.new')) + '</button>' +
        '<a class="btn ghost" href="#/juegos">' + esc(t('memory.back')) + '</a></div>' +
        '</div>';
    }
    return '<p class="memory-help">' + (memoryGame.started ? esc(t('memory.finding')) : esc(t('memory.start'))) + '</p>';
  }

  function memoryPaint() {
    if (!memoryGame) return;
    var board = document.getElementById('memory-board');
    var stats = document.getElementById('memory-stats');
    var result = document.getElementById('memory-result');
    if (board) {
      board.innerHTML = memoryGame.cards.map(function (c, i) {
        var open = memoryGame.flipped.indexOf(i) > -1 || memoryGame.matched[i];
        var cls = 'hukommelse-card' + (open ? ' flipped' : '') + (memoryGame.matched[i] ? ' matched' : '');
        return '<button class="' + cls + '" type="button" data-mem-i="' + i + '"' +
          (memoryGame.matched[i] ? ' disabled' : '') + ' aria-label="' + esc(t('memory.card', { n: i + 1 })) + '">' +
          '<span class="hukommelse-back">🇳🇴</span>' +
          '<span class="hukommelse-front"' + (c.lang === 'no' ? ' dir="ltr"' : '') + '>' + esc(c.text) + '</span>' +
          '</button>';
      }).join('');
    }
    if (stats) stats.innerHTML = memoryStatsHTML();
    if (result) result.innerHTML = memoryResultHTML();
  }

  function memoryWin() {
    if (!memoryGame) return;
    var elapsed = memoryElapsed();
    memoryStop();
    memoryGame.won = true;
    memoryGame.elapsed = elapsed;
    var g = state.games.hukommelse[memoryGame.level];
    g.played += 1;
    if (!g.bestMoves || memoryGame.moves < g.bestMoves || (memoryGame.moves === g.bestMoves && memoryGame.elapsed < g.bestTime)) {
      g.bestMoves = memoryGame.moves;
      g.bestTime = memoryGame.elapsed;
      memoryGame.newBest = true;
    }
    save();
    memoryPaint();
  }

  function memoryFlip(i) {
    if (!memoryGame || memoryGame.won || memoryGame.locked) return;
    if (memoryGame.matched[i] || memoryGame.flipped.indexOf(i) > -1) return;
    memoryStart();
    memoryGame.flipped.push(i);
    var card = memoryGame.cards[i];
    if (card.lang === 'no' && window.TTS) window.TTS.speak(card.text);
    if (memoryGame.flipped.length === 2) {
      memoryGame.moves += 1;
      var a = memoryGame.cards[memoryGame.flipped[0]];
      var b = memoryGame.cards[memoryGame.flipped[1]];
      if (a.pair === b.pair) {
        memoryGame.matched[memoryGame.flipped[0]] = true;
        memoryGame.matched[memoryGame.flipped[1]] = true;
        memoryGame.flipped = [];
        var noCard = a.lang === 'no' ? a : b;
        if (window.TTS) window.TTS.speak(noCard.text);
        if (memoryMatchedCount() === memoryGame.cards.length / 2) memoryWin();
      } else {
        memoryGame.locked = true;
        setTimeout(function () {
          if (!memoryGame) return;
          memoryGame.flipped = [];
          memoryGame.locked = false;
          memoryPaint();
        }, 750);
      }
    }
    memoryPaint();
  }

  function renderMemory(level) {
    memoryInit(level || 'easy');
    var cols = memoryGame.level === 'hard' ? 5 : 4;
    app.innerHTML =
      '<div class="crumbs"><a href="#/juegos">' + esc(t('games.title')) + '</a> <span>›</span> <span>' + esc(t('games.memoryTitle')) + '</span></div>' +
      '<section class="game-hero">' +
      '  <div><span class="eyebrow">' + esc(t('games.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('games.memoryTitle')) + '</h1>' +
      '    <p>' + esc(t('memory.subtitle')) + '</p></div>' +
      '  <button class="btn ghost small" type="button" id="memory-new">' + esc(t('memory.new')) + '</button>' +
      '</section>' +
      '<div class="memory-toolbar" id="memory-levels">' +
      ['easy', 'medium', 'hard'].map(function (lv) {
        return '<button type="button" class="' + (memoryGame.level === lv ? 'active' : '') + '" data-memory-level="' + lv + '">' + esc(t('memory.' + lv)) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="memory-layout">' +
      '  <section class="memory-panel"><div class="hukommelse-grid" id="memory-board" style="--cols:' + cols + '"></div></section>' +
      '  <aside class="memory-side">' +
      '    <div class="wordle-side-card" id="memory-stats"></div>' +
      '    <div class="wordle-side-card" id="memory-result"></div>' +
      '  </aside>' +
      '</div>';

    memoryPaint();

    document.getElementById('memory-board').addEventListener('click', function (e) {
      var b = e.target.closest('[data-mem-i]');
      if (b) memoryFlip(Number(b.getAttribute('data-mem-i')));
    });
    document.getElementById('memory-levels').addEventListener('click', function (e) {
      var b = e.target.closest('[data-memory-level]');
      if (b) {
        memoryStop();
        renderMemory(b.getAttribute('data-memory-level'));
      }
    });
  }

  /* =======================================================
     Meldinger: grupos de WhatsApp noruegos
     ======================================================= */

  function chatCard(c) {
    return '<a class="lesson-card chat-card" href="#/melding/' + c.id + '">' +
      '<div class="chat-thumb" aria-hidden="true">' +
      '<span class="chat-thumb-emoji">' + c.emoji + '</span>' +
      '<span class="cb-mini"><i></i><i></i></span>' +
      '<span class="cb-mini right"><i></i></span>' +
      '</div>' +
      '<div class="top"><span class="emoji">' + c.emoji + '</span>' +
      '<span class="num">' + esc(t('chat.cardNum', { level: c.level })) + '</span></div>' +
      '<h3>' + esc(c.title) + '</h3>' +
      '<p class="sub">' + esc(c.subtitle) + '</p>' +
      '<div class="foot">' +
      '<span class="chip plain">' + esc(tp('chat.members', c.people.length)) + '</span>' +
      '<span class="chip plain">' + esc(tp('chat.messages', c.messages.length)) + '</span>' +
      '</div></a>';
  }

  function chatLevelSection(title, sub, levels) {
    var list = CHATS.filter(function (c) { return levels.indexOf(c.level) > -1; });
    if (!list.length) return '';
    return '<h2 class="section-title">' + title + ' <span>' + sub + '</span></h2>' +
      '<div class="grid">' + list.map(chatCard).join('') + '</div>';
  }

  /* =======================================================
     Tull & tøys: packs, tabla de palabras y verbos
     ======================================================= */

  function funExerciseCount() {
    return COURSE.fun.packs.reduce(function (n, p) { return n + p.exercises.length; }, 0);
  }

  function grammarExerciseCount() {
    return GRAMMAR.topics.reduce(function (n, t) { return n + t.exercises.length; }, 0);
  }

  function robinsonExerciseCount() {
    return ROBINSON.chapters.reduce(function (n, ch) { return n + (ch.soon ? 0 : ch.exercises.length); }, 0);
  }

  function totalExerciseCount() {
    return LESSONS.reduce(function (n, l) { return n + l.exercises.length; }, 0) +
      funExerciseCount() + dialogueExerciseCount() + storyExerciseCount() + robinsonExerciseCount() + (A0 ? A0.exercises.length : 0) + grammarExerciseCount() + (BODY.exercises ? BODY.exercises.length : 0);
  }

  function allFunExercises() {
    var out = [];
    COURSE.fun.packs.forEach(function (p) { out = out.concat(p.exercises); });
    return out;
  }

  var funUi = {
    q: '',
    level: 'all',
    tag: 'all',
    sort: 'no',
    asc: true,
    hide: false,
    hideForms: false
  };

  function funTags() {
    var seen = {};
    var out = [];
    COURSE.wordbank.forEach(function (w) {
      if (!seen[w.tag]) { seen[w.tag] = true; out.push(w.tag); }
    });
    return out;
  }

  function filteredWords() {
    var q = norm(funUi.q);
    var list = COURSE.wordbank.filter(function (w) {
      if (funUi.level !== 'all' && w.level !== funUi.level) return false;
      if (funUi.tag !== 'all' && w.tag !== funUi.tag) return false;
      if (!q) return true;
      return norm(w.no + ' ' + w.es + ' ' + (w.note || '')).indexOf(q) > -1;
    });
    list.sort(function (a, b) {
      var av = String(a[funUi.sort] || '');
      var bv = String(b[funUi.sort] || '');
      var cmp = av.localeCompare(bv, 'nb');
      return funUi.asc ? cmp : -cmp;
    });
    return list;
  }

  function paintWords() {
    var body = document.getElementById('wb-body');
    if (!body) return;
    var list = filteredWords();

    document.querySelectorAll('[data-wb-level]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.wbLevel === funUi.level);
    });
    document.querySelectorAll('[data-sort]').forEach(function (b) {
      var mark = b.querySelector('.sort-mark');
      if (!mark) return;
      mark.textContent = b.dataset.sort === funUi.sort ? (funUi.asc ? '↑' : '↓') : '↕';
    });

    body.innerHTML = list.length
      ? list.map(function (w, i) {
        var es = '<span class="wb-dots">•••</span><span class="wb-real">' + esc(w.es) + '</span>';
        return '<tr data-word="' + i + '">' +
          '<td><div class="wb-no">' + say(w.no) + '<span>' + esc(w.no) + '</span></div></td>' +
          '<td class="wb-es">' + es + (w.note ? '<span class="wb-note">' + esc(w.note) + '</span>' : '') + '</td>' +
          '<td><span class="wb-level lvl-' + w.level.toLowerCase() + '">' + w.level + '</span></td>' +
          '<td><span class="wb-tag">' + esc(I18N.tagLabel(w.tag)) + '</span></td></tr>';
      }).join('')
      : '<tr><td colspan="4" class="wb-empty">' + esc(t('fun.noResults')) + '</td></tr>';

    var count = document.getElementById('wb-count');
    if (count) {
      count.textContent = tp('fun.wordCount', list.length, { total: COURSE.wordbank.length }) +
        (funUi.hide ? t('fun.wordCountHide') : '');
    }
  }

  function wordTableHTML() {
    return '<div class="word-tools">' +
      '<input id="wb-q" type="search" placeholder="' + esc(t('fun.searchWords')) + '" value="' + esc(funUi.q) + '" aria-label="' + esc(t('fun.searchLabel')) + '">' +
      '<select id="wb-tag" aria-label="' + esc(t('fun.filterLabel')) + '">' +
      '<option value="all">' + esc(t('fun.allTopics')) + '</option>' +
      funTags().map(function (tag) {
        return '<option value="' + esc(tag) + '"' + (funUi.tag === tag ? ' selected' : '') + '>' + esc(I18N.tagLabel(tag)) + '</option>';
      }).join('') + '</select>' +
      '<label class="wb-switch"><input type="checkbox" id="wb-hide"' + (funUi.hide ? ' checked' : '') + '> ' + esc(t('fun.examMode')) + '</label>' +
      '</div>' +
      '<div class="wb-levels">' +
      ['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (l) {
        return '<button class="fchip" data-wb-level="' + l + '">' + (l === 'all' ? esc(t('fun.all')) : l) + '</button>';
      }).join('') + '</div>' +
      '<div class="wtable-wrap"><table class="wtable' + (funUi.hide ? ' hide-es' : '') + '" id="word-table">' +
      '<thead><tr>' +
      '<th><button class="wb-sort" data-sort="no">' + esc(t('fun.colNo')) + ' <span class="sort-mark">↕</span></button></th>' +
      '<th><button class="wb-sort" data-sort="es">' + esc(t('fun.colEs')) + ' <span class="sort-mark">↕</span></button></th>' +
      '<th><button class="wb-sort" data-sort="level">' + esc(t('fun.colLevel')) + ' <span class="sort-mark">↕</span></button></th>' +
      '<th><button class="wb-sort" data-sort="tag">' + esc(t('fun.colTag')) + ' <span class="sort-mark">↕</span></button></th>' +
      '</tr></thead><tbody id="wb-body"></tbody></table></div>' +
      '<p class="ex-hint" id="wb-count"></p>';
  }

  function bindWordTable() {
    var q = document.getElementById('wb-q');
    if (q) {
      q.addEventListener('input', function () {
        funUi.q = q.value;
        paintWords();
      });
    }
    var tag = document.getElementById('wb-tag');
    if (tag) {
      tag.addEventListener('change', function () {
        funUi.tag = tag.value;
        paintWords();
      });
    }
    document.querySelectorAll('[data-wb-level]').forEach(function (b) {
      b.addEventListener('click', function () {
        funUi.level = b.dataset.wbLevel;
        paintWords();
      });
    });
    document.querySelectorAll('[data-sort]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (funUi.sort === b.dataset.sort) funUi.asc = !funUi.asc;
        else { funUi.sort = b.dataset.sort; funUi.asc = true; }
        paintWords();
      });
    });
    var hide = document.getElementById('wb-hide');
    var table = document.getElementById('word-table');
    if (hide && table) {
      hide.addEventListener('change', function () {
        funUi.hide = hide.checked;
        table.classList.toggle('hide-es', funUi.hide);
        document.querySelectorAll('#wb-body tr.revealed').forEach(function (tr) { tr.classList.remove('revealed'); });
        paintWords();
      });
    }
    var body = document.getElementById('wb-body');
    if (body) {
      body.addEventListener('click', function (e) {
        if (!funUi.hide || e.target.closest('[data-say]')) return;
        var tr = e.target.closest('[data-word]');
        if (tr) tr.classList.toggle('revealed');
      });
    }
    paintWords();
  }

  function verbTableHTML() {
    return '<div class="wtable-wrap"><table class="wtable verb-table' + (funUi.hideForms ? ' hide-forms' : '') + '" id="verb-table">' +
      '<thead><tr><th>' + esc(t('fun.infinitive')) + '</th><th>' + esc(t('fun.present')) + '</th><th>' + esc(t('fun.past')) + '</th><th>' + esc(t('fun.perfect')) + '</th></tr></thead><tbody>' +
      COURSE.verbs.map(function (v) {
        return '<tr>' +
          '<td><div class="wb-no">' + say(v.inf) + '<span>' + esc(v.inf) + '</span></div>' +
          '<span class="wb-note">' + esc(v.es) + '</span></td>' +
          '<td><span class="vb-form">' + esc(v.present) + '</span></td>' +
          '<td><span class="vb-form">' + esc(v.past) + '</span></td>' +
          '<td><span class="vb-form">' + esc(v.perfect) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="actions" style="margin-top:.8rem">' +
      '<button class="btn ghost small" id="vb-hide">' + esc(funUi.hideForms ? t('fun.showForms') : t('fun.hideForms')) + '</button>' +
      '<a class="btn ghost small" href="#/tull/verbos">' + esc(t('fun.practice')) + '</a>' +
      '</div>' +
      '<p class="ex-hint" style="margin-top:.6rem">' + esc(t('fun.verbTip')) + '</p>';
  }

  function bindVerbTable() {
    var btn = document.getElementById('vb-hide');
    var table = document.getElementById('verb-table');
    if (!btn || !table) return;
    btn.addEventListener('click', function () {
      funUi.hideForms = !funUi.hideForms;
      table.classList.toggle('hide-forms', funUi.hideForms);
      btn.textContent = funUi.hideForms ? t('fun.showForms') : t('fun.hideForms');
    });
  }

  function funCard(p) {
    var st = state.fun[p.id];
    return '<a class="fun-card" href="#/tull/' + p.id + '">' +
      '<div class="head"><span class="fun-emoji">' + p.emoji + '</span>' +
      '<span class="chip">' + esc(p.level) + '</span></div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p>' + esc(p.subtitle) + '</p>' +
      '<div class="foot"><span class="chip plain">' + esc(tp('lesson.exercises', p.exercises.length)) + '</span>' +
      (st ? '<span class="chip done">✓ ' + st.best + '/' + st.total + '</span>' : '<span class="chip">' + esc(t('fun.newPack')) + '</span>') +
      '<span class="go">' + esc(t('fun.play')) + '</span></div></a>';
  }

  function renderFun(packId) {
    if (packId) { renderFunPack(packId); return; }

    app.innerHTML =
      '<section class="fun-hero">' +
      '  <div class="fun-hero-text">' +
      '    <span class="eyebrow">' + esc(t('fun.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('fun.title')) + '</h1>' +
      '    <p>' + esc(COURSE.fun.intro) + '</p>' +
      '    <div class="hero-actions">' +
      '      <button class="btn primary" id="mix-start">' + esc(t('fun.mix')) + '</button>' +
      '      <button class="btn ghost" id="go-table">' + esc(t('fun.wordTable')) + '</button>' +
      '      <button class="btn ghost" id="go-verbs">' + esc(t('fun.verbs')) + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <aside class="fun-hero-card">' +
      '    <div><h3>' + esc(t('fun.newExercises')) + '</h3><div class="big-num">' + funExerciseCount() + ' <small>' + esc(t('fun.toLaugh')) + '</small></div></div>' +
      '    <div><h3>' + esc(t('fun.wordsInTable')) + '</h3><div class="big-num">' + COURSE.wordbank.length + ' <small>' + esc(t('fun.withAudio')) + '</small></div></div>' +
      '    <p class="fun-quote">«Det finnes ikke dårlig vær, bare dårlige klær.»<span>' + esc(t('fun.quoteBy')) + '</span></p>' +
      '  </aside>' +
      '</section>' +

      '<h2 class="section-title">' + esc(t('fun.chooseChaos')) + ' <span>' + esc(t('fun.chooseChaosSub')) + '</span></h2>' +
      '<div class="fun-grid">' + COURSE.fun.packs.map(funCard).join('') + '</div>' +

      '<section class="card" id="tabla" style="margin-top:1.6rem">' +
      '  <h2>' + esc(t('fun.tableTitle')) + ' <span class="h2-note">' + esc(t('fun.tableNote', { n: COURSE.wordbank.length })) + '</span></h2>' +
      '  <p class="ex-hint" style="margin-bottom:.8rem">' + esc(t('fun.tableIntro')) + '</p>' +
      wordTableHTML() +
      '</section>' +

      '<section class="card" id="verbos">' +
      '  <h2>' + esc(t('fun.verbTitle')) + ' <span class="h2-note">' + esc(t('fun.verbNote')) + '</span></h2>' +
      '  <p class="ex-hint" style="margin-bottom:.8rem">' + esc(t('fun.verbIntro')) + '</p>' +
      verbTableHTML() +
      '</section>';

    var mix = document.getElementById('mix-start');
    if (mix) mix.addEventListener('click', function () { location.hash = '#/tull/mix'; });
    var gt = document.getElementById('go-table');
    if (gt) gt.addEventListener('click', function () { document.getElementById('tabla').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    var gv = document.getElementById('go-verbs');
    if (gv) gv.addEventListener('click', function () { document.getElementById('verbos').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    bindWordTable();
    bindVerbTable();
  }

  function renderFunPack(packId) {
    var pack = COURSE.fun.packs.find(function (p) { return p.id === packId; });
    var items = null;
    var isMix = packId === 'mix';

    if (isMix) {
      pack = {
        id: 'mix',
        emoji: '🎲',
        level: 'A1–B2',
        title: t('fun.mixTitle'),
        subtitle: t('fun.mixSub'),
        intro: t('fun.mixIntro')
      };
      items = shuffle(allFunExercises()).slice(0, 10);
    } else {
      items = pack ? pack.exercises : null;
    }

    if (!pack || !items) { renderFun(); return; }

    var st = state.fun[pack.id];
    app.innerHTML =
      '<div class="crumbs"><a href="#/tull">' + esc(t('nav.fun')) + '</a> <span>›</span> <span>' + esc(pack.title) + '</span></div>' +
      '<header class="lesson-head">' +
      '  <div class="kicker"><span class="emoji">' + pack.emoji + '</span>' +
      '    <span class="chip">' + esc(pack.level) + '</span>' +
      '    <span class="chip plain">' + esc(tp('lesson.exercises', items.length)) + '</span></div>' +
      '  <h1>' + esc(pack.title) + '</h1>' +
      '  <p class="lead">' + esc(pack.subtitle) + '</p>' +
      '  <p class="ex-hint" style="margin-top:.7rem;max-width:70ch">' + esc(pack.intro) + '</p>' +
      '</header>' +
      '<section class="card"><div id="fun-mount">' +
      '  <div class="actions">' +
      '    <button class="btn primary" id="start-fun">' + esc(t('fun.start', { n: items.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('fun.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '  </div>' +
      '</div></section>';

    document.getElementById('start-fun').addEventListener('click', function () {
      var mount = document.getElementById('fun-mount');
      mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, items, {
        label: pack.title,
        exitLabel: t('fun.back'),
        onExit: function () { location.hash = '#/tull'; },
        onDone: function (res) {
          var prev = state.fun[pack.id];
          state.fun[pack.id] = {
            best: Math.max(prev ? prev.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();

          if (!isMix) {
            items.forEach(function (it, i) {
              var sig = 'fun#' + pack.id + '#' + i;
              if (res.failed.indexOf(it) > -1) addReview(sig);
              else removeReview(sig);
            });
          }

          save();
          refreshHud();
          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* ---------------- Kjerneord: las 1000 palabras clave ---------------- */

  var corePackId = '1';
  var coreQuery = '';
  var coreFilter = 'all';
  var CORE_CATS = ['greet', 'pron', 'q', 'verb1', 'verb2', 'time', 'place', 'food', 'health', 'link', 'home', 'objects', 'kitchen', 'shop', 'routine', 'actions', 'money', 'social', 'family', 'people', 'feelings', 'plans', 'freetime', 'future', 'socialfood', 'personality', 'communication', 'celebration', 'bodyparts', 'organs', 'symptoms', 'doctor', 'pharmacy', 'emergency', 'habits', 'mental', 'appointments', 'movement', 'jobsearch', 'workplace', 'contract', 'salary', 'paperwork', 'authority', 'meetings', 'skills', 'jobtypes', 'worklife', 'city', 'travel', 'hotel', 'tourism', 'weather', 'nature', 'culture', 'abroad', 'transport', 'directions', 'add', 'contrast', 'cause', 'consequence', 'sequence', 'purpose', 'condition', 'nuance', 'discourse', 'degree', 'opinion', 'agreement', 'argument', 'comparison', 'doubt', 'discussion', 'society', 'ethics', 'persuasion', 'conclusion', 'politics', 'news', 'law', 'economy', 'environment', 'arts', 'history', 'religion', 'regions', 'civic'];

  function corePack(id) {
    return CORE.packs.find(function (p) { return p.id === id; }) || null;
  }

  function coreKnownCount(pack) {
    if (!pack || !pack.words) return 0;
    return pack.words.filter(function (w) { return state.core.known[w.id]; }).length;
  }

  function coreAvailable() {
    return CORE.packs.filter(function (p) { return p.words && p.words.length; });
  }

  function coreWordCard(w) {
    var known = !!state.core.known[w.id];
    return '<div class="core-word' + (known ? ' known' : '') + '" data-word="' + w.id + '">' +
      '<div class="cw-main">' +
      '  <div class="cw-top"><b class="cw-no">' + esc(w.no) + '</b>' + say(w.no) +
      (w.chunk ? '<span class="chip plain">' + esc(t('core.chunk')) + '</span>' : '') + '</div>' +
      '  <span class="cw-es">' + esc(w.es) + '</span>' +
      (w.forms ? '<span class="cw-forms">' + esc(w.forms) + '</span>' : '') +
      '</div>' +
      '<button type="button" class="cw-know' + (known ? ' on' : '') + '" data-know="' + w.id + '">' +
      (known ? '✓ ' + esc(t('core.known')) : esc(t('core.markKnown'))) + '</button>' +
      '</div>';
  }

  function paintCoreWords() {
    var box = document.getElementById('core-words');
    var pack = corePack(corePackId);
    if (!box || !pack) return;
    var q = String(coreQuery).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    var html = '';
    CORE_CATS.forEach(function (cat) {
      var list = pack.words.filter(function (w) {
        if (w.cat !== cat) return false;
        if (coreFilter === 'known' && !state.core.known[w.id]) return false;
        if (coreFilter === 'pending' && state.core.known[w.id]) return false;
        if (!q) return true;
        return (w.no + ' ' + w.es + ' ' + (w.forms || '')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) > -1;
      });
      if (!list.length) return;
      html += '<h3 class="core-cat">' + esc(t('core.cat.' + cat)) + '</h3>' +
        '<div class="core-word-grid">' + list.map(coreWordCard).join('') + '</div>';
    });
    box.innerHTML = html || '<div class="empty core-empty"><span class="big">🔎</span>' + esc(t('core.none')) + '</div>';
  }

  function refreshCoreProgress(pack) {
    var known = coreKnownCount(pack);
    var total = pack.words.length;
    var text = document.getElementById('core-known');
    var meter = document.getElementById('core-meter');
    if (text) text.textContent = t('core.learned', { n: known, total: total });
    if (meter) meter.style.width = Math.round((known / total) * 100) + '%';
  }

  function renderCore() {
    var available = coreAvailable();
    var totalAvail = available.reduce(function (n, p) { return n + p.words.length; }, 0);
    var known = available.reduce(function (n, p) { return n + coreKnownCount(p); }, 0);
    var pct = totalAvail ? Math.round((known / totalAvail) * 100) : 0;

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('core.crumb')) + '</span></div>' +
      '<section class="colo-intro core-intro">' +
      '  <span class="eyebrow">' + esc(t('core.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('core.title')) + '</h1>' +
      '  <p>' + esc(t('core.intro')) + '</p>' +
      '  <div class="lessons-progress"><span>' + esc(t('core.available', { n: totalAvail, total: CORE.totalTarget })) + '</span>' +
      '    <span class="meter"><i style="width:' + pct + '%"></i></span></div>' +
      '</section>' +
      '<section class="core-packs">' + CORE.packs.map(function (p) {
        var done = coreKnownCount(p);
        var best = state.core.packs[p.id];
        if (!p.words || p.soon) {
          return '<div class="core-pack soon">' +
            '<div class="cp-top"><span>' + p.emoji + '</span><span class="chip plain">' + p.level + '</span></div>' +
            '<h3>' + esc(p.title) + '</h3><p>' + esc(p.subtitle) + '</p>' +
            '<span class="cp-soon">🔒 ' + esc(t('core.soon')) + '</span></div>';
        }
        return '<a class="core-pack" href="#/kjerneord/' + p.id + '">' +
          '<div class="cp-top"><span>' + p.emoji + '</span><span class="chip plain">' + p.level + '</span></div>' +
          '<h3>' + esc(p.title) + '</h3><p>' + esc(p.subtitle) + '</p>' +
          '<div class="cp-foot"><span class="chip done">✓ ' + done + '/' + p.words.length + '</span>' +
          (best ? '<span class="chip plain">' + esc(t('core.best', { best: best.best, total: best.total })) + '</span>' : '') +
          '</div></a>';
      }).join('') + '</section>' +
      '<p class="core-note">' + esc(t('core.note')) + '</p>';
  }

  function coreTestItems(pack) {
    var picked = shuffle(pack.words).slice(0, 10);
    return picked.map(function (w, i) {
      var reverse = i % 2 === 1;
      var correct = reverse ? w.no : w.es;
      var pool = [];
      pack.words.forEach(function (x) {
        var v = reverse ? x.no : x.es;
        if (v !== correct && pool.indexOf(v) === -1) pool.push(v);
      });
      var options = pickOptions(correct, pool, 4);
      return {
        type: 'mcq',
        prompt: reverse ? t('core.reverse', { es: w.es }) : t('core.forward', { no: w.no }),
        options: options,
        answer: options.indexOf(correct),
        explain: ''
      };
    });
  }

  function startCoreTest(pack) {
    var mount = document.getElementById('core-test-mount');
    if (!mount) return;
    mount.style.display = 'block';
    mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
    runExercises(mount, coreTestItems(pack), {
      label: t('core.testLabel'),
      onDone: function (res) {
        var prev = state.core.packs[pack.id] || { best: 0 };
        state.core.packs[pack.id] = {
          best: Math.max(prev.best || 0, res.correct),
          total: 10,
          at: Date.now()
        };
        addXp(res.correct * 10);
        markDay();
        save();
        refreshHud();
        var box = mount.querySelector('.result');
        if (box) box.insertAdjacentHTML('beforeend', '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
      }
    });
  }

  function renderCorePack(id) {
    var pack = corePack(id);
    if (!pack || !pack.words) { renderCore(); return; }
    corePackId = pack.id;
    coreQuery = '';
    coreFilter = 'all';
    var known = coreKnownCount(pack);
    var best = state.core.packs[pack.id];

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <a href="#/kjerneord">' + esc(t('core.crumb')) + '</a> <span>›</span> <span>' + esc(pack.title) + '</span></div>' +
      '<section class="colo-intro core-intro">' +
      '  <span class="eyebrow">' + esc(t('core.eyebrow')) + '</span>' +
      '  <h1>' + esc(pack.title) + '</h1>' +
      '  <p>' + esc(pack.subtitle) + '</p>' +
      '  <div class="core-meta"><span class="chip plain">' + esc(pack.level) + '</span>' +
      '    <span class="chip plain">' + esc(tp('core.words', pack.words.length)) + '</span>' +
      (best ? '<span class="chip plain">' + esc(t('core.best', { best: best.best, total: best.total })) + '</span>' : '') + '</div>' +
      '  <div class="lessons-progress"><span id="core-known">' + esc(t('core.learned', { n: known, total: pack.words.length })) + '</span>' +
      '    <span class="meter"><i id="core-meter" style="width:' + Math.round((known / pack.words.length) * 100) + '%"></i></span></div>' +
      '  <div class="fun-banner-actions lessons-actions"><a class="btn ghost" href="#/kjerneord">' + esc(t('core.back')) + '</a>' +
      '    <a class="btn primary" href="#/flashcards/' + pack.id + '">' + esc(t('flash.studyPack')) + '</a></div>' +
      '</section>' +

      '<section class="card"><div class="core-toolbar">' +
      '  <input id="core-q" type="search" placeholder="' + esc(t('core.search')) + '" aria-label="' + esc(t('core.search')) + '">' +
      '  <div class="level-chips">' +
      '    <button type="button" class="level-chip active" data-cfilter="all">' + esc(t('core.all')) + '</button>' +
      '    <button type="button" class="level-chip" data-cfilter="pending">' + esc(t('core.pending')) + '</button>' +
      '    <button type="button" class="level-chip" data-cfilter="known">' + esc(t('core.knownFilter')) + '</button>' +
      '  </div>' +
      '</div><div id="core-words"></div></section>' +

      '<section class="card" id="core-test-card"><h2>' + esc(t('core.test')) + '</h2>' +
      '<p class="muted">' + esc(t('core.testIntro')) + '</p>' +
      '<div class="actions"><button class="btn primary" id="start-core-test" type="button">' + esc(t('core.startTest')) + '</button></div>' +
      '<div id="core-test-mount" style="display:none"></div></section>';

    paintCoreWords();
    refreshCoreProgress(pack);

    var input = document.getElementById('core-q');
    input.addEventListener('input', function () {
      coreQuery = input.value;
      paintCoreWords();
    });
    document.querySelectorAll('[data-cfilter]').forEach(function (b) {
      b.addEventListener('click', function () {
        coreFilter = b.getAttribute('data-cfilter');
        document.querySelectorAll('[data-cfilter]').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        paintCoreWords();
      });
    });
    document.getElementById('core-words').addEventListener('click', function (e) {
      var b = e.target.closest('[data-know]');
      if (!b) return;
      var id = b.getAttribute('data-know');
      if (state.core.known[id]) delete state.core.known[id];
      else state.core.known[id] = true;
      save();
      markDay();
      paintCoreWords();
      refreshCoreProgress(pack);
    });
    document.getElementById('start-core-test').addEventListener('click', function () {
      startCoreTest(pack);
    });
  }

  /* ---------------- Lecciones ---------------- */


  var LESSON_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  function plainSearch(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function lessonMatches(l) {
    var q = plainSearch(lessonsQuery.trim());
    if (!q) return true;
    return plainSearch(l.title + ' ' + l.subtitle + ' ' + l.level + ' ' + l.goals.join(' ')).indexOf(q) > -1;
  }

  function paintLessonsList() {
    var box = document.getElementById('lessons-list');
    if (!box) return;
    var levels = lessonsLevel === 'all' ? LESSON_LEVELS : [lessonsLevel];
    var html = '';
    levels.forEach(function (lv) {
      var list = LESSONS.filter(function (l) { return l.level === lv && lessonMatches(l); });
      if (!list.length) return;
      html += '<h2 class="section-title">' + lv + ' <span>' + esc(tp('lessons.count', list.length)) + '</span></h2>' +
        '<div class="grid">' + list.map(lessonCard).join('') + '</div>';
    });
    box.innerHTML = html || '<div class="empty lessons-empty"><span class="big">🔎</span>' + esc(t('lessons.none')) + '</div>';
    var next = nextLesson();
    var card = box.querySelector('.lesson-card[href="#/leksjon/' + next.id + '"]');
    if (card) card.classList.add('next-lesson');
  }

  function renderLessons(levelArg) {
    var wanted = String(levelArg || '').toUpperCase();
    lessonsLevel = LESSON_LEVELS.indexOf(wanted) > -1 ? wanted : 'all';
    lessonsQuery = '';
    var done = completedCount();
    var total = LESSONS.length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    var next = nextLesson();

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('lesson.crumb')) + '</span></div>' +
      '<section class="colo-intro lessons-intro">' +
      '  <span class="eyebrow">' + esc(t('lessons.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('lessons.title')) + '</h1>' +
      '  <p>' + esc(t('lessons.intro')) + '</p>' +
      '  <div class="lessons-progress"><span>' + esc(t('lessons.progress', { done: done, total: total })) + '</span>' +
      '    <span class="meter"><i style="width:' + pct + '%"></i></span></div>' +
      '  <div class="fun-banner-actions lessons-actions">' +
      '    <a class="btn primary" href="#/leksjon/' + next.id + '">' + esc(t('lessons.continue', { title: next.title })) + '</a>' +
      '    <a class="btn ghost" href="#/nivel">' + esc(t('lessons.test')) + '</a>' +
      '    <a class="btn ghost" href="#/gramatica">' + esc(t('grammar.title')) + '</a>' +
      '  </div>' +
      '</section>' +
      '<section class="a0-strip">' +
      '  <div><span class="eyebrow">' + esc(t('home.a0Eyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.a0Title')) + '</h2>' +
      '    <p>' + esc(t('home.a0Text')) + '</p></div>' +
      '  <a class="btn primary" href="#/a0">' + esc(t('home.a0Enter')) + '</a>' +
      '</section>' +
      '<div class="lessons-toolbar">' +
      '  <input id="lesson-q" type="search" placeholder="' + esc(t('lessons.search')) + '" aria-label="' + esc(t('lessons.search')) + '">' +
      '  <div class="level-chips">' +
      '    <button type="button" class="level-chip' + (lessonsLevel === 'all' ? ' active' : '') + '" data-level="all">' +
      esc(t('lessons.all')) + ' <small>' + total + '</small></button>' +
      LESSON_LEVELS.map(function (lv) {
        var n = LESSONS.filter(function (l) { return l.level === lv; }).length;
        return '<button type="button" class="level-chip' + (lessonsLevel === lv ? ' active' : '') + '" data-level="' + lv + '">' +
          lv + ' <small>' + n + '</small></button>';
      }).join('') +
      '  </div>' +
      '</div>' +
      '<div id="lessons-list"></div>';

    paintLessonsList();

    var input = document.getElementById('lesson-q');
    input.addEventListener('input', function () {
      lessonsQuery = input.value;
      paintLessonsList();
    });
    document.querySelectorAll('.level-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        lessonsLevel = b.getAttribute('data-level');
        document.querySelectorAll('.level-chip').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        try { history.replaceState(null, '', lessonsLevel === 'all' ? '#/lecciones' : '#/lecciones/' + lessonsLevel); } catch (e) { /* file:// */ }
        paintLessonsList();
      });
    });
  }


  function planDayIndex() {
    var d = new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 86400000);
  }

  function dailyPlanHTML() {
    ensureDaily();
    var day = planDayIndex();
    var goal = state.daily.goal;
    var xp = state.daily.xp;
    var pct = Math.min(100, Math.round((xp / goal) * 100));
    var topics = GRAMMAR.topics || [];
    var stories = storyLive();
    var packs = flashPacks();
    var g = topics.length ? topics[day % topics.length] : null;
    var st = stories.length ? stories[day % stories.length] : null;
    var pk = packs.length ? packs[day % packs.length] : null;
    var done = xp >= goal;
    function planCard(href, icon, title, text) {
      return '<a class="plan-card" href="' + href + '">' +
        '<span class="plan-icon">' + icon + '</span>' +
        '<span class="plan-body"><b>' + esc(title) + '</b><small>' + esc(text) + '</small></span>' +
        '<span class="plan-arrow">→</span></a>';
    }
    return '<section class="card daily-plan">' +
      '<div class="daily-ring' + (done ? ' done' : '') + '" id="daily-ring" dir="ltr" role="progressbar" aria-valuemin="0" aria-valuemax="' + goal + '" aria-valuenow="' + xp + '" aria-label="' + esc(t('plan.title')) + '" style="--pct:' + pct + '">' +
      '  <span><b id="daily-xp">' + xp + '</b><small id="daily-goal">/ ' + goal + ' XP</small></span></div>' +
      '<div class="daily-copy">' +
      '  <span class="eyebrow">' + esc(t('plan.eyebrow')) + '</span>' +
      '  <h2>' + esc(t('plan.title')) + '</h2>' +
      '  <p>' + esc(t('plan.intro')) + '</p>' +
      '  <div class="goal-options" id="daily-goals">' +
      [50, 100, 150].map(function (g2) {
        return '<button type="button" class="' + (goal === g2 ? 'active' : '') + '" data-daily-goal="' + g2 + '" aria-pressed="' + (goal === g2 ? 'true' : 'false') + '">' + esc(t('plan.goalOption', { n: g2 / 10 })) + '</button>';
      }).join('') +
      '  </div>' +
      '</div>' +
      '<div class="plan-cards">' +
      (pk ? planCard('#/flashcards/' + pk.id, '🧠', t('flash.title'), pk.title + ' · ' + t('plan.flashText')) : '') +
      (g ? planCard('#/gramatica/' + g.id, '📘', t('plan.grammarTitle'), g.title + ' · ' + t('plan.grammarText')) : '') +
      (st ? planCard('#/historien/' + st.id, '📖', t('plan.storyTitle'), t('story.chapter', { n: st.num }) + ' · ' + st.title) : '') +
      '</div></section>';
  }

  function paintDailyRing() {
    ensureDaily();
    var xp = state.daily.xp;
    var goal = state.daily.goal;
    var pct = Math.min(100, Math.round((xp / goal) * 100));
    var ring = document.getElementById('daily-ring');
    if (ring) {
      ring.style.setProperty('--pct', String(pct));
      ring.classList.toggle('done', xp >= goal);
      ring.setAttribute('aria-valuemax', String(goal));
      ring.setAttribute('aria-valuenow', String(xp));
    }
    var xpEl = document.getElementById('daily-xp');
    var goalEl = document.getElementById('daily-goal');
    if (xpEl) xpEl.textContent = xp;
    if (goalEl) goalEl.textContent = '/ ' + goal + ' XP';
  }

  function bindDailyPlan() {
    var box = document.getElementById('daily-goals');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-daily-goal]');
      if (!b) return;
      ensureDaily();
      state.daily.goal = Number(b.getAttribute('data-daily-goal')) || 100;
      save();
      box.querySelectorAll('[data-daily-goal]').forEach(function (x) {
        x.classList.toggle('active', x === b);
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      paintDailyRing();
    });
  }

  function weekDaysPracticed() {
    var start = weekKey();
    var end = todayKey();
    return Object.keys(state.days).filter(function (k) {
      return k >= start && k <= end;
    }).length;
  }

  function weeklyMissionList() {
    ensureWeekly();
    return [
      {
        id: 'days', icon: '🔥', target: 3, reward: 40,
        value: Math.min(3, weekDaysPracticed()),
        title: t('missions.daysTitle'), sub: t('missions.daysSub'),
        progressKey: 'missions.progress'
      },
      {
        id: 'cards', icon: '🧠', target: 20, reward: 40,
        value: Math.min(20, state.weekly.cards),
        title: t('missions.cardsTitle'), sub: t('missions.cardsSub'),
        progressKey: 'missions.progress'
      },
      {
        id: 'xp', icon: '⚡', target: 300, reward: 40,
        value: Math.min(300, state.weekly.xp),
        title: t('missions.xpTitle'), sub: t('missions.xpSub'),
        progressKey: 'missions.progressXp'
      }
    ];
  }

  function weeklyMissionCard(m) {
    var complete = m.value >= m.target;
    var claimed = !!state.weekly.claimed[m.id];
    var pct = Math.min(100, Math.round((m.value / m.target) * 100));
    return '<article class="mission-card' + (complete ? ' complete' : '') + (claimed ? ' claimed' : '') + '">' +
      '<div class="mission-top">' +
      '  <span class="mission-icon" aria-hidden="true">' + m.icon + '</span>' +
      '  <span class="mission-title"><b>' + esc(m.title) + '</b><small>' + esc(m.sub) + '</small></span>' +
      '  <span class="mission-reward">+' + m.reward + ' XP</span>' +
      '</div>' +
      '<div class="mission-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + m.target + '" aria-valuenow="' + m.value + '" aria-label="' + esc(m.title) + '"><i style="width:' + pct + '%"></i></div>' +
      '<div class="mission-foot">' +
      '  <span class="mission-progress">' + esc(t(m.progressKey, { value: m.value, target: m.target })) + '</span>' +
      (claimed ? '<span class="mission-status done">✓ ' + esc(t('missions.claimed')) + '</span>' :
        complete ? '<button type="button" class="mission-claim" data-claim-mission="' + m.id + '">' + esc(t('missions.claim', { n: m.reward })) + '</button>' :
          '<span class="mission-status">' + esc(t('missions.pending')) + '</span>') +
      '</div></article>';
  }

  function weeklyMissionsHTML() {
    var list = weeklyMissionList();
    var done = list.filter(function (m) { return m.value >= m.target; }).length;
    return '<section class="card weekly-missions" id="weekly-missions">' +
      '<div class="weekly-missions-head">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('missions.eyebrow')) + '</span>' +
      '    <h2>' + esc(t('missions.title')) + '</h2>' +
      '    <p>' + esc(t('missions.intro')) + '</p>' +
      '  </div>' +
      '  <span class="missions-count' + (done === list.length ? ' all' : '') + '">' + esc(t('missions.summary', { done: done, total: list.length })) + '</span>' +
      '</div>' +
      '<div class="missions-grid">' + list.map(weeklyMissionCard).join('') + '</div>' +
      '</section>';
  }

  function claimWeeklyMission(id) {
    ensureWeekly();
    var mission = weeklyMissionList().find(function (m) { return m.id === id; });
    if (!mission || mission.value < mission.target || state.weekly.claimed[id]) return null;
    state.weekly.claimed[id] = true;
    grantBonusXp(mission.reward);
    save();
    refreshHud();
    paintDailyRing();
    return mission;
  }

  function bindWeeklyMissions() {
    var section = document.getElementById('weekly-missions');
    if (!section) return;
    section.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-claim-mission]');
      if (!btn) return;
      var mission = claimWeeklyMission(btn.getAttribute('data-claim-mission'));
      if (!mission) return;
      var card = btn.closest('.mission-card');
      var status = document.createElement('span');
      status.className = 'mission-status done';
      status.textContent = '✓ ' + t('missions.claimed');
      btn.replaceWith(status);
      if (card) card.classList.add('claimed');
    });
  }

  /* =======================================================
     Pronunciación con micrófono
     ======================================================= */

  var PRON_XP = 15;
  var PRON_PASS = 75;
  var pronUi = null;
  var pronRecognition = null;
  var pronPhraseCache = null;

  function pronNorm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[.,!?;:«»"“”'’()\-–—]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function pronPhrases() {
    if (pronPhraseCache) return pronPhraseCache;
    var out = [];
    var seen = {};
    function addPhrase(no, es, level, topic, id) {
      if (!no || !es) return false;
      var key = pronNorm(no);
      if (!key || seen[key]) return false;
      seen[key] = true;
      out.push({ id: id, no: no, es: es, level: level, topic: topic });
      return true;
    }
    if (A0 && A0.phrases) {
      A0.phrases.forEach(function (p, i) {
        addPhrase(p.no, p.es, 'A0', t('pron.basics'), 'a0-' + i);
      });
    }
    LESSONS.forEach(function (l) {
      var added = 0;
      (l.phrases || []).forEach(function (p, i) {
        if (added) return;
        if (addPhrase(p.no, p.es, l.level, l.title, l.id + '-p' + i)) added = 1;
      });
    });
    pronPhraseCache = out;
    return out;
  }

  function pronLevels() {
    var order = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var levels = [];
    pronPhrases().forEach(function (p) {
      if (levels.indexOf(p.level) === -1) levels.push(p.level);
    });
    return levels.sort(function (a, b) {
      var ia = order.indexOf(a);
      var ib = order.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }

  function pronFiltered() {
    var all = pronPhrases();
    if (!pronUi || pronUi.level === 'all') return all;
    return all.filter(function (p) { return p.level === pronUi.level; });
  }

  function pronFind(id) {
    return pronPhrases().find(function (p) { return p.id === id; }) || null;
  }

  function pronSpeechSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function pronLev(a, b) {
    var m = a.length;
    var n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [];
    for (var j = 0; j <= n; j++) prev[j] = j;
    for (var i = 1; i <= m; i++) {
      var cur = [i];
      for (var k = 1; k <= n; k++) {
        cur[k] = Math.min(
          prev[k] + 1,
          cur[k - 1] + 1,
          prev[k - 1] + (a.charAt(i - 1) === b.charAt(k - 1) ? 0 : 1)
        );
      }
      prev = cur;
    }
    return prev[n];
  }

  function pronWordSim(a, b) {
    if (a === b) return 1;
    var max = Math.max(a.length, b.length) || 1;
    return 1 - pronLev(a, b) / max;
  }

  function pronCompare(target, said) {
    var tw = pronNorm(target).split(' ').filter(Boolean);
    var sw = pronNorm(said).split(' ').filter(Boolean);
    if (!tw.length || !sw.length) return { score: 0, missing: tw, extra: sw, matched: 0, text: said };
    var used = {};
    var missing = [];
    var matched = 0;
    tw.forEach(function (word) {
      var best = -1;
      var bestSim = 0;
      sw.forEach(function (w, i) {
        if (used[i]) return;
        var sim = pronWordSim(word, w);
        if (sim > bestSim) { bestSim = sim; best = i; }
      });
      if (best > -1 && bestSim >= 0.72) {
        used[best] = true;
        matched++;
      } else {
        missing.push(word);
      }
    });
    var recall = matched / tw.length;
    var extra = sw.filter(function (_, i) { return !used[i]; });
    var precision = sw.length ? (sw.length - extra.length) / sw.length : 0;
    var score = Math.round((recall * 0.82 + Math.min(1, precision) * 0.18) * 100);
    if (pronNorm(target) === pronNorm(said)) score = 100;
    return { score: score, missing: missing, extra: extra, matched: matched, text: said };
  }

  function pronPaintLevels() {
    document.querySelectorAll('[data-pron-level]').forEach(function (b) {
      var on = b.getAttribute('data-pron-level') === (pronUi ? pronUi.level : 'all');
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function pronPaintStage() {
    var stage = document.getElementById('pron-stage');
    if (!stage) return;
    var phrase = pronFind(pronUi && pronUi.id);
    if (!phrase) { stage.innerHTML = '<p class="muted">' + esc(t('pron.listEmpty')) + '</p>'; return; }
    var list = pronFiltered();
    var index = list.indexOf(phrase);
    var best = Number(state.pron.best[phrase.id]) || 0;
    var rewarded = !!state.pron.rewarded[phrase.id];
    var listening = !!pronUi.listening;
    var supported = pronSpeechSupported();
    var result = pronUi.result;
    var error = pronUi.error;

    var mic = supported ? '<div class="pron-mic-area">' +
      '<button type="button" class="pron-mic' + (listening ? ' listening' : '') + '" data-pron-action="listen"' +
      (listening ? ' disabled aria-pressed="true"' : ' aria-pressed="false"') + '>' +
      '<span class="pron-mic-icon" aria-hidden="true">' + (listening ? '🎧' : '🎙️') + '</span>' +
      '<span>' + esc(listening ? t('pron.micListening') : t('pron.micStart')) + '</span>' +
      '</button>' +
      '<p class="pron-hint" aria-live="polite">' + esc(listening ? t('pron.listeningHint') : t('pron.micHint')) + '</p>' +
      '</div>' : '<div class="pron-unsupported">' + esc(t('pron.unsupported')) + '</div>';

    var resultHTML = '';
    if (error) {
      resultHTML = '<p class="pron-error" role="alert">' + esc(error) + '</p>';
    } else if (result) {
      var score = result.score;
      var cls = score >= 80 ? 'high' : score >= 50 ? 'mid' : 'low';
      var feedback = score >= 90 ? t('pron.feedbackGreat')
        : score >= 75 ? t('pron.feedbackGood')
          : score >= 50 ? t('pron.feedbackClose')
            : t('pron.feedbackAgain');
      resultHTML = '<div class="pron-result" role="status" aria-live="polite">' +
        '<div class="pron-score ' + cls + '" role="img" aria-label="' + esc(t('pron.score')) + ' ' + score + '%" style="--score:' + score + '">' +
        '  <span><b>' + score + '%</b><small>' + esc(t('pron.score')) + '</small></span>' +
        '</div>' +
        '<div class="pron-result-copy">' +
        '  <p class="pron-feedback">' + esc(feedback) + '</p>' +
        '  <p class="pron-heard">' + esc(t('pron.heard')) + ' <b dir="ltr" lang="nb">' + esc(result.text) + '</b></p>' +
        (result.missing.length ? '<div class="pron-missing"><span>' + esc(t('pron.missing')) + '</span>' +
          result.missing.map(function (w) { return '<b dir="ltr" lang="nb">' + esc(w) + '</b>'; }).join('') + '</div>' : '') +
        (pronUi.rewardedNow ? '<span class="pron-xp">+' + PRON_XP + ' XP</span>' : '') +
        '</div>' +
        '</div>' +
        '<div class="pron-actions">' +
        '<button type="button" class="btn ghost" data-pron-action="again">' + esc(t('pron.again')) + '</button>' +
        '<button type="button" class="btn primary" data-pron-action="next">' + esc(t('pron.next')) + '</button>' +
        '</div>';
    }

    stage.innerHTML =
      '<div class="pron-stage-head">' +
      '  <span class="pron-level">' + esc(phrase.level) + '</span>' +
      '  <span class="pron-topic">' + esc(phrase.topic) + '</span>' +
      '  <span class="pron-counter">' + (index + 1) + ' / ' + list.length + '</span>' +
      '</div>' +
      '<div class="pron-phrase-row">' +
      '  <p class="pron-phrase" lang="nb" dir="ltr">' + esc(phrase.no) + '</p>' +
      say(phrase.no) +
      '</div>' +
      '<p class="pron-es">' + esc(phrase.es) + '</p>' +
      '<div class="pron-meta">' +
      (best ? '<span class="chip">' + esc(t('pron.best', { n: best })) + '</span>' : '') +
      (rewarded ? '<span class="chip done">✓ ' + esc(t('pron.rewarded')) + '</span>' : '') +
      '</div>' +
      mic + resultHTML;
  }

  function pronPaintStats() {
    var practicedEl = document.getElementById('pron-practiced');
    var passedEl = document.getElementById('pron-passed');
    if (!practicedEl && !passedEl) return;
    var all = pronPhrases();
    var practiced = all.filter(function (p) { return (Number(state.pron.best[p.id]) || 0) > 0; }).length;
    var passed = all.filter(function (p) { return !!state.pron.rewarded[p.id]; }).length;
    if (practicedEl) practicedEl.textContent = practiced;
    if (passedEl) passedEl.textContent = passed;
  }

  function pronPaintList() {
    var box = document.getElementById('pron-list');
    if (!box) return;
    var list = pronFiltered();
    var top = box.scrollTop;
    if (!list.length) {
      box.innerHTML = '<p class="pron-empty">' + esc(t('pron.listEmpty')) + '</p>';
      return;
    }
    box.innerHTML = list.map(function (p) {
      var best = Number(state.pron.best[p.id]) || 0;
      var passed = !!state.pron.rewarded[p.id];
      return '<button type="button" class="pron-item' + (pronUi.id === p.id ? ' active' : '') + '" data-pron-id="' + esc(p.id) + '">' +
        '<span class="pron-item-level">' + esc(p.level) + '</span>' +
        '<span class="pron-item-main"><b dir="ltr" lang="nb">' + esc(p.no) + '</b><small>' + esc(p.es) + '</small></span>' +
        '<span class="pron-item-score' + (passed ? ' passed' : '') + '">' + (best ? best + '%' : '—') + '</span>' +
        '</button>';
    }).join('');
    box.scrollTop = top;
  }

  function pronClearResult() {
    if (!pronUi) return;
    pronUi.result = null;
    pronUi.error = '';
    pronUi.listening = false;
    pronUi.rewardedNow = false;
  }

  function pronSelect(id) {
    if (!pronFind(id)) return;
    pronUi.id = id;
    pronClearResult();
    pronPaintStage();
    pronPaintList();
    if (window.matchMedia('(max-width: 780px)').matches) {
      var stage = document.getElementById('pron-stage');
      if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function pronNext() {
    var list = pronFiltered();
    if (!list.length) return;
    var pos = list.findIndex(function (p) { return p.id === pronUi.id; });
    pronSelect(list[(pos + 1) % list.length].id);
  }

  function pronSetLevel(level) {
    pronUi.level = level;
    var list = pronFiltered();
    if (!list.length || !list.some(function (p) { return p.id === pronUi.id; })) {
      if (list.length) pronUi.id = list[0].id;
    }
    pronClearResult();
    pronPaintLevels();
    pronPaintStage();
    pronPaintList();
  }

  function pronError(code) {
    if (!pronUi) return;
    pronRecognition = null;
    pronUi.listening = false;
    pronUi.result = null;
    var keys = {
      'not-allowed': 'pron.errorDenied',
      'service-not-allowed': 'pron.errorDenied',
      'audio-capture': 'pron.errorNoMic',
      'network': 'pron.errorNetwork',
      'language-not-supported': 'pron.errorLang',
      'no-speech': 'pron.errorNoSpeech'
    };
    pronUi.error = t(keys[code] || 'pron.errorGeneric');
    pronPaintStage();
  }

  function pronRecognized(best) {
    if (!pronUi) return;
    pronRecognition = null;
    pronUi.listening = false;
    var phrase = pronFind(pronUi.id);
    if (!phrase || !best || !String(best.text || '').trim()) { pronError('no-speech'); return; }
    pronUi.result = best;
    pronUi.error = '';
    pronUi.rewardedNow = false;
    var id = phrase.id;
    var prev = Number(state.pron.best[id]) || 0;
    if (best.score > prev) state.pron.best[id] = best.score;
    if (best.score >= PRON_PASS && !state.pron.rewarded[id]) {
      state.pron.rewarded[id] = true;
      pronUi.rewardedNow = true;
      addXp(PRON_XP);
    }
    markDay();
    save();
    refreshHud();
    pronPaintStats();
    pronPaintStage();
    pronPaintList();
  }

  function pronListen() {
    if (!pronUi || pronUi.listening) return;
    if (!pronSpeechSupported()) {
      pronUi.error = t('pron.unsupported');
      pronPaintStage();
      return;
    }
    var phrase = pronFind(pronUi.id);
    if (!phrase) return;
    if (window.TTS) window.TTS.stop();
    pronUi.error = '';
    pronUi.result = null;
    pronUi.rewardedNow = false;
    pronUi.listening = true;
    pronPaintStage();

    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var rec = new SR();
    pronRecognition = rec;
    rec.lang = 'nb-NO';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    var settled = false;

    rec.onresult = function (ev) {
      if (settled) return;
      settled = true;
      var alts = ev.results && ev.results[0];
      var best = null;
      if (alts) {
        for (var i = 0; i < alts.length; i++) {
          var text = alts[i].transcript || '';
          var cmp = pronCompare(phrase.no, text);
          cmp.text = text;
          if (!best || cmp.score > best.score) best = cmp;
        }
      }
      pronRecognized(best);
    };
    rec.onerror = function (ev) {
      if (settled) return;
      settled = true;
      if (ev && ev.error === 'aborted') return;
      pronError(ev && ev.error);
    };
    rec.onend = function () {
      if (pronRecognition === rec) pronRecognition = null;
      if (!pronUi || !pronUi.listening) return;
      pronUi.listening = false;
      if (!pronUi.result && !pronUi.error) pronUi.error = t('pron.errorNoSpeech');
      pronPaintStage();
    };
    try {
      rec.start();
    } catch (e) {
      pronRecognition = null;
      pronError('generic');
    }
  }

  function pronStopRecognition() {
    if (pronRecognition) {
      var rec = pronRecognition;
      pronRecognition = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.abort(); } catch (e) { /* ya terminado */ }
    }
    if (pronUi) pronUi.listening = false;
  }

  function bindPronunciation() {
    var stage = document.getElementById('pron-stage');
    if (stage) {
      stage.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pron-action]');
        if (!b) return;
        var action = b.getAttribute('data-pron-action');
        if (action === 'listen') pronListen();
        else if (action === 'again') { pronClearResult(); pronPaintStage(); }
        else if (action === 'next') pronNext();
      });
    }
    var levels = document.getElementById('pron-levels');
    if (levels) {
      levels.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pron-level]');
        if (b) pronSetLevel(b.getAttribute('data-pron-level'));
      });
    }
    var list = document.getElementById('pron-list');
    if (list) {
      list.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pron-id]');
        if (b) pronSelect(b.getAttribute('data-pron-id'));
      });
    }
  }

  function renderPronunciation() {
    ensurePron();
    if (!pronUi) pronUi = { id: '', level: 'all', result: null, error: '', listening: false, rewardedNow: false };
    var levelList = pronLevels();
    var list = pronFiltered();
    var current = pronFind(pronUi.id);
    if (!current || (pronUi.level !== 'all' && current.level !== pronUi.level)) {
      pronUi.id = list.length ? list[0].id : '';
      pronClearResult();
    }
    var levels = levelList.map(function (lv) {
      return '<button type="button" data-pron-level="' + esc(lv) + '" aria-pressed="false">' + esc(lv) + '</button>';
    }).join('');
    var all = pronPhrases();
    var practiced = all.filter(function (p) { return (Number(state.pron.best[p.id]) || 0) > 0; }).length;
    var passed = all.filter(function (p) { return !!state.pron.rewarded[p.id]; }).length;

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('pron.eyebrow')) + '</span></div>' +
      '<section class="colo-intro pron-intro">' +
      '  <span class="eyebrow">' + esc(t('pron.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('pron.title')) + '</h1>' +
      '  <p>' + esc(t('pron.intro')) + '</p>' +
      '  <div class="pron-badges">' +
      '    <span>🎙️ ' + esc(t('pron.badgeMic')) + '</span>' +
      '    <span>🇳🇴 nb-NO</span>' +
      '    <span>+' + PRON_XP + ' XP</span>' +
      '  </div>' +
      '</section>' +
      '<div class="pron-layout">' +
      '  <section class="card pron-stage" id="pron-stage"></section>' +
      '  <aside class="pron-side">' +
      '    <section class="card pron-stats">' +
      '      <h3>' + esc(t('pron.statsTitle')) + '</h3>' +
      '      <div class="pron-stats-grid">' +
      '        <div class="pron-stat"><b id="pron-practiced">' + practiced + '</b><small>' + esc(t('pron.statsPracticed')) + '</small></div>' +
      '        <div class="pron-stat"><b id="pron-passed">' + passed + '</b><small>' + esc(t('pron.statsPassed')) + '</small></div>' +
      '      </div>' +
      '    </section>' +
      '    <section class="card pron-tips">' +
      '      <h3>' + esc(t('pron.tipsTitle')) + '</h3>' +
      '      <ul>' +
      '        <li>' + esc(t('pron.tip1')) + '</li>' +
      '        <li>' + esc(t('pron.tip2')) + '</li>' +
      '        <li>' + esc(t('pron.tip3')) + '</li>' +
      '      </ul>' +
      '    </section>' +
      '  </aside>' +
      '</div>' +
      '<section class="card pron-browser">' +
      '  <div class="pron-browser-head">' +
      '    <div><h2>' + esc(t('pron.listTitle')) + '</h2><p>' + esc(t('pron.listIntro')) + '</p></div>' +
      '    <div class="pron-levels" id="pron-levels">' +
      '      <button type="button" data-pron-level="all" aria-pressed="false">' + esc(t('pron.levelAll')) + '</button>' + levels +
      '    </div>' +
      '  </div>' +
      '  <div class="pron-list" id="pron-list"></div>' +
      '</section>';

    bindPronunciation();
    pronPaintLevels();
    pronPaintStage();
    pronPaintList();
  }

  function practiceCard(href, icon, title, sub) {
    return '<a class="practice-chip" href="' + href + '">' +
      '<span class="practice-icon" aria-hidden="true">' + icon + '</span>' +
      '<span class="practice-copy"><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span>' +
      '<span class="practice-arrow" aria-hidden="true">→</span></a>';
  }

  function frasesHomeBanner() {
    var n = frasePool().length;
    return '<section class="frases-banner">' +
      '<div class="frases-banner-icon" aria-hidden="true">💬</div>' +
      '<div class="frases-banner-copy"><span class="eyebrow">' + esc(t('frases.eyebrow')) + '</span>' +
      '<h2>' + esc(t('frases.bannerTitle')) + '</h2><p>' + esc(t('frases.bannerText')) + '</p></div>' +
      '<div class="frases-banner-side"><span>🗣️ ' + n + '</span>' +
      '<a class="btn primary" href="#/frases">' + esc(t('frases.open')) + '</a>' +
      '<a class="btn ghost" href="#/frases/diario">' + esc(t('daily.open')) + '</a></div></section>';
  }

  /* =======================================================
     Portada guiada (prototipo local)
     ======================================================= */

  var guideUi = { step: 1, goal: '', done: false };

  function orgT(text, vars) {
    var lang = (window.I18N && I18N.lang) || 'es';
    var map = (window.ORG_I18N && window.ORG_I18N[lang]) || null;
    var out = (map && map[text]) || text;
    if (vars) Object.keys(vars).forEach(function (k) { out = String(out).replace('{' + k + '}', vars[k]); });
    return out;
  }

  function localizeOrg(root) {
    var lang = (window.I18N && I18N.lang) || 'es';
    if (lang === 'es' || !root) return;
    var map = window.ORG_I18N && window.ORG_I18N[lang];
    if (!map) return;
    try {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      var n;
      while ((n = walker.nextNode())) nodes.push(n);
      nodes.forEach(function (node) {
        var raw = node.nodeValue || '';
        var key = raw.trim();
        if (!key || !map[key]) return;
        node.nodeValue = raw.replace(key, map[key]);
      });
    } catch (e) { /* navegadores sin TreeWalker */ }
  }

  function guideT(key, vars) {
    var lang = (window.I18N && I18N.lang) || 'es';
    var all = window.GUIDE_I18N || {};
    var dict = all[lang] || all.en || all.es || {};
    var s = dict[key] || (all.es && all.es[key]) || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = String(s).replace('{' + k + '}', vars[k]); });
    return s;
  }

  function guideReset() { guideUi = { step: 1, goal: '', done: false }; }

  function guideDismiss() {
    try { localStorage.setItem('nk-guide-dismissed', '1'); } catch (e) { /* modo privado */ }
  }

  function guideClassic() {
    guideDismiss();
    if (location.hash === '' || location.hash === '#/' || location.hash === '#') renderHome();
    else location.hash = '#/';
  }

  function guideDots(step) {
    return '<div class="guide-dots" aria-hidden="true">' + [1, 2, 3].map(function (n) {
      return '<span class="guide-dot' + (n === step ? ' active' : n < step ? ' done' : '') + '"></span>';
    }).join('') + '</div>';
  }

  function guideGoalCard(id, icon, title, sub) {
    return '<button type="button" class="guide-goal" data-guide-goal="' + id + '">' +
      '<span class="guide-goal-icon" aria-hidden="true">' + icon + '</span>' +
      '<b>' + esc(guideT(title)) + '</b><small>' + esc(guideT(sub)) + '</small>' +
      '<span class="guide-goal-cta">' + esc(guideT('goalCta')) + '</span></button>';
  }

  function guideMissionHTML() {
    var goal = guideUi.goal;
    if (goal === 'some') {
      return '<div class="guide-mission-card"><span class="guide-mission-icon" aria-hidden="true">🧭</span><div>' +
        '<span class="guide-mission-label">' + esc(guideT('unlocked')) + '</span>' +
        '<h2>' + esc(guideT('testTitle')) + '</h2><p>' + esc(guideT('testText')) + '</p>' +
        '<a class="btn primary" data-guide-go href="#/nivel">' + esc(guideT('testCta')) + '</a></div></div>';
    }
    if (goal === 'exam') {
      return '<div class="guide-mission-card"><span class="guide-mission-icon" aria-hidden="true">🎯</span><div>' +
        '<span class="guide-mission-label">' + esc(guideT('unlocked')) + '</span>' +
        '<h2>' + esc(guideT('examTitle')) + '</h2><p>' + esc(guideT('examText')) + '</p>' +
        '<a class="btn primary" data-guide-go href="#/eksamen">' + esc(guideT('examCta')) + '</a></div></div>';
    }
    return '<div class="guide-mission-card"><span class="guide-mission-icon" aria-hidden="true">👋</span><div>' +
      '<span class="guide-mission-label">' + esc(guideT('unlocked')) + '</span>' +
      '<h2>' + esc(guideT('lessonTitle')) + '</h2><p>' + esc(guideT('lessonText')) + '</p>' +
      '<a class="btn primary" data-guide-go href="#/leksjon/hei">' + esc(guideT('lessonCta')) + '</a></div></div>';
  }

  function guideChallenge() {
    return [
      { type: 'mcq', prompt: guideT('qHello'), options: ['Hei', 'Takk', 'Ha det', 'Unnskyld'], answer: 0 },
      { type: 'mcq', prompt: guideT('qThanks'), options: ['Hei', 'Takk', 'Ha det', 'Unnskyld'], answer: 1 },
      { type: 'mcq', prompt: guideT('qBye'), options: ['Hei', 'Takk', 'Ha det', 'Unnskyld'], answer: 2 }
    ];
  }

  function renderGuidedStart() {
    var step = guideUi.step;
    var head = '<div class="guide-top"><span class="guide-brand">Norsk Kjekt · ' + esc(guideT('eyebrow')) + '</span>' +
      '<button type="button" class="guide-skip" data-guide-classic>' + esc(guideT('classic')) + '</button></div>' +
      '<div class="guide-progress"><span class="guide-step">' + esc(guideT('step', { n: step })) + '</span>' + guideDots(step) + '</div>';

    if (step === 1) {
      app.innerHTML =
        '<section class="guide-shell">' + head +
        '<div class="guide-intro-card"><span class="eyebrow">' + esc(guideT('eyebrow')) + '</span>' +
        '<h1>' + esc(guideT('title')) + '</h1><p>' + esc(guideT('intro')) + '</p></div>' +
        '<div class="guide-goals">' +
        guideGoalCard('zero', '🌱', 'goalZero', 'goalZeroSub') +
        guideGoalCard('some', '🧭', 'goalSome', 'goalSomeSub') +
        guideGoalCard('exam', '🎯', 'goalExam', 'goalExamSub') +
        '</div>' +
        '<div class="guide-links"><button type="button" class="guide-skip" data-guide-explore>' + esc(guideT('explore')) + ' →</button></div>' +
        '<div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>' +
        '</section>';
      app.querySelectorAll('[data-guide-goal]').forEach(function (b) {
        b.addEventListener('click', function () {
          guideUi.goal = b.getAttribute('data-guide-goal');
          guideUi.step = 2;
          try { sprintSfx('correct', 2); } catch (e) { /* sin audio */ }
          renderGuidedStart();
        });
      });
      app.querySelectorAll('[data-guide-classic], [data-guide-explore]').forEach(function (b) {
        b.addEventListener('click', guideClassic);
      });
      return;
    }

    if (step === 2) {
      app.innerHTML =
        '<section class="guide-shell">' + head +
        '<div class="guide-intro-card guide-intro-small"><span class="eyebrow">' + esc(guideT('challengeEyebrow')) + '</span>' +
        '<h1>' + esc(guideT('challengeTitle')) + '</h1><p>' + esc(guideT('challengeIntro')) + '</p></div>' +
        '<section class="card guide-panel"><div id="guide-challenge"></div></section>' +
        '<div class="guide-links"><button type="button" class="guide-skip" id="guide-back">← ' + esc(guideT('changeGoal')) + '</button></div>' +
        '<div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>' +
        '</section>';
      app.querySelectorAll('[data-guide-classic]').forEach(function (b) { b.addEventListener('click', guideClassic); });
      var back = document.getElementById('guide-back');
      if (back) back.addEventListener('click', function () { guideUi.step = 1; renderGuidedStart(); });
      var mount = document.getElementById('guide-challenge');
      runExercises(mount, guideChallenge(), {
        label: guideT('challengeLabel'),
        onDone: function () {
          guideUi.done = true;
          try { sprintConfetti(true); sprintSfx('finish'); } catch (e) { /* sin audio */ }
          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<div class="guide-done"><b>' + esc(guideT('challengeDone')) + '</b><p>' + esc(guideT('challengeDoneText')) + '</p>' +
              '<button type="button" class="btn primary" id="guide-next">' + esc(guideT('challengeNext')) + '</button></div>');
            var next = document.getElementById('guide-next');
            if (next) next.addEventListener('click', function () { guideUi.step = 3; renderGuidedStart(); });
          }
        }
      });
      return;
    }

    app.innerHTML =
      '<section class="guide-shell">' + head +
      '<div class="guide-unlocked"><span class="guide-unlocked-icon" aria-hidden="true">🎉</span>' +
      '<div><span class="eyebrow">' + esc(guideT('unlocked')) + '</span><h1>' + esc(guideT('challengeDone')) + '</h1>' +
      '<p>' + esc(guideT('challengeDoneText')) + '</p></div></div>' +
      guideMissionHTML() +
      '<section class="card guide-daily"><h2>' + esc(guideT('dailyTitle')) + '</h2><div class="guide-daily-grid">' +
      '<div class="guide-daily-item"><span>1</span><b>' + esc(guideT('daily1')) + '</b></div>' +
      '<div class="guide-daily-item"><span>2</span><b>' + esc(guideT('daily2')) + '</b></div>' +
      '<div class="guide-daily-item"><span>3</span><b>' + esc(guideT('daily3')) + '</b></div>' +
      '</div><p class="ex-hint">' + esc(guideT('dailyHint')) + '</p></section>' +
      '<div class="guide-explore"><div><b>' + esc(guideT('exploreTitle')) + '</b><p>' + esc(guideT('exploreText')) + '</p></div>' +
      '<button type="button" class="btn ghost" data-guide-classic>' + esc(guideT('exploreCta')) + '</button></div>' +
      '<div class="sprint-confetti" id="sprint-confetti" aria-hidden="true"></div>' +
      '</section>';
    app.querySelectorAll('[data-guide-classic]').forEach(function (b) { b.addEventListener('click', guideClassic); });
    app.querySelectorAll('[data-guide-go]').forEach(function (a) { a.addEventListener('click', guideDismiss); });
  }

  function dashCard(href, icon, title, text) {
    return '<a class="dash-card" href="' + href + '"><span class="dash-card-icon" aria-hidden="true">' + icon + '</span>' +
      '<span><b>' + esc(title) + '</b><small>' + esc(text) + '</small></span><span class="dash-arrow">→</span></a>';
  }

  function renderDashboard() {
    ensureDaily();
    var done = completedCount();
    var total = LESSONS.length;
    var pct = total ? Math.round((done / total) * 100) : 0;
    var nl = nextLesson();
    var levels = [
      { id: 'A0', title: 'Desde cero', sub: 'Alfabeto y primeras frases', href: '#/a0' },
      { id: 'A1', title: 'Base', sub: 'Presentarte y sobrevivir', href: '#/lecciones/A1' },
      { id: 'A2', title: 'Vida diaria', sub: 'Compras, ciudad, salud', href: '#/lecciones/A2' },
      { id: 'B1', title: 'Confianza', sub: 'Trabajo y opiniones', href: '#/lecciones/B1' },
      { id: 'B2', title: 'Opinión', sub: 'Debatir y matizar', href: '#/lecciones/B2' },
      { id: 'C1', title: 'Debate', sub: 'Textos y argumentos', href: '#/lecciones/C1' },
      { id: 'C2', title: 'Matiz', sub: 'Estilo y sutileza', href: '#/lecciones/C2' }
    ];
    app.innerHTML =
      '<div class="dash-shell">' +
      '<section class="dash-hero"><div class="dash-hero-copy">' +
      '<span class="eyebrow">Tu panel</span>' +
      '<h1>' + esc(orgT(done ? 'Sigue donde lo dejaste' : 'Empieza tu ruta')) + '</h1>' +
      '<p>' + esc(done ? orgT('Ya has completado {done} de {total} lecciones. Tu siguiente paso está aquí.', { done: done, total: total }) : orgT('Elige una lección o practica 5 minutos. Nosotros te marcamos el siguiente paso.')) + '</p>' +
      '<div class="dash-actions"><a class="btn primary" href="#/leksjon/' + nl.id + '">' + esc(orgT(done ? 'Continuar' : 'Empezar')) + ' · ' + esc(nl.title) + '</a>' +
      '<a class="btn ghost" href="#/lecciones">Ver lecciones</a></div>' +
      '<div class="dash-progress"><span>' + esc(orgT('{done} / {total} lecciones', { done: done, total: total })) + '</span><span class="meter"><i style="width:' + pct + '%"></i></span></div>' +
      '</div><div class="dash-hero-emoji" aria-hidden="true">🧭</div></section>' +
      dailyPlanHTML() +
      weeklyMissionsHTML() +
      '<section class="dash-section"><div class="dash-head"><h2>Tu ruta</h2><a href="#/curso">Ver curso →</a></div>' +
      '<div class="dash-route">' + levels.map(function (lv) {
        return '<a class="dash-step" href="' + lv.href + '"><span class="dash-level">' + lv.id + '</span><b>' + esc(lv.title) + '</b><small>' + esc(lv.sub) + '</small></a>';
      }).join('') + '</div></section>' +
      '<section class="dash-section"><div class="dash-head"><h2>Practica 5 minutos</h2><a href="#/practicar">Ver todo →</a></div>' +
      '<div class="dash-grid">' +
      dashCard('#/repaso', '🔁', 'Repaso', 'Los errores que has fallado') +
      dashCard('#/frases/diario', '🗣️', '1.000 frases', 'Frases reales con audio') +
      dashCard('#/juegos', '🎮', 'Juegos', 'Norsk Sprint y memoria') +
      dashCard('#/pronunciacion', '🎙️', 'Pronunciación', 'Escucha, repite y compara') +
      '</div></section>' +
      '<section class="dash-section"><div class="dash-head"><h2>Explora</h2><a href="#/inmersion">Ver todo →</a></div>' +
      '<div class="dash-grid">' +
      dashCard('#/historien', '📖', 'Historia', 'Lucía i Oslo') +
      dashCard('#/robinson', '🏝️', 'Robinson', 'La isla y la aventura') +
      dashCard('#/samtaler', '☕', 'Diálogos', 'Noruego cotidiano') +
      dashCard('#/meldinger', '📱', 'Mensajes', 'Chats reales') +
      '</div></section>' +
      '<div class="dash-foot"><button type="button" class="guide-skip" id="dash-classic">Ver portada clásica</button></div>' +
      '</div>';
    bindDailyPlan();
    bindWeeklyMissions();
    refreshInstallUI();
    var btn = document.getElementById('dash-classic');
    if (btn) btn.addEventListener('click', function () { window.location.href = window.location.pathname + '?classic=1#/'; });
  }

  function hubCard(href, icon, title, text, meta) {
    return '<a class="hub-card" href="' + href + '"><span class="hub-icon" aria-hidden="true">' + icon + '</span>' +
      '<span class="hub-copy"><b>' + esc(title) + '</b><small>' + esc(text) + '</small>' +
      (meta ? '<span class="hub-meta">' + esc(meta) + '</span>' : '') + '</span><span class="hub-arrow">→</span></a>';
  }

  var HUBS = {
    curso: {
      icon: '📚', eyebrow: 'Curso', title: 'Aprende noruego paso a paso',
      intro: 'La ruta principal: desde cero hasta B2, con lecciones, gramática y guías.',
      cards: [
        ['#/a0', '🔤', 'A0 · Desde cero', 'Alfabeto, sonidos y primeras frases.', '8 ejercicios'],
        ['#/lecciones', '📚', 'Lecciones', '15 lecciones A1–C2 con texto, audio y ejercicios.', '15 lecciones'],
        ['#/gramatica', '🧩', 'Gramática', '30 temas con reglas, ejemplos y práctica.', '240 ejercicios'],
        ['/guias/', '🧭', 'Guías', 'Consejos para vivir, trabajar y estudiar en Noruega.', 'Guías']
      ]
    },
    practicar: {
      icon: '🏋️', eyebrow: 'Practicar', title: 'Entrena lo que ya sabes',
      intro: 'Ejercicios cortos para hoy: frases, repaso, conversación, juegos y pronunciación.',
      cards: [
        ['#/frases', '💬', 'Frasebank', '1.500 frases del curso y de la vida diaria.', 'Rondas de 10'],
        ['#/frases/diario', '🗣️', '1.000 frases diarias', 'Frases por situaciones, con audio.', '20 categorías'],
        ['#/repaso', '🔁', 'Repaso', 'Los errores que has fallado, para no repetirlos.', 'Tus fallos'],
        ['#/pronunciacion', '🎙️', 'Pronunciación', 'Escucha, repite y compara con el micrófono.', '27 frases'],
        ['#/snakk', '🗨️', 'Snakk', 'Conversaciones guiadas por voz.', '7 escenarios'],
        ['#/juegos', '🎮', 'Juegos', 'Norsk Sprint, memoria y crucigrama.', '3 juegos']
      ]
    },
    vocabulario: {
      icon: '🔑', eyebrow: 'Vocabulario', title: 'Palabras, verbos y expresiones',
      intro: 'Todo el vocabulario del curso, organizado por temas y con audio.',
      cards: [
        ['#/kjerneord', '🔑', 'Kjerneord', '900 palabras clave en 9 paquetes.', '900 palabras'],
        ['#/verbos', '🏃', 'Verbos', '200 verbos esenciales con conjugación.', '200 verbos'],
        ['#/flashcards', '🃏', 'Flashcards', 'Vocabulario con repaso espaciado.', 'Por temas'],
        ['#/kort', '📇', 'Kort', 'Baraja inteligente y tarjetas propias.', 'Swipe'],
        ['#/kroppen', '🧍', 'Cuerpo y salud', 'Partes, síntomas y consulta médica.', '34 partes'],
        ['#/coloquial', '🗯️', 'Coloquial', '30 expresiones con registro y ejemplo.', '30 expresiones']
      ]
    },
    inmersion: {
      icon: '🌍', eyebrow: 'Inmersión', title: 'Lee, escucha y disfruta',
      intro: 'Contenido real para acostumbrar el oído y ver el noruego en contexto.',
      cards: [
        ['#/historien', '📖', 'Historia: Lucía i Oslo', '7 capítulos con audio y ejercicios.', '7 capítulos'],
        ['#/robinson', '🏝️', 'Robinson Crusoe', 'La adaptación con escenas 3D.', '5 capítulos'],
        ['#/samtaler', '☕', 'Diálogos', '10 conversaciones cotidianas con audio.', '10 diálogos'],
        ['#/meldinger', '📱', 'Mensajes', 'Chats de WhatsApp con abreviaturas.', '4 grupos'],
        ['#/tull', '😂', 'Humor', 'Ejercicios absurdos para no dormirte.', '6 packs'],
        ['#/coloquial', '🗯️', 'Coloquial', 'Expresiones que no salen en los libros.', '30 expresiones']
      ]
    },
    examen: {
      icon: '🎯', eyebrow: 'Examen', title: 'Mide tu nivel y prepárate',
      intro: 'Primero descubre dónde estás; después entrena con simulacros como el Norskprøve.',
      cards: [
        ['#/nivel', '🧭', 'Test de nivel', '18 preguntas para saber por dónde empezar.', '18 preguntas'],
        ['#/eksamen', '📝', 'Simulacros Norskprøve', 'A1, A2, B1 y B2 con lectura, listening, writing y speaking.', '4 niveles'],
        ['#/progreso', '📊', 'Mi progreso', 'Racha, XP, logros y estadísticas.', 'Tu avance']
      ]
    }
  };

  function renderHub(id) {
    var hub = HUBS[id];
    if (!hub) { renderHome(); return; }
    var active = id;
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(hub.eyebrow) + '</span></div>' +
      '<section class="hub-hero"><div><span class="eyebrow">' + esc(hub.eyebrow) + '</span>' +
      '<h1>' + esc(hub.title) + '</h1><p>' + esc(hub.intro) + '</p></div>' +
      '<div class="hub-hero-icon" aria-hidden="true">' + hub.icon + '</div></section>' +
      '<div class="hub-grid">' + hub.cards.map(function (c) {
        return hubCard(c[0], c[1], c[2], c[3], c[4]);
      }).join('') + '</div>';
  }

  function renderHome() {
    var classic = /[?&]classic=1/.test(window.location.search || '');
    var panel = /[?&]home=panel/.test(window.location.search || '');
    var guidedDismissed = false;
    try { guidedDismissed = localStorage.getItem('nk-guide-dismissed') === '1'; } catch (e) { /* modo privado */ }
    if (classic) { renderClassicHome(); return; }
    if (panel) { renderDashboard(); return; }
    if (!guidedDismissed && completedCount() === 0) { renderGuidedStart(); return; }
    renderDashboard();
  }

  function renderClassicHome() {
    var done = completedCount();
    var total = LESSONS.length;
    var pct = Math.round((done / total) * 100);
    var nl = nextLesson();
    var w = wordOfDay();
    var coreTotal = CORE.packs.reduce(function (n, p) { return n + (p.words ? p.words.length : 0); }, 0);

    app.innerHTML =
      '<section class="hero hero-v2">' +
      '  <div class="hero-text">' +
      '    <span class="eyebrow">' + esc(t('home.eyebrow')) + '</span>' +
      '    <h1>' + t('home.title') + '</h1>' +
      '    <p>' + esc(t('home.intro', {
        lessons: LESSONS.length,
        exercises: totalExerciseCount(),
        core: coreTotal,
        verbs: VERBOS.items.length
      })) + '</p>' +
      '    <div class="hero-actions">' +
      '      <a class="btn primary" href="#/leksjon/' + nl.id + '">' + esc(done ? t('home.continue') : t('home.start')) + ' · ' + esc(nl.title) + '</a>' +
      '      <a class="btn ghost" href="#/samtaler">' + esc(t('nav.dialogues')) + '</a>' +
      '      <a class="btn ghost" href="#/app">' + esc(t('home.appButton')) + '</a>' +
      '    </div>' +
      '    <div class="hero-chips">' +
      '      <a href="#/lecciones">' + esc(t('nav.lessons')) + '</a>' +
      '      <a href="#/kjerneord">' + esc(t('nav.core')) + '</a>' +
      '      <a href="#/historien">' + esc(t('nav.story')) + '</a>' +
      '      <a href="#/verbos">' + esc(t('nav.verbos')) + '</a>' +
      '      <a href="#/flashcards">' + esc(t('nav.flashcards')) + '</a>' +
      '      <a href="#/snakk">' + esc(t('nav.snakk')) + '</a>' +
      '    </div>' +
      '    <p class="hero-trust">✓ ' + esc(t('home.heroTrust')) + '</p>' +
      '  </div>' +
      '  <aside class="hero-card">' +
      '    <div><h3>' + esc(t('home.streak')) + '</h3><div class="big-num">' + currentStreak() + ' <small>' + esc(tp('home.days', currentStreak())) + '</small></div></div>' +
      '    <div><h3>' + esc(t('home.lessons')) + '</h3><div class="big-num">' + done + ' <small>' + esc(t('home.of', { n: total })) + '</small></div>' +
      '      <div class="meter" style="margin-top:.5rem"><i style="width:' + pct + '%"></i></div></div>' +
      '    <div><h3>' + esc(t('home.coreStat')) + '</h3><div class="big-num">' + coreTotal + ' <small>' + esc(t('home.coreStatSub')) + '</small></div></div>' +
      '    <div class="wotd">' +
      '      <div class="w-label">' + esc(t('home.wordOfDay')) + '</div>' +
      '      <div class="w-no">' + esc(w.no) + ' ' + say(w.no) + '</div>' +
      '      <div class="w-es">' + esc(w.es) + '</div>' +
      '    </div>' +
      '    <a class="hero-card-link" href="#/flashcards">' + esc(t('flash.studyPack')) + ' →</a>' +
      '  </aside>' +
      '</section>' +
      dailyPlanHTML() +
      weeklyMissionsHTML() +
      sprintHomeBanner() +
      frasesHomeBanner() +

      '<h2 class="section-title">' + esc(t('home.exploreTitle')) + ' <span>' + esc(t('home.exploreSub')) + '</span></h2>' +
      '<div class="practice-strip">' +
      practiceCard('#/nivel', '🎯', t('home.testChip'), t('home.testChipSub')) +
      practiceCard('#/trener', '🏋️', t('home.trainerChip'), t('home.trainerChipSub')) +
      practiceCard('#/progreso', '📊', t('home.progressChip'), t('home.progressChipSub')) +
      practiceCard('#/kroppen', '🧍', t('home.bodyChip'), t('home.bodyChipSub')) +
      practiceCard('#/pronunciacion', '🎙️', t('home.pronChip'), t('home.pronChipSub')) +
      practiceCard('#/kjerneord', '📚', t('home.coreChip'), t('home.coreChipSub')) +
      practiceCard('#/historien', '📖', t('home.storyChip'), t('home.storyChipSub')) +
      practiceCard('#/juegos', '🎮', t('home.gamesChip'), t('home.gamesChipSub')) +
      '</div>' +

      '<section class="a0-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.a0Eyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.a0Title')) + '</h2>' +
      '    <p>' + esc(t('home.a0Text')) + '</p>' +
      '  </div>' +
      '  <a class="btn primary" href="#/a0">' + esc(t('home.a0Enter')) + '</a>' +
      '</section>' +

      '<div class="lessons-home-head"><h2 class="section-title">' + esc(t('lessons.homeTitle')) + ' <span>' + esc(tp('lessons.count', LESSONS.length)) + '</span></h2>' +
      '<a class="btn ghost small" href="#/lecciones">' + esc(t('lessons.open')) + '</a></div>' +

      levelSection(t('home.basicTitle'), t('home.basicSub'), ['A1', 'A2']) +
      levelSection(t('home.b1Title'), t('home.b1Sub'), ['B1']) +
      levelSection(t('home.b2Title'), t('home.b2Sub'), ['B2']) +
      levelSection(t('home.c1Title'), t('home.c1Sub'), ['C1']) +
      levelSection(t('home.c2Title'), t('home.c2Sub'), ['C2']) +

      '<section class="dialogue-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.dialogueEyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.dialogueTitle')) + '</h2>' +
      '    <p>' + esc(t('home.dialogueText', { n: DIALOGUES.length })) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <a class="btn primary" href="#/samtaler">' + esc(t('home.dialogueEnter')) + '</a>' +
      '  </div>' +
      '</section>' +
      '<div class="grid" style="margin-top:1rem">' + DIALOGUES.slice(0, 3).map(dialogueCard).join('') + '</div>' +
      '<div class="actions" style="margin-top:1rem"><a class="btn ghost" href="#/samtaler">' +
      esc(tp('home.seeDialogues', DIALOGUES.length)) + '</a></div>' +

      '<section class="story-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.storyEyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.storyTitle')) + '</h2>' +
      '    <p>' + esc(t('home.storyText', { n: storyLive().length, total: STORIES.totalTarget })) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <a class="btn primary" href="#/historien">' + esc(t('home.storyEnter')) + '</a>' +
      '  </div>' +
      '</section>' +

      '<section class="chat-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.chatEyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.chatTitle')) + '</h2>' +
      '    <p>' + esc(t('home.chatText', { n: CHATS.length })) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <a class="btn primary" href="#/meldinger">' + esc(t('home.chatEnter')) + '</a>' +
      '  </div>' +
      '</section>' +

      '<section class="app-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.appEyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.appTitle')) + '</h2>' +
      '    <p>' + esc(t('home.appText')) + '</p>' +
      '    <p class="install-hint" data-install-hint>' + esc(t('home.appManual')) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <button class="btn primary" data-install hidden>' + esc(t('home.appInstall')) + '</button>' +
      '    <a class="btn ghost" href="#/app">' + esc(t('home.appHow')) + '</a>' +
      '  </div>' +
      '</section>' +

      '<section class="exam-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('exam.eyebrow')) + '</span>' +
      '    <h2>' + esc(t('exam.title')) + '</h2>' +
      '    <p>' + esc(t('exam.homeText')) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <a class="btn primary" href="#/eksamen">' + esc(t('exam.start')) + '</a>' +
      '  </div>' +
      '</section>' +

      '<section class="fun-banner">' +
      '  <div>' +
      '    <span class="eyebrow">' + esc(t('home.funEyebrow')) + '</span>' +
      '    <h2>' + esc(t('home.funTitle')) + '</h2>' +
      '    <p>' + esc(t('home.funText', { n: funExerciseCount() })) + '</p>' +
      '  </div>' +
      '  <div class="fun-banner-actions">' +
      '    <a class="btn primary" href="#/tull">' + esc(t('home.funEnter')) + '</a>' +
      '    <a class="btn ghost" href="#/tull/mix">' + esc(t('home.mix')) + '</a>' +
      '  </div>' +
      '</section>' +

      '<h2 class="section-title">' + esc(t('home.streetTitle')) + ' <span>' + esc(t('home.streetSub')) + '</span></h2>' +
      '<div class="colo-grid">' + COURSE.colloquial.slice(0, 3).map(function (c) {
        return '<div class="colo-card">' +
          '<div class="head"><span class="term">' + esc(c.term) + '</span>' + say(c.term) +
          '<span class="reg ' + regBucket(c.register) + '">' + esc(I18N.regLabel(c.register)) + '</span></div>' +
          '<p class="meaning">' + esc(c.meaning) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="actions" style="margin-top:1rem"><a class="btn ghost" href="#/coloquial">' +
      esc(tp('home.seeExpressions', COURSE.colloquial.length)) + '</a></div>';

    bindDailyPlan();
    bindWeeklyMissions();
    refreshInstallUI();
  }

  /* ---------------- App Android ---------------- */

  function renderApp() {
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('app.crumb')) + '</span></div>' +

      '<section class="colo-intro app-intro">' +
      '  <span class="eyebrow">' + esc(t('app.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('app.title')) + '</h1>' +
      '  <p>' + esc(t('app.intro')) + '</p>' +
      '</section>' +

      '<div class="app-options">' +
      '  <section class="card app-option">' +
      '    <div class="app-ico" aria-hidden="true">📲</div>' +
      '    <h2>' + esc(t('app.pwaTitle')) + '</h2>' +
      '    <p>' + esc(t('app.pwaText')) + '</p>' +
      '    <div class="app-actions">' +
      '      <button class="btn primary" data-install hidden>' + esc(t('home.appInstall')) + '</button>' +
      '      <a class="btn ghost" href="#/">' + esc(t('app.pwaOpen')) + '</a>' +
      '    </div>' +
      '    <p class="install-hint" data-install-hint>' + esc(t('home.appManual')) + '</p>' +
      '    <ol class="app-steps">' +
      '      <li>' + esc(t('app.pwaStep1')) + '</li>' +
      '      <li>' + esc(t('app.pwaStep2')) + '</li>' +
      '      <li>' + esc(t('app.pwaStep3')) + '</li>' +
      '    </ol>' +
      '  </section>' +
      '</div>';

    refreshInstallUI();
  }

  /* ---------------- Kroppen ---------------- */

  var lessonsLevel = 'all';
  var lessonsQuery = '';
  var bodyZone = 'hode';
  var bodyPartId = 'hode';

  function bodyPart(id) {
    return BODY.parts.find(function (p) { return p.id === id; }) || BODY.parts[0];
  }

  function bodyZoneParts(zone) {
    return BODY.parts.filter(function (p) { return p.zone === zone; });
  }

  function bodySentence() {
    var part = bodyPart(bodyPartId);
    var sel = {
      sensation: BODY.sensations.find(function (s) { return s.id === document.getElementById('b-sensation').value; }) || BODY.sensations[0],
      intensity: BODY.intensities.find(function (s) { return s.id === document.getElementById('b-intensity').value; }) || BODY.intensities[1],
      duration: BODY.durations.find(function (s) { return s.id === document.getElementById('b-duration').value; }) || BODY.durations[1]
    };
    var past = sel.duration.id !== 'i dag';
    var base = 'Jeg har ' + (past ? 'hatt ' : '') + 'vondt i ' + part.def + ' ' + sel.duration.no + '.';
    var combo = sel.intensity.phrase + ' ' + sel.sensation.phrase;
    return {
      no: base + ' ' + combo,
      base: base,
      combo: combo,
      gloss: t('body.translation', {
        part: part.es,
        duration: sel.duration.es,
        intensity: sel.intensity.es,
        sensation: sel.sensation.es
      })
    };
  }

  function bodyMapHTML() {
    function zoneAttr(z) {
      return ' data-zone="' + z + '" tabindex="0" role="button" class="bz' + (bodyZone === z ? ' active' : '') + '"';
    }
    return '<svg class="bodymap" viewBox="0 0 560 620" aria-label="' + esc(t('body.mapTitle')) + '">' +
      '<g' + zoneAttr('hode') + '><title>' + esc(t('body.zone.hode')) + '</title>' +
      '<circle class="bshape" cx="150" cy="82" r="40" fill="#f2c9a8"/>' +
      '<rect class="bshape" x="138" y="118" width="24" height="24" rx="8" fill="#f2c9a8"/></g>' +
      '<g' + zoneAttr('overkropp') + '><title>' + esc(t('body.zone.overkropp')) + '</title>' +
      '<rect class="bshape" x="94" y="140" width="112" height="200" rx="32" fill="#c8102e"/></g>' +
      '<g' + zoneAttr('arm') + '><title>' + esc(t('body.zone.arm')) + '</title>' +
      '<rect class="bshape" x="66" y="158" width="24" height="158" rx="12" fill="#c8102e"/>' +
      '<rect class="bshape" x="210" y="158" width="24" height="158" rx="12" fill="#c8102e"/></g>' +
      '<g' + zoneAttr('hånd') + '><title>' + esc(t('body.zone.hånd')) + '</title>' +
      '<circle class="bshape" cx="60" cy="330" r="17" fill="#f2c9a8"/>' +
      '<circle class="bshape" cx="240" cy="330" r="17" fill="#f2c9a8"/></g>' +
      '<g' + zoneAttr('bein') + '><title>' + esc(t('body.zone.bein')) + '</title>' +
      '<rect class="bshape" x="108" y="340" width="30" height="182" rx="13" fill="#0e2a47"/>' +
      '<rect class="bshape" x="162" y="340" width="30" height="182" rx="13" fill="#0e2a47"/></g>' +
      '<g' + zoneAttr('fot') + '><title>' + esc(t('body.zone.fot')) + '</title>' +
      '<ellipse class="bshape" cx="123" cy="534" rx="24" ry="12" fill="#0e2a47"/>' +
      '<ellipse class="bshape" cx="177" cy="534" rx="24" ry="12" fill="#0e2a47"/></g>' +
      '<rect x="350" y="158" width="22" height="150" rx="11" fill="#1f4e79" opacity=".55"/>' +
      '<rect x="484" y="158" width="22" height="150" rx="11" fill="#1f4e79" opacity=".55"/>' +
      '<circle cx="361" cy="320" r="15" fill="#f2c9a8" opacity=".75"/>' +
      '<circle cx="495" cy="320" r="15" fill="#f2c9a8" opacity=".75"/>' +
      '<rect x="392" y="340" width="28" height="182" rx="13" fill="#0e2a47" opacity=".55"/>' +
      '<rect x="440" y="340" width="28" height="182" rx="13" fill="#0e2a47" opacity=".55"/>' +
      '<ellipse cx="406" cy="534" rx="22" ry="11" fill="#0e2a47" opacity=".55"/>' +
      '<ellipse cx="454" cy="534" rx="22" ry="11" fill="#0e2a47" opacity=".55"/>' +
      '<circle cx="428" cy="82" r="34" fill="#f2c9a8"/>' +
      '<path d="M394 82 a34 34 0 0 1 68 0 q-8 -22 -34 -22 q-26 0 -34 22" fill="#2b211c"/>' +
      '<rect x="416" y="114" width="24" height="28" rx="8" fill="#f2c9a8"/>' +
      '<g' + zoneAttr('rygg') + '><title>' + esc(t('body.zone.rygg')) + '</title>' +
      '<rect class="bshape" x="372" y="140" width="112" height="200" rx="32" fill="#1f4e79"/>' +
      '<path d="M428 150 v180" stroke="#ffffff" stroke-opacity=".25" stroke-width="4" stroke-dasharray="7 8"/></g>' +
      '<text x="150" y="590" text-anchor="middle" class="bmap-label">' + esc(t('body.front')) + '</text>' +
      '<text x="428" y="590" text-anchor="middle" class="bmap-label">' + esc(t('body.back')) + '</text>' +
      '</svg>';
  }

  function handSVG() {
    return '<svg class="digitmap" viewBox="0 0 230 210" aria-hidden="true">' +
      '<rect x="72" y="88" width="92" height="92" rx="20" fill="#f2c9a8"/>' +
      '<g data-part="tommel" tabindex="0" role="button" class="bz"><rect x="42" y="104" width="30" height="58" rx="15" fill="#f2c9a8" transform="rotate(28 57 133)"/></g>' +
      '<g data-part="pekefinger" tabindex="0" role="button" class="bz"><rect x="70" y="32" width="22" height="66" rx="11" fill="#f2c9a8"/></g>' +
      '<g data-part="langfinger" tabindex="0" role="button" class="bz"><rect x="94" y="20" width="22" height="78" rx="11" fill="#f2c9a8"/></g>' +
      '<g data-part="ringfinger" tabindex="0" role="button" class="bz"><rect x="118" y="30" width="22" height="68" rx="11" fill="#f2c9a8"/></g>' +
      '<g data-part="lillefinger" tabindex="0" role="button" class="bz"><rect x="142" y="48" width="20" height="52" rx="10" fill="#f2c9a8"/></g>' +
      '</svg>';
  }

  function footSVG() {
    return '<svg class="digitmap" viewBox="0 0 230 210" aria-hidden="true">' +
      '<path d="M92 70 q34 -14 58 8 q20 22 10 56 q-8 30 -30 44 q-30 18 -52 -8 q-14 -18 -12 -42 q2 -34 26 -58z" fill="#f2c9a8"/>' +
      '<g data-part="storta" tabindex="0" role="button" class="bz"><circle cx="76" cy="55" r="17" fill="#f2c9a8"/></g>' +
      '<g data-part="andreta" tabindex="0" role="button" class="bz"><circle cx="108" cy="42" r="12" fill="#f2c9a8"/></g>' +
      '<g data-part="tredjeta" tabindex="0" role="button" class="bz"><circle cx="130" cy="42" r="10" fill="#f2c9a8"/></g>' +
      '<g data-part="fjerdeta" tabindex="0" role="button" class="bz"><circle cx="150" cy="50" r="9" fill="#f2c9a8"/></g>' +
      '<g data-part="lilleta" tabindex="0" role="button" class="bz"><circle cx="166" cy="63" r="8" fill="#f2c9a8"/></g>' +
      '</svg>';
  }

  function renderBodyZone(zone) {
    bodyZone = zone;
    var parts = bodyZoneParts(zone);
    var panel = document.getElementById('zone-parts');
    if (!panel) return;
    var digits = zone === 'hånd' ? handSVG() : zone === 'fot' ? footSVG() : '';
    panel.innerHTML =
      '<div class="zone-parts-head"><h3>' + esc(t('body.partsTitle')) + '</h3>' +
      '<span class="chip plain">' + esc(t('body.zone.' + zone)) + '</span></div>' +
      (digits ? '<div class="digit-wrap">' + digits + '<p class="ex-hint">' + esc(t('body.touchDetail')) + '</p></div>' : '') +
      '<div class="part-grid">' + parts.map(function (p) {
        return '<button type="button" class="part-chip' + (p.id === bodyPartId ? ' active' : '') + '" data-part="' + p.id + '">' +
          '<b>' + esc(p.no) + '</b><span>' + esc(p.es) + '</span></button>';
      }).join('') + '</div>';
    document.querySelectorAll('#body-map .bz').forEach(function (g) {
      g.classList.toggle('active', g.getAttribute('data-zone') === zone);
    });
    document.querySelectorAll('[data-zone-tab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-zone-tab') === zone);
    });
  }

  function renderBodyPart(id) {
    bodyPartId = id;
    var p = bodyPart(id);
    var box = document.getElementById('body-detail');
    if (!box) return;
    box.innerHTML =
      '<div class="part-detail-inner">' +
      '<div class="part-title"><h3>' + esc(p.no) + '</h3>' + say(p.no) + '</div>' +
      '<p class="part-def">' + esc(t('body.definite')) + ': <b>' + esc(p.def) + '</b></p>' +
      '<p class="part-es">' + esc(p.es) + '</p>' +
      '<div class="part-example">' + say('Jeg har vondt i ' + p.def + '.') +
      '<span>Jeg har vondt i ' + esc(p.def) + '.</span></div>' +
      '<button type="button" class="btn ghost small" id="use-builder">' + esc(t('body.useBuilder')) + '</button>' +
      '</div>';
    document.querySelectorAll('.part-chip').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-part') === id);
    });
    document.querySelectorAll('#body-map [data-part]').forEach(function (g) {
      g.classList.toggle('active', g.getAttribute('data-part') === id);
    });
    var partSelect = document.getElementById('b-part');
    if (partSelect) partSelect.value = id;
    var use = document.getElementById('use-builder');
    if (use) {
      use.addEventListener('click', function () {
        var card = document.querySelector('.body-builder');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  function syncBodyPart(id) {
    var p = bodyPart(id);
    bodyPartId = id;
    if (bodyZone !== p.zone) renderBodyZone(p.zone);
    renderBodyPart(id);
    updateBodyBuilder();
  }

  function updateBodyBuilder() {
    var out = bodySentence();
    var s = document.getElementById('b-sentence');
    var g = document.getElementById('b-gloss');
    var sp = document.getElementById('b-say');
    if (s) s.textContent = out.no;
    if (g) g.textContent = out.gloss;
    if (sp) sp.innerHTML = saySeq(out.base, out.combo);
  }

  function renderBody() {
    var best = state.body && state.body.best ? state.body.best + '/' + state.body.total : '';
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('body.crumb')) + '</span></div>' +

      '<section class="colo-intro body-intro">' +
      '  <span class="eyebrow">' + esc(t('body.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('body.title')) + '</h1>' +
      '  <p>' + esc(t('body.intro')) + '</p>' +
      '  <p class="body-disclaimer">' + esc(t('body.disclaimer')) + '</p>' +
      '</section>' +

      '<section class="card"><h2>' + esc(t('body.mapTitle')) + '</h2>' +
      '<div class="zone-tabs">' + BODY.zones.map(function (z) {
        return '<button type="button" class="zone-tab' + (z === bodyZone ? ' active' : '') + '" data-zone-tab="' + z + '">' +
          esc(t('body.zone.' + z)) + '</button>';
      }).join('') + '</div>' +
      '<div class="body-layout">' +
      '  <div class="bodymap-wrap" id="body-map">' + bodyMapHTML() + '</div>' +
      '  <div class="body-panel"><div id="zone-parts" class="zone-parts"></div><div id="body-detail" class="part-detail"></div></div>' +
      '</div></section>' +

      '<section class="card body-builder"><h2>' + esc(t('body.builderTitle')) + '</h2>' +
      '<p class="muted">' + esc(t('body.builderText')) + '</p>' +
      '<div class="builder-grid">' +
      '  <label>' + esc(t('body.part')) + '<select id="b-part">' + BODY.zones.map(function (z) {
        return '<optgroup label="' + esc(t('body.zone.' + z)) + '">' + bodyZoneParts(z).map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === bodyPartId ? ' selected' : '') + '>' + esc(p.no) + ' — ' + esc(p.es) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select></label>' +
      '  <label>' + esc(t('body.sensation')) + '<select id="b-sensation">' + BODY.sensations.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === 'verkende' ? ' selected' : '') + '>' + esc(s.no) + '</option>';
      }).join('') + '</select></label>' +
      '  <label>' + esc(t('body.intensity')) + '<select id="b-intensity">' + BODY.intensities.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === 'ganske' ? ' selected' : '') + '>' + esc(s.no) + '</option>';
      }).join('') + '</select></label>' +
      '  <label>' + esc(t('body.duration')) + '<select id="b-duration">' + BODY.durations.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === 'i to dager' ? ' selected' : '') + '>' + esc(s.no) + '</option>';
      }).join('') + '</select></label>' +
      '</div>' +
      '<div class="builder-out"><span id="b-say"></span><p id="b-sentence" class="b-sentence"></p>' +
      '<p class="b-gloss-label">' + esc(t('body.translationLabel')) + '</p>' +
      '<p id="b-gloss" class="b-gloss"></p>' +
      '<div class="prog-links"><button type="button" class="btn ghost small" id="copy-body">' + esc(t('body.copy')) + '</button>' +
      '<button type="button" class="btn ghost small" id="share-body">' + esc(t('body.share')) + '</button></div>' +
      '<p id="copy-status" class="ex-hint" hidden></p></div></section>' +

      '<section class="card"><h2>' + esc(t('body.phrasesTitle')) + '</h2><div class="phrases body-phrases">' +
      BODY.phrases.map(function (p) {
        return '<div class="phrase">' + say(p.no) + '<span class="txt"><span class="no">' + esc(p.no) + '</span>' +
          '<span class="es">' + esc(p.es) + '</span></span></div>';
      }).join('') + '</div></section>' +

      '<section class="card"><h2>' + esc(t('body.scenariosTitle')) + '</h2>' +
      BODY.scenarios.map(function (sc) {
        return '<details class="scenario"><summary>' + esc(sc.title) + '<span>' + esc(sc.intro) + '</span></summary>' +
          sc.lines.map(function (l) {
            return '<div class="sline"><span class="swho">' + esc(l.who) + '</span>' + say(l.no) +
              '<span class="sno">' + esc(l.no) + '</span><span class="ses">' + esc(l.es) + '</span></div>';
          }).join('') + '</details>';
      }).join('') + '</section>' +

      '<section class="card redflags"><h2>' + esc(t('body.redTitle')) + '</h2>' +
      '<ul><li>' + esc(t('body.red1')) + '</li><li>' + esc(t('body.red2')) + '</li></ul></section>' +

      '<section class="card" id="body-practice"><h2>' + esc(t('body.practice')) + '</h2>' +
      '<div id="body-mount"></div></section>' +

      '<section class="card"><div class="tip">💡 <b>' + esc(t('body.tipTitle')) + ':</b> ' + esc(BODY.tip) + '</div></section>';

    renderBodyZone(bodyZone);
    renderBodyPart(bodyPartId);
    updateBodyBuilder();

    document.getElementById('body-map').addEventListener('click', function (e) {
      var g = e.target.closest('[data-zone]');
      if (!g) return;
      var z = g.getAttribute('data-zone');
      syncBodyPart(bodyZoneParts(z)[0].id);
    });
    document.getElementById('body-map').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var g = e.target.closest('[data-zone]');
      if (!g) return;
      e.preventDefault();
      syncBodyPart(bodyZoneParts(g.getAttribute('data-zone'))[0].id);
    });
    document.querySelectorAll('[data-zone-tab]').forEach(function (b) {
      b.addEventListener('click', function () { syncBodyPart(bodyZoneParts(b.getAttribute('data-zone-tab'))[0].id); });
    });
    document.getElementById('zone-parts').addEventListener('click', function (e) {
      var part = e.target.closest('[data-part]');
      if (!part) return;
      e.preventDefault();
      syncBodyPart(part.getAttribute('data-part'));
    });
    var partSel = document.getElementById('b-part');
    if (partSel) partSel.addEventListener('change', function () { syncBodyPart(partSel.value); });
    ['b-sensation', 'b-intensity', 'b-duration'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', updateBodyBuilder);
    });
    var copy = document.getElementById('copy-body');
    if (copy) {
      copy.addEventListener('click', function () {
        var text = bodySentence().no;
        var status = document.getElementById('copy-status');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            if (status) { status.textContent = t('body.copied'); status.hidden = false; }
          });
        }
      });
    }
    var share = document.getElementById('share-body');
    if (share) {
      share.addEventListener('click', function () {
        var text = bodySentence().no;
        if (navigator.share) navigator.share({ text: text }).catch(function () { /* cancelado */ });
        else if (navigator.clipboard) navigator.clipboard.writeText(text);
      });
    }

    var mount = document.getElementById('body-mount');
    mount.innerHTML = '<div class="actions">' +
      '<button class="btn primary" id="start-body" type="button">' + esc(t('body.start')) + '</button>' +
      (best ? '<span class="ex-hint">' + esc(t('body.best', { best: state.body.best, total: state.body.total })) + '</span>' : '') +
      '</div>';
    document.getElementById('start-body').addEventListener('click', function () {
      document.getElementById('body-practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, BODY.exercises, {
        label: t('body.label'),
        onDone: function (res) {
          var prev = state.body || { best: 0 };
          state.body = {
            best: Math.max(prev.best || 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();
          BODY.exercises.forEach(function (_, i) {
            var sig = 'body#' + i;
            if (res.failed.indexOf(BODY.exercises[i]) > -1) addReview(sig);
            else removeReview(sig);
          });
          save();
          refreshHud();
          var box = mount.querySelector('.result');
          if (box) box.insertAdjacentHTML('beforeend', '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
        }
      });
    });
  }

  /* ---------------- Tema, teclado y progreso ---------------- */


  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'dark' || mode === 'sepia') root.setAttribute('data-theme', mode);
    else root.removeAttribute('data-theme');
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      var icon = mode === 'dark' ? '📜' : mode === 'sepia' ? '☀️' : '🌙';
      var nextKey = mode === 'dark' ? 'theme.toSepia' : mode === 'sepia' ? 'theme.toLight' : 'theme.toDark';
      btn.textContent = icon;
      btn.title = t(nextKey);
      btn.setAttribute('aria-label', btn.title);
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#0e141d' : mode === 'sepia' ? '#efe4cf' : '#ba0c2f');
  }

  function initTheme() {
    var stored = null;
    try { stored = localStorage.getItem('norsk-kjekt-theme'); } catch (e) { /* modo privado */ }
    var mode = (stored === 'dark' || stored === 'sepia' || stored === 'light')
      ? stored
      : 'sepia';
    applyTheme(mode);
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') || 'light';
        var next = current === 'light' ? 'dark' : current === 'dark' ? 'sepia' : 'light';
        try { localStorage.setItem('norsk-kjekt-theme', next); } catch (e) { /* modo privado */ }
        applyTheme(next);
      });
    }
  }

  function initKeyboard() {
    var bar = document.getElementById('kbd');
    if (!bar) return;
    var current = null;
    document.addEventListener('focusin', function (e) {
      var el = e.target;
      if (el && el.matches && el.matches('input[type="text"], input[type="search"], input:not([type]), textarea')) {
        current = el;
        bar.hidden = false;
      }
    });
    document.addEventListener('focusout', function (e) {
      if (e.target !== current) return;
      setTimeout(function () {
        if (document.activeElement !== current) {
          bar.hidden = true;
          current = null;
        }
      }, 150);
    });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kbd]');
      if (!b || !current) return;
      var ch = b.getAttribute('data-kbd');
      var start = current.selectionStart || 0;
      var end = current.selectionEnd || 0;
      current.setRangeText(ch, start, end, 'end');
      current.dispatchEvent(new Event('input', { bubbles: true }));
      current.focus();
    });
  }

  function exercisesDone() {
    var n = 0;
    [state.lessons, state.fun, state.dialogues, state.stories.chapters].forEach(function (group) {
      Object.keys(group).forEach(function (id) { n += Number(group[id].best) || 0; });
    });
    if (state.body && state.body.best) n += Number(state.body.best) || 0;
    if (state.a0 && state.a0.best) n += Number(state.a0.best) || 0;
    Object.keys(state.grammar.topics).forEach(function (id) { n += Number(state.grammar.topics[id].best) || 0; });
    return n;
  }

  function achievements() {
    var done = completedCount();
    var ex = exercisesDone();
    var streak = currentStreak();
    var srsCount = Object.keys(state.srs).length;
    return [
      { icon: '🌱', earned: done >= 1, title: t('badge.first'), desc: t('badge.firstDesc') },
      { icon: '📚', earned: done >= 5, title: t('badge.five'), desc: t('badge.fiveDesc') },
      { icon: '🏆', earned: done >= LESSONS.length, title: t('badge.all'), desc: t('badge.allDesc') },
      { icon: '🔥', earned: streak >= 7, title: t('badge.week'), desc: t('badge.weekDesc') },
      { icon: '🗓️', earned: streak >= 30, title: t('badge.month'), desc: t('badge.monthDesc') },
      { icon: '💯', earned: ex >= 100, title: t('badge.hundred'), desc: t('badge.hundredDesc') },
      { icon: '📝', earned: Object.keys(state.exams).length > 0, title: t('badge.exam'), desc: t('badge.examDesc') },
      { icon: '🔁', earned: srsCount >= 10, title: t('badge.srs'), desc: t('badge.srsDesc') }
    ];
  }

  function heatmapHTML() {
    var days = 84;
    var end = new Date();
    var start = new Date();
    start.setDate(end.getDate() - (days - 1));
    var lead = (start.getDay() + 6) % 7;
    var out = [];
    for (var i = 0; i < lead; i++) out.push('<span class="hm empty"></span>');
    for (var j = 0; j < days; j++) {
      var k = todayKey(start);
      var v = state.days[k] || 0;
      var level = typeof v === 'number' ? Math.min(4, v) : (v ? 1 : 0);
      out.push('<span class="hm l' + level + '" title="' + esc(k) + '"></span>');
      start.setDate(start.getDate() + 1);
    }
    return '<div class="heatmap">' + out.join('') + '</div>' +
      '<div class="hm-legend"><span>' + esc(t('prog.less')) + '</span>' +
      '<i class="hm l0"></i><i class="hm l1"></i><i class="hm l2"></i><i class="hm l3"></i><i class="hm l4"></i>' +
      '<span>' + esc(t('prog.more')) + '</span></div>';
  }

  function nextReviewDate() {
    var dates = Object.keys(state.srs).map(function (sig) { return state.srs[sig].due; }).sort();
    return dates.length ? dates[0] : '';
  }

  function exportProgress() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'norsk-kjekt-progreso.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function importProgress(file, status) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || !data.lessons || typeof data.lessons !== 'object') {
          throw new Error('formato');
        }
        localStorage.setItem(KEY, JSON.stringify(data));
        if (status) {
          status.textContent = t('prog.importOk');
          status.hidden = false;
        }
        setTimeout(function () { location.reload(); }, 700);
      } catch (e) {
        if (status) {
          status.textContent = t('prog.importError');
          status.hidden = false;
        }
      }
    };
    reader.readAsText(file);
  }

  function renderProgress() {
    var due = reviewEntries().length;
    var next = nextReviewDate();
    var done = completedCount();
    var storyDone = storyCompletedCount();
    var ex = exercisesDone();
    var streak = currentStreak();
    var badges = achievements();
    var earned = badges.filter(function (b) { return b.earned; }).length;

    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('prog.crumb')) + '</span></div>' +

      '<section class="colo-intro prog-intro">' +
      '  <span class="eyebrow">' + esc(t('prog.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('prog.title')) + '</h1>' +
      '  <p>' + esc(t('prog.intro')) + '</p>' +
      '</section>' +

      '<div class="prog-stats">' +
      '  <div class="prog-stat"><span>' + esc(t('prog.streak')) + '</span><b>' + streak + '</b><small>' + esc(t('prog.days')) + '</small></div>' +
      '  <div class="prog-stat"><span>' + esc(t('prog.xp')) + '</span><b>' + state.xp + '</b><small>XP</small></div>' +
      '  <div class="prog-stat"><span>' + esc(t('prog.lessons')) + '</span><b>' + done + '/' + LESSONS.length + '</b><small>' + esc(t('prog.completed')) + '</small></div>' +
      '  <div class="prog-stat"><span>' + esc(t('prog.exercises')) + '</span><b>' + ex + '</b><small>' + esc(t('prog.done')) + '</small></div>' +
      '</div>' +

      '<section class="card"><h2>' + esc(t('prog.activity')) + '</h2>' + heatmapHTML() + '</section>' +

      '<section class="card"><div class="prog-card-head"><h2>' + esc(t('prog.badges')) + '</h2>' +
      '<span class="chip plain">' + earned + '/' + badges.length + '</span></div>' +
      '<div class="badges">' + badges.map(function (b) {
        return '<div class="badge' + (b.earned ? ' earned' : '') + '">' +
          '<span class="b-ico">' + b.icon + '</span>' +
          '<b>' + esc(b.title) + '</b><small>' + esc(b.desc) + '</small></div>';
      }).join('') + '</div></section>' +

      '<section class="card"><div class="prog-card-head"><h2>' + esc(t('prog.review')) + '</h2>' +
      '<a class="btn ghost small" href="#/repaso">' + esc(t('review.title')) + '</a></div>' +
      '<p class="prog-review">' + (due ? esc(t('prog.reviewDue', { n: due })) : esc(t('prog.reviewNone'))) + '</p>' +
      (next && !due ? '<p class="muted">' + esc(t('prog.reviewNext', { date: next })) + '</p>' : '') +
      '</section>' +

      '<section class="card"><div class="prog-card-head"><h2>' + esc(t('story.title')) + '</h2>' +
      '<a class="btn ghost small" href="#/historien">' + esc(t('story.open')) + '</a></div>' +
      '<p class="prog-review">' + esc(t('prog.story', { done: storyDone, total: storyLive().length })) + '</p>' +
      '</section>' +

      '<section class="card"><h2>' + esc(t('prog.practice')) + '</h2>' +
      '<div class="prog-links">' +
      '  <a class="btn ghost" href="#/nivel">🎯 ' + esc(t('home.testChip')) + '</a>' +
      '  <a class="btn ghost" href="#/trener">🏋️ ' + esc(t('home.trainerChip')) + '</a>' +
      '  <a class="btn ghost" href="#/samtaler">💬 ' + esc(t('nav.dialogues')) + '</a>' +
      '  <a class="btn ghost" href="#/meldinger">📱 ' + esc(t('nav.chats')) + '</a>' +
      '  <a class="btn ghost" href="#/kjerneord">📚 ' + esc(t('home.coreChip')) + '</a>' +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('prog.data')) + '</h2>' +
      '<p class="muted">' + esc(t('prog.dataText')) + '</p>' +
      '<div class="prog-links">' +
      '  <button class="btn primary" id="export-progress" type="button">' + esc(t('prog.export')) + '</button>' +
      '  <label class="btn ghost file-btn">' + esc(t('prog.import')) +
      '    <input type="file" id="import-progress" accept="application/json,.json" hidden>' +
      '  </label>' +
      '</div>' +
      '<p class="muted" id="import-status" hidden></p>' +
      '</section>';

    var exportBtn = document.getElementById('export-progress');
    if (exportBtn) exportBtn.addEventListener('click', exportProgress);
    var importInput = document.getElementById('import-progress');
    if (importInput) {
      importInput.addEventListener('change', function () {
        if (importInput.files && importInput.files[0]) {
          importProgress(importInput.files[0], document.getElementById('import-status'));
        }
      });
    }
  }

  /* ---------------- Privacidad y cookies ---------------- */

  function renderPrivacy() {
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('privacy.title')) + '</span></div>' +
      '<section class="colo-intro privacy-intro">' +
      '  <span class="eyebrow">' + esc(t('privacy.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('privacy.title')) + '</h1>' +
      '  <p>' + esc(t('privacy.intro')) + '</p>' +
      '</section>' +
      '<section class="card privacy-card">' +
      '  <h2>' + esc(t('privacy.title')) + '</h2>' +
      '  <p>' + esc(t('privacy.cloudflare')) + '</p>' +
      '  <p>' + esc(t('privacy.google')) + '</p>' +
      '  <p>' + esc(t('privacy.local')) + '</p>' +
      '  <p>' + esc(t('privacy.choice')) + '</p>' +
      '  <p>' + esc(t('privacy.contact')) + '</p>' +
      '  <p class="muted">' + esc(t('privacy.updated')) + '</p>' +
      '  <div class="actions">' +
      '    <button class="btn primary" type="button" data-consent-open>' + esc(t('privacy.cookies')) + '</button>' +
      '    <a class="btn ghost" href="https://github.com/amedgit/norsk-kjekt/issues" target="_blank" rel="noopener">' + esc(t('privacy.repo')) + '</a>' +
      '    <a class="btn ghost" href="#/">' + esc(t('privacy.back')) + '</a>' +
      '  </div>' +
      '</section>';
  }

  /* ---------------- Test de nivel ---------------- */

  function placementItems() {
    var out = [];
    ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].forEach(function (level) {
      var pool = [];
      LESSONS.filter(function (l) { return l.level === level; }).forEach(function (l) {
        l.exercises.forEach(function (e) { pool.push(e); });
      });
      var picked = pool.filter(function (e) { return e.type === 'mcq'; }).slice(0, 3);
      if (picked.length < 3) {
        picked = picked.concat(pool.filter(function (e) { return e.type !== 'mcq'; }).slice(0, 3 - picked.length));
      }
      picked.forEach(function (e) {
        out.push(Object.assign({}, e, {
          _level: level,
          options: e.options ? e.options.slice() : e.options
        }));
      });
    });
    balanceAnswerPositions(out);
    return out;
  }

  function renderLevelTest() {
    var items = placementItems();
    app.innerHTML =
      '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('level.crumb')) + '</span></div>' +
      '<section class="colo-intro level-intro">' +
      '  <span class="eyebrow">' + esc(t('level.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('level.title')) + '</h1>' +
      '  <p>' + esc(t('level.intro', { n: items.length })) + '</p>' +
      '  <div class="level-start"><button class="btn primary" id="start-level" type="button">' + esc(t('level.start')) + '</button></div>' +
      '</section>' +
      '<section class="card" id="level-mount" style="display:none"></section>';

    document.getElementById('start-level').addEventListener('click', function () {
      var mount = document.getElementById('level-mount');
      mount.style.display = 'block';
      mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, items, {
        label: t('level.label'),
        exitLabel: t('result.finish'),
        onExit: renderLevelTest,
        onDone: function (res) {
          markDay();
          addXp(res.correct * 5);
          save();
          refreshHud();

          var levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
          var stats = {};
          levels.forEach(function (lv) { stats[lv] = { ok: 0, total: 0 }; });
          items.forEach(function (it) {
            if (!it._level) return;
            stats[it._level].total++;
            if (res.failed.indexOf(it) === -1) stats[it._level].ok++;
          });
          var recommended = 'A1';
          levels.forEach(function (lv) {
            var s = stats[lv];
            if (s.total && s.ok / s.total >= 0.6) recommended = lv;
          });

          var first = LESSONS.find(function (l) { return l.level === recommended; }) || LESSONS[0];
          mount.innerHTML =
            '<h2>' + esc(t('level.resultTitle')) + '</h2>' +
            '<p class="level-verdict">' + esc(t('level.recommended')) + ' <b>' + recommended + '</b></p>' +
            '<div class="level-bars">' + levels.map(function (lv) {
              var s = stats[lv];
              var pct = s.total ? Math.round((s.ok / s.total) * 100) : 0;
              return '<div class="level-row"><span>' + lv + '</span>' +
                '<span class="meter"><i style="width:' + pct + '%"></i></span>' +
                '<small>' + s.ok + '/' + s.total + '</small></div>';
            }).join('') + '</div>' +
            '<div class="prog-links"><a class="btn primary" href="#/leksjon/' + first.id + '">' +
            esc(t('level.go', { n: first.num, title: first.title })) + '</a>' +
            '<button class="btn ghost" id="retry-level" type="button">' + esc(t('level.retry')) + '</button></div>';

          var retry = document.getElementById('retry-level');
          if (retry) retry.addEventListener('click', renderLevelTest);
        }
      });
    });
  }

  /* ---------------- Entrenador ---------------- */

  var PREPS = [
    { s: 'Jeg bor ___ Oslo.', a: 'i' },
    { s: 'Vi reiser ___ Norge i morgen.', a: 'til' },
    { s: 'Boka ligger ___ bordet.', a: 'på' },
    { s: 'Jeg kommer ___ Spania.', a: 'fra' },
    { s: 'Han snakker ___ sjefen.', a: 'med' },
    { s: 'Vi venter ___ bussen.', a: 'på' },
    { s: 'Hun er redd ___ hunder.', a: 'for' },
    { s: 'Vi møtes ___ mandag.', a: 'på' },
    { s: 'Jeg er hjemme ___ kvelden.', a: 'om' },
    { s: 'Gi boka ___ meg.', a: 'til' },
    { s: 'Vi snakker ___ været.', a: 'om' },
    { s: 'Jeg drar ___ jobb klokka åtte.', a: 'til' }
  ];

  function numberWord(n) {
    var ones = ['null', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni'];
    var teens = ['ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten'];
    var tens = ['', '', 'tjue', 'tretti', 'førti', 'femti', 'seksti', 'sytti', 'åtti', 'nitti'];
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ones[n % 10] : '');
    if (n < 1000) {
      var h = Math.floor(n / 100);
      return (h === 1 ? 'hundre' : ones[h] + ' hundre') + (n % 100 ? ' og ' + numberWord(n % 100) : '');
    }
    return 'tusen';
  }

  function hourWord(n) {
    return n === 1 ? 'ett' : numberWord(n);
  }

  function timeWord(h24, m) {
    var h = h24 % 12;
    if (h === 0) h = 12;
    var next = h === 12 ? 1 : h + 1;
    if (m === 0) return hourWord(h);
    if (m === 30) return 'halv ' + hourWord(next);
    if (m === 15) return 'kvart over ' + hourWord(h);
    if (m === 45) return 'kvart på ' + hourWord(next);
    if (m < 30) return numberWord(m) + ' over ' + hourWord(h);
    return numberWord(60 - m) + ' på ' + hourWord(next);
  }

  function pickOptions(correct, pool, size) {
    var out = [correct];
    var copy = shuffle(pool.filter(function (x) { return x !== correct; }));
    for (var i = 0; i < copy.length && out.length < size; i++) {
      if (out.indexOf(copy[i]) === -1) out.push(copy[i]);
    }
    return shuffle(out);
  }

  var NUMBER_POOL = [3, 7, 12, 16, 21, 28, 34, 40, 57, 68, 75, 82, 91, 100, 104, 120, 143, 250, 500, 999, 1000];
  var TIME_POOL = [];
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(function (h) {
    [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].forEach(function (m) {
      TIME_POOL.push(h + ':' + String(m).padStart(2, '0'));
    });
  });

  function trainerItems(mode) {
    var items = [];
    var i;
    if (mode === 'numbers') {
      for (i = 0; i < 8; i++) {
        var n = NUMBER_POOL[Math.floor(Math.random() * NUMBER_POOL.length)];
        var opts = pickOptions(numberWord(n), NUMBER_POOL.map(numberWord), 4);
        items.push({
          type: 'mcq',
          prompt: t('tr.numPrompt', { n: n }),
          options: opts,
          answer: opts.indexOf(numberWord(n)),
          explain: t('tr.numExplain')
        });
      }
    } else if (mode === 'time') {
      for (i = 0; i < 8; i++) {
        var key = TIME_POOL[Math.floor(Math.random() * TIME_POOL.length)];
        var parts = key.split(':');
        var correct = timeWord(Number(parts[0]), Number(parts[1]));
        var opts2 = pickOptions(correct, TIME_POOL.map(function (k) {
          var p = k.split(':');
          return timeWord(Number(p[0]), Number(p[1]));
        }), 4);
        items.push({
          type: 'mcq',
          prompt: t('tr.timePrompt', { time: key }),
          options: opts2,
          answer: opts2.indexOf(correct),
          explain: t('tr.timeExplain')
        });
      }
    } else {
      var bank = shuffle(PREPS).slice(0, 8);
      bank.forEach(function (p) {
        var options = pickOptions(p.a, ['i', 'på', 'til', 'med', 'for', 'fra', 'om'], 4);
        items.push({
          type: 'mcq',
          prompt: t('tr.prepPrompt', { sentence: p.s }),
          options: options,
          answer: options.indexOf(p.a),
          explain: t('tr.prepExplain')
        });
      });
    }
    return items;
  }

  function renderTrainer(mode) {
    if (mode !== 'numbers' && mode !== 'time' && mode !== 'preps') mode = '';
    if (!mode) {
      app.innerHTML =
        '<div class="crumbs"><a href="#/">' + esc(t('crumb.home')) + '</a> <span>›</span> <span>' + esc(t('tr.crumb')) + '</span></div>' +
        '<section class="colo-intro tr-intro">' +
        '  <span class="eyebrow">' + esc(t('tr.eyebrow')) + '</span>' +
        '  <h1>' + esc(t('tr.title')) + '</h1>' +
        '  <p>' + esc(t('tr.intro')) + '</p>' +
        '</section>' +
        '<div class="tr-grid">' +
        [['numbers', '🔢', t('tr.numbersTitle'), t('tr.numbersText')],
         ['time', '🕒', t('tr.timeTitle'), t('tr.timeText')],
         ['preps', '🧩', t('tr.prepTitle'), t('tr.prepText')]].map(function (m) {
          return '<a class="tr-card" href="#/trener/' + m[0] + '">' +
            '<span class="tr-ico">' + m[1] + '</span>' +
            '<b>' + esc(m[2]) + '</b><span>' + esc(m[3]) + '</span>' +
            '<em>' + esc(t('tr.start')) + ' →</em></a>';
        }).join('') + '</div>';
      return;
    }

    var items = trainerItems(mode);
    app.innerHTML =
      '<div class="crumbs"><a href="#/trener">' + esc(t('tr.crumb')) + '</a> <span>›</span> <span>' + esc(t('tr.' + mode + 'Title')) + '</span></div>' +
      '<section class="card" id="tr-mount"></section>';
    var mount = document.getElementById('tr-mount');
    runExercises(mount, items, {
      label: t('tr.label'),
      exitLabel: t('result.finish'),
      onExit: function () { renderTrainer(mode); },
      onDone: function (res) {
        markDay();
        addXp(res.correct * 5);
        save();
        refreshHud();
        var box = mount.querySelector('.result');
        if (box) {
          box.insertAdjacentHTML('beforeend',
            '<div class="prog-links"><button class="btn ghost" id="tr-again" type="button">' +
            esc(t('tr.again')) + '</button><a class="btn ghost" href="#/trener">' + esc(t('tr.crumb')) + '</a></div>');
          var again = document.getElementById('tr-again');
          if (again) again.addEventListener('click', function () { renderTrainer(mode); });
        }
      }
    });
  }

  /* ---------------- Samtaler ---------------- */


  function renderDialogues() {
    var done = dialogueCompletedCount();
    var total = DIALOGUES.length;
    var pct = total ? Math.round((done / total) * 100) : 0;

    app.innerHTML =
      '<section class="colo-intro dialogue-intro">' +
      '  <span class="eyebrow">' + esc(t('dlg.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('dlg.title')) + '</h1>' +
      '  <p>' + esc(t('dlg.intro', { n: total, exercises: dialogueExerciseCount() })) + '</p>' +
      '  <div class="dialogue-progress">' +
      '    <span>' + esc(t('dlg.progress', { done: done, total: total })) + '</span>' +
      '    <span class="meter"><i style="width:' + pct + '%"></i></span>' +
      '  </div>' +
      '</section>' +
      '<a class="snakk-banner" href="#/snakk"><span class="snakk-banner-emoji" aria-hidden="true">☕</span>' +
      '<span class="snakk-banner-copy"><b>' + esc(t('snakk.bannerTitle')) + '</b><small>' + esc(t('snakk.bannerText')) + '</small></span>' +
      '<span class="btn primary small">' + esc(t('snakk.start')) + ' →</span></a>' +
      dialogueLevelSection(t('dlg.a2Title'), t('dlg.a2Sub'), ['A2']) +
      dialogueLevelSection(t('dlg.b1Title'), t('dlg.b1Sub'), ['B1']);
  }

  function renderDialogue(d) {
    var st = state.dialogues[d.id];
    var img = d.image || ('assets/img/dialogues/' + d.id + '.svg');
    var imgAlt = d.imageAlt || d.title;

    app.innerHTML =
      '<div class="crumbs"><a href="#/samtaler">' + esc(t('dlg.crumb')) + '</a> <span>›</span> <span>' + esc(d.title) + '</span></div>' +

      '<header class="lesson-head dialogue-head">' +
      '  <div class="lesson-copy">' +
      '  <div class="kicker"><span class="emoji">' + d.emoji + '</span>' +
      '    <span class="chip">' + d.level + '</span>' +
      '    <span class="chip plain">' + esc(tp('dlg.lines', d.lines.length)) + '</span>' +
      '    <span class="chip plain">' + esc(tp('lesson.exercises', d.exercises.length)) + '</span></div>' +
      '  <h1>' + esc(d.title) + '</h1>' +
      '  <p class="lead">' + esc(d.subtitle) + '</p>' +
      '  <p class="dlg-intro-text">' + esc(d.intro) + '</p>' +
      '  </div>' +
      '  <figure class="lesson-hero"><img src="' + esc(img) + '" alt="' + esc(imgAlt) + '" width="800" height="500" decoding="async"></figure>' +
      '</header>' +

      '<section class="card"><div class="dialogue-toolbar">' +
      '<h2>' + esc(t('dlg.dialogue')) + '</h2>' +
      '<button class="btn ghost small" id="toggle-tr" aria-expanded="false">' + esc(t('dlg.showTranslations')) + '</button>' +
      '</div><div class="dialogue">' +
      d.lines.map(function (l) {
        var me = l.who === 'Du';
        return '<div class="dline' + (me ? ' me' : '') + '">' +
          '<span class="davatar" aria-hidden="true">' + esc(l.who.slice(0, 2)) + '</span>' +
          '<div class="dbubble">' +
          '<div class="dmeta"><span class="dwho">' + esc(l.who) + '</span>' + say(l.no) + '</div>' +
          '<div class="dno">' + esc(l.no) + '</div>' +
          '<div class="des" hidden>' + esc(l.es) + '</div>' +
          '</div></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('dlg.vocab')) + '</h2><div class="vocab">' +
      d.vocab.map(function (v) {
        return '<div class="row">' + say(v.no) +
          '<span class="txt"><span class="w">' + esc(v.no) + '</span>' +
          '<span class="t">' + esc(v.es) + '</span></span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('dlg.phrases')) + '</h2><div class="phrases">' +
      d.phrases.map(function (p) {
        return '<div class="phrase">' + say(p.no) +
          '<span class="txt"><span class="no">' + esc(p.no) + '</span>' +
          '<span class="es">' + esc(p.es) + '</span></span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><div class="tip">💡 <b>' + esc(t('dlg.tip')) + ':</b> ' + esc(d.tip) + '</div></section>' +

      '<section class="card" id="practice"><h2>' + esc(t('dlg.practice')) + '</h2><div id="ex-mount"></div></section>';

    var toggle = document.getElementById('toggle-tr');
    toggle.addEventListener('click', function () {
      var show = toggle.getAttribute('aria-expanded') !== 'true';
      app.querySelectorAll('.dialogue .des').forEach(function (el) { el.hidden = !show; });
      toggle.setAttribute('aria-expanded', show ? 'true' : 'false');
      toggle.textContent = show ? t('dlg.hideTranslations') : t('dlg.showTranslations');
    });

    var mount = document.getElementById('ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-ex">' + esc(t('dlg.start', { n: d.exercises.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('dlg.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-ex').addEventListener('click', function () {
      document.getElementById('practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, d.exercises, {
        label: t('dlg.label', { title: d.title }),
        onDone: function (res) {
          var prev = state.dialogues[d.id];
          state.dialogues[d.id] = {
            best: Math.max(prev ? prev.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();

          var failedIds = res.failed.map(function (it) { return d.exercises.indexOf(it); });
          d.exercises.forEach(function (_, i) {
            var sig = 'dlg#' + d.id + '#' + i;
            if (failedIds.indexOf(i) > -1) addReview(sig);
            else removeReview(sig);
          });

          save();
          refreshHud();

          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* ---------------- Meldinger ---------------- */

  function renderChats() {
    app.innerHTML =
      '<section class="colo-intro chat-intro">' +
      '  <span class="eyebrow">' + esc(t('chat.eyebrow')) + '</span>' +
      '  <h1>' + esc(t('chat.title')) + '</h1>' +
      '  <p>' + esc(t('chat.intro', { n: CHATS.length })) + '</p>' +
      '</section>' +
      chatLevelSection(t('chat.a2Title'), t('chat.a2Sub'), ['A2']) +
      chatLevelSection(t('chat.b1Title'), t('chat.b1Sub'), ['B1']);
  }

  function renderChat(c) {
    var people = {};
    c.people.forEach(function (p) { people[p.id] = p; });

    app.innerHTML =
      '<div class="crumbs"><a href="#/meldinger">' + esc(t('chat.crumb')) + '</a> <span>›</span> <span>' + esc(c.title) + '</span></div>' +

      '<header class="chat-head-block">' +
      '  <div class="kicker"><span class="emoji">' + c.emoji + '</span>' +
      '    <span class="chip">' + c.level + '</span>' +
      '    <span class="chip plain">' + esc(tp('chat.members', c.people.length)) + '</span>' +
      '    <span class="chip plain">' + esc(tp('chat.messages', c.messages.length)) + '</span></div>' +
      '  <h1>' + esc(c.title) + '</h1>' +
      '  <p class="lead">' + esc(c.subtitle) + '</p>' +
      '  <p class="dlg-intro-text">' + esc(c.intro) + '</p>' +
      '</header>' +

      '<section class="card"><div class="dialogue-toolbar">' +
      '<h2>' + esc(t('chat.group')) + '</h2>' +
      '<button class="btn ghost small" id="toggle-tr" aria-expanded="false">' + esc(t('dlg.showTranslations')) + '</button>' +
      '</div>' +
      '<div class="chatphone">' +
      '  <div class="chat-topbar">' +
      '    <span class="chat-back" aria-hidden="true">‹</span>' +
      '    <span class="chat-ava" aria-hidden="true">' + c.emoji + '</span>' +
      '    <span class="chat-titles"><b>' + esc(c.title) + '</b>' +
      '    <small>' + esc(tp('chat.members', c.people.length)) + ' · ' + esc(t('chat.online')) + '</small></span>' +
      '    <span class="chat-ico" aria-hidden="true">📞</span>' +
      '  </div>' +
      '  <div class="chat-body">' +
      '    <div class="daysep"><span>' + esc(c.day) + '</span></div>' +
      c.messages.map(function (m) {
        var me = m.who === 'me';
        var person = people[m.who] || { name: m.who, color: 'inherit' };
        return '<div class="cmsg' + (me ? ' me' : '') + '"><div class="cbub">' +
          (me ? '' : '<span class="cname" style="color:' + esc(person.color) + '">' + esc(person.name) + '</span>') +
          '<p class="cno">' + esc(m.no) + '</p>' +
          '<p class="ces" hidden>' + esc(m.es) + '</p>' +
          '<span class="ctime">' + say(m.say || m.no, 'csay') + esc(m.time) + (me ? ' <i class="ticks" aria-hidden="true">✓✓</i>' : '') + '</span>' +
          '</div></div>';
      }).join('') +
      '  </div>' +
      '  <div class="chat-input"><span class="chat-input-text">' + esc(t('chat.input')) + '</span>' +
      '  <span aria-hidden="true">😊&nbsp;&nbsp;🎤</span></div>' +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('chat.glossary')) + '</h2><div class="glossary">' +
      c.glossary.map(function (g) {
        return '<div class="g-item">' + say(g.say || g.no, 'csay') +
          '<span class="g-no">' + esc(g.no) + '</span>' +
          '<span class="g-es">' + esc(g.es) + '</span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><div class="tip">💡 <b>' + esc(t('dlg.tip')) + ':</b> ' + esc(c.tip) + '</div></section>';

    var toggle = document.getElementById('toggle-tr');
    toggle.addEventListener('click', function () {
      var show = toggle.getAttribute('aria-expanded') !== 'true';
      app.querySelectorAll('.chat-body .ces').forEach(function (el) { el.hidden = !show; });
      toggle.setAttribute('aria-expanded', show ? 'true' : 'false');
      toggle.textContent = show ? t('dlg.hideTranslations') : t('dlg.showTranslations');
    });
  }

  function renderLesson(lesson) {
    var st = state.lessons[lesson.id];
    var fold = /^B/.test(lesson.level);
    var img = lesson.image || ('assets/img/lessons/' + lesson.id + '.svg');
    var imgAlt = lesson.imageAlt || lesson.title;

    app.innerHTML =
      '<div class="crumbs"><a href="#/lecciones">' + esc(t('lesson.crumb')) + '</a> <span>›</span> <span>' + esc(t('lesson.breadcrumb', { n: lesson.num })) + '</span></div>' +

      '<header class="lesson-head">' +
      '  <div class="lesson-copy">' +
      '  <div class="kicker"><span class="emoji">' + lesson.emoji + '</span>' +
      '    <span class="chip">' + lesson.level + '</span>' +
      '    <span class="chip plain">' + esc(tp('lesson.exercises', lesson.exercises.length)) + '</span></div>' +
      '  <h1>' + esc(lesson.title) + '</h1>' +
      '  <p class="lead">' + esc(lesson.subtitle) + '</p>' +
      '  <div class="goals">' + lesson.goals.map(function (g) { return '<span class="goal">' + esc(g) + '</span>'; }).join('') + '</div>' +
      '  </div>' +
      '  <figure class="lesson-hero"><img src="' + esc(img) + '" alt="' + esc(imgAlt) + '" width="800" height="500" decoding="async"></figure>' +
      '</header>' +

      '<section class="card"><h2>' + esc(t('lesson.text')) + (fold ? ' <span class="h2-note">' + esc(t('lesson.folded')) + '</span>' : '') +
      '</h2><div class="text-body">' +
      lesson.text.map(function (p, i) {
        return '<div class="para">' + say(p.no) +
          '<div class="lines"><span class="no">' + esc(p.no) + '</span>' +
          (fold
            ? '<button class="t-toggle" data-t="' + i + '" aria-expanded="false" aria-controls="tr-' + i + '">' + esc(t('lesson.showTranslation')) + '</button>' +
              '<span class="es trans" id="tr-' + i + '" hidden>' + esc(p.es) + '</span>'
            : '<span class="es">' + esc(p.es) + '</span>') +
          '</div></div>';
      }).join('') +
      '</div></section>' +

      (lesson.grammar
        ? '<section class="card grammar"><h2>' + esc(t('lesson.grammar')) + ' · ' + esc(lesson.grammar.title) + '</h2>' +
          '<ul class="grammar-points">' + lesson.grammar.points.map(function (pt) {
            return '<li>' + esc(pt) + '</li>';
          }).join('') + '</ul>' +
          '<div class="grammar-ex">' + lesson.grammar.examples.map(function (ex) {
            return '<div class="gx">' + say(ex.no) +
              '<span class="txt"><span class="no">' + esc(ex.no) + '</span>' +
              '<span class="es">' + esc(ex.es) + '</span></span></div>';
          }).join('') + '</div></section>'
        : '') +

      '<section class="card"><h2>' + esc(t('lesson.vocab')) + '</h2><div class="vocab">' +
      lesson.vocab.map(function (v) {
        return '<div class="row">' + say(v.no) +
          '<span class="txt"><span class="w">' + esc(v.no) + '</span>' +
          '<span class="t">' + esc(v.es) + (v.note ? ' · ' + esc(v.note) : '') + '</span></span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><h2>' + esc(t('lesson.phrases')) + '</h2><div class="phrases">' +
      lesson.phrases.map(function (p) {
        return '<div class="phrase">' + say(p.no) +
          '<span class="txt"><span class="no">' + esc(p.no) + '</span>' +
          '<span class="es">' + esc(p.es) + '</span></span></div>';
      }).join('') +
      '</div></section>' +

      '<section class="card"><div class="tip">💡 <b>' + esc(t('lesson.tip')) + '</b> ' + esc(lesson.tip) + '</div></section>' +

      '<section class="card" id="practice"><h2>' + esc(t('lesson.practice')) + '</h2><div id="ex-mount"></div></section>';

    app.querySelectorAll('.t-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = document.getElementById('tr-' + btn.dataset.t);
        if (!el) return;
        var show = el.hidden;
        el.hidden = !show;
        btn.textContent = show ? t('lesson.hideTranslation') : t('lesson.showTranslation');
        btn.setAttribute('aria-expanded', show ? 'true' : 'false');
      });
    });

    var mount = document.getElementById('ex-mount');
    mount.innerHTML =
      '<div class="actions">' +
      '<button class="btn primary" id="start-ex">' + esc(t('lesson.start', { n: lesson.exercises.length })) + '</button>' +
      (st ? '<span class="ex-hint">' + esc(t('lesson.best', { best: st.best, total: st.total })) + '</span>' : '') +
      '</div>';

    document.getElementById('start-ex').addEventListener('click', function () {
      document.getElementById('practice').scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(mount, lesson.exercises, {
        label: t('lesson.label', { n: lesson.num }),
        onDone: function (res) {
          var prev = state.lessons[lesson.id];
          state.lessons[lesson.id] = {
            best: Math.max(prev ? prev.best : 0, res.correct),
            total: res.total,
            at: Date.now()
          };
          addXp(res.correct * 10);
          markDay();

          var failedIds = res.failed.map(function (it) { return lesson.exercises.indexOf(it); });
          lesson.exercises.forEach(function (_, i) {
            var sig = lesson.id + '#' + i;
            if (failedIds.indexOf(i) > -1) addReview(sig);
            else removeReview(sig);
          });

          save();
          refreshHud();

          var box = mount.querySelector('.result');
          if (box) {
            box.insertAdjacentHTML('beforeend',
              '<p class="ex-hint">' + esc(t('result.progress', { n: res.correct * 10 })) + '</p>');
          }
        }
      });
    });
  }

  /* ---------------- coloquial ---------------- */

  function regBucket(r) {
    return r === 'muy informal' ? 'informal' : r;
  }

  var colo = { q: '', reg: 'all' };

  function coloFiltered() {
    var q = norm(colo.q);
    return COURSE.colloquial.filter(function (c) {
      if (colo.reg !== 'all' && regBucket(c.register) !== colo.reg) return false;
      if (!q) return true;
      var hay = [c.term, c.literal, c.meaning, c.tip].concat(
        c.example.map(function (e) { return e.no + ' ' + e.es; })
      ).join(' ');
      return norm(hay).indexOf(q) > -1;
    });
  }

  function coloListHTML() {
    var items = coloFiltered();
    if (!items.length) {
      return '<div class="empty"><span class="big">🔍</span>' + esc(t('colo.none')) + '</div>';
    }
    return '<div class="colo-grid">' + items.map(function (c) {
      return '<article class="colo-card">' +
        '<div class="head"><span class="term">' + esc(c.term) + '</span>' + say(c.term) +
        '<span class="reg ' + regBucket(c.register) + '">' + esc(I18N.regLabel(c.register)) + '</span></div>' +
        '<span class="literal">' + esc(t('colo.literal')) + esc(c.literal) + '</span>' +
        '<p class="meaning">' + esc(c.meaning) + '</p>' +
        '<div class="dialogue">' + c.example.map(function (e) {
          return '<div class="line"><span class="who">' + esc(e.who) + '</span>' + say(e.no) +
            '<span><span class="no">' + esc(e.no) + '</span>' +
            '<span class="es">' + esc(e.es) + '</span></span></div>';
        }).join('') + '</div>' +
        '<div class="tip">💡 ' + esc(c.tip) + '</div>' +
        '</article>';
    }).join('') + '</div>';
  }

  function renderColoquial() {
    var regs = [
      { key: 'all', label: t('colo.all') },
      { key: 'neutro', label: t('reg.neutro') },
      { key: 'informal', label: t('reg.informal') },
      { key: 'fuerte', label: t('reg.fuerte') },
      { key: 'vulgar', label: t('reg.vulgar') },
      { key: 'oral', label: t('reg.oral') }
    ];

    app.innerHTML =
      '<section class="colo-intro">' +
      '  <h1>' + esc(t('colo.title')) + '</h1>' +
      '  <p>' + esc(t('colo.intro')) + '</p>' +
      '</section>' +
      '<div class="filters">' +
      '  <input id="q" type="search" placeholder="' + esc(t('colo.search')) + '" value="' + esc(colo.q) + '" aria-label="' + esc(t('fun.searchLabel')) + '">' +
      regs.map(function (r) {
        return '<button class="fchip ' + (colo.reg === r.key ? 'active' : '') + '" data-reg="' + r.key + '">' + r.label + '</button>';
      }).join('') +
      '</div>' +
      '<div id="colo-list">' + coloListHTML() + '</div>';

    var input = document.getElementById('q');
    input.addEventListener('input', function () {
      colo.q = input.value;
      document.getElementById('colo-list').innerHTML = coloListHTML();
    });

    app.querySelectorAll('[data-reg]').forEach(function (b) {
      b.addEventListener('click', function () {
        colo.reg = b.dataset.reg;
        app.querySelectorAll('[data-reg]').forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        document.getElementById('colo-list').innerHTML = coloListHTML();
      });
    });
  }

  /* ---------------- repaso ---------------- */

  function reviewItem(sig) {
    var parts = sig.split('#');
    if (parts[0] === 'fun') {
      var pack = COURSE.fun.packs.find(function (p) { return p.id === parts[1]; });
      var funItem = pack && pack.exercises[Number(parts[2])];
      if (pack && funItem) {
        return { sig: sig, item: funItem, title: pack.title, emoji: pack.emoji, label: t('fun.mixLabel') };
      }
      return null;
    }
    if (parts[0] === 'body') {
      var bodyItem = COURSE.body && COURSE.body.exercises[Number(parts[1])];
      if (bodyItem) {
        return { sig: sig, item: bodyItem, title: t('body.title'), emoji: '🧍', label: t('body.reviewLabel') };
      }
      return null;
    }
    if (parts[0] === 'dlg') {
      var dialogue = DIALOGUES.find(function (d) { return d.id === parts[1]; });
      var dlgItem = dialogue && dialogue.exercises[Number(parts[2])];
      if (dialogue && dlgItem) {
        return { sig: sig, item: dlgItem, title: dialogue.title, emoji: dialogue.emoji, label: t('dlg.reviewLabel', { level: dialogue.level }) };
      }
      return null;
    }
    if (parts[0] === 'story') {
      var chapter = storyById(parts[1]);
      var storyItem = chapter && !chapter.soon && chapter.exercises[Number(parts[2])];
      if (chapter && storyItem) {
        return { sig: sig, item: storyItem, title: chapter.title, emoji: chapter.emoji, label: t('story.reviewLabel', { n: chapter.num }) };
      }
      return null;
    }
    if (parts[0] === 'robinson') {
      var rChapter = robinsonById(parts[1]);
      var rItem = rChapter && !rChapter.soon && rChapter.exercises[Number(parts[2])];
      if (rChapter && rItem) {
        return { sig: sig, item: rItem, title: rChapter.title, emoji: rChapter.emoji, label: t('story.reviewLabel', { n: rChapter.num }) };
      }
      return null;
    }
    if (parts[0] === 'grammar') {
      var gTopic = grammarTopic(parts[1]);
      var gItem = gTopic && gTopic.exercises[Number(parts[2])];
      if (gTopic && gItem) {
        return { sig: sig, item: gItem, title: gTopic.title, emoji: gTopic.emoji, label: t('grammar.reviewLabel', { level: gTopic.level }) };
      }
      return null;
    }
    if (parts[0] === 'a0' && A0) {
      var a0Item = A0.exercises[Number(parts[1])];
      if (a0Item) {
        return { sig: sig, item: a0Item, title: t('a0.title'), emoji: '🔤', label: t('a0.reviewLabel') };
      }
      return null;
    }
    var lesson = LESSONS.find(function (l) { return l.id === parts[0]; });
    var item = lesson && lesson.exercises[Number(parts[1])];
    if (lesson && item) {
      return { sig: sig, item: item, title: lesson.title, emoji: lesson.emoji, label: t('review.lessonLabel', { n: lesson.num }) };
    }
    return null;
  }

  function reviewEntries() {
    var out = [];
    var seen = {};
    var today = todayKey();
    function push(sig) {
      if (seen[sig]) return;
      var entry = reviewItem(sig);
      if (entry) { seen[sig] = true; out.push(entry); }
    }
    state.review.forEach(push);
    Object.keys(state.srs).forEach(function (sig) {
      if (state.srs[sig].due <= today) push(sig);
    });
    return out;
  }

  function renderReview() {
    var entries = reviewEntries();

    if (!entries.length) {
      app.innerHTML =
        '<div class="review-head"><div><h1>' + esc(t('review.title')) + '</h1>' +
        '<p>' + esc(t('review.intro')) + '</p></div></div>' +
        '<div class="empty"><span class="big">🌱</span>' +
        t('review.empty') + '</div>';
      return;
    }

    app.innerHTML =
      '<div class="review-head"><div><h1>' + esc(t('review.title')) + '</h1>' +
      '<p>' + esc(tp('review.pending', entries.length)) + '</p></div>' +
      '<button class="btn primary" id="start-review">' + esc(t('review.all')) + '</button></div>' +
      '<div class="review-list">' + entries.map(function (e) {
        return '<div class="review-item">' +
          '<span class="chip plain">' + esc(e.emoji) + ' ' + esc(e.label) + '</span>' +
          '<div class="meta"><b>' + esc(preview(e.item)) + '</b>' +
          '<span>' + esc(e.title) + '</span></div></div>';
      }).join('') + '</div>' +
      '<section class="card" id="review-mount" style="display:none;margin-top:1rem"></section>';

    document.getElementById('start-review').addEventListener('click', function () {
      var box = document.getElementById('review-mount');
      box.style.display = 'block';
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      runExercises(box, entries.map(function (e) { return e.item; }), {
        label: t('review.label'),
        exitLabel: t('result.finish'),
        onExit: renderReview,
        onDone: function (res) {
          var failedSet = res.failed;
          entries.forEach(function (e) {
            if (failedSet.indexOf(e.item) === -1) srsPass(e.sig);
            else srsFail(e.sig);
          });
          markDay();
          addXp(res.correct * 5);
          save();
          refreshHud();
          var b = box.querySelector('.result');
          if (b) b.insertAdjacentHTML('beforeend', '<p class="ex-hint">' + esc(t('result.reviewSaved', { n: res.correct * 5 })) + '</p>');
        }
      });
    });
  }

  /* =======================================================
     Simulacro de examen
     ======================================================= */

  var EXAMS = (COURSE.exam && COURSE.exam.levels) || [];
  (function balanceExamAnswers() {
    var questions = [];
    EXAMS.forEach(function (lv) {
      ((lv.reading && lv.reading.texts) || []).forEach(function (tx) {
        (tx.questions || []).forEach(function (q) { questions.push(q); });
      });
      ((lv.listening && lv.listening.questions) || []).forEach(function (q) { questions.push(q); });
    });
    balanceAnswerPositions(questions);
  })();
  var ORDER = ['A1', 'A2', 'B1', 'B2'];
  var ex = null;
  var exTimer = null;

  function examById(id) {
    return EXAMS.find(function (e) { return e.id === id; });
  }

  function clearExamTimer() {
    if (exTimer) { clearInterval(exTimer); exTimer = null; }
    if (ex && ex.tick) { clearInterval(ex.tick); ex.tick = null; }
  }

  function fmtClock(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function ratioLevel(level, ratio) {
    var i = ORDER.indexOf(level);
    if (ratio >= 0.8) return level;
    if (ratio >= 0.55) return i > 0 ? ORDER[i - 1] : 'under';
    return 'under';
  }

  function levelText(level, lv) {
    return lv === 'under' ? t('exam.underLevel', { level: level }) : lv;
  }

  function wordCount(s) {
    return String(s || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function readingTotal(lv) {
    return lv.reading.texts.reduce(function (n, tx) { return n + tx.questions.length; }, 0);
  }

  function examMinutes(lv) {
    return lv.reading.minutes + lv.listening.minutes + lv.writing.minutes + lv.speaking.minutes;
  }

  function checkedTotal(lv, skill) {
    return lv[skill].tasks.reduce(function (n, tk) { return n + tk.checklist.length; }, 0);
  }

  function checkedCount(skill) {
    var set = ex.checks[skill] || {};
    var n = 0;
    Object.keys(set).forEach(function (k) { if (set[k]) n++; });
    return n;
  }

  function examPartKey() {
    return ex.part === 'wcheck' || ex.part === 'scheck' ? 'check' : ex.part;
  }

  function startPartTimer(minutes, onEnd) {
    clearExamTimer();
    var end = Date.now() + minutes * 60000;
    ex.remaining = minutes * 60;
    exTimer = setInterval(function () {
      ex.remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      var el = document.getElementById('exam-clock');
      if (el) {
        el.textContent = fmtClock(ex.remaining);
        el.classList.toggle('low', ex.remaining <= 60);
      }
      if (ex.remaining <= 0) {
        clearExamTimer();
        onEnd();
      }
    }, 250);
  }

  function goPart(part) {
    ex.part = part;
    clearExamTimer();
    if (part === 'reading') {
      ex.ti = ex.ti || 0;
      startPartTimer(ex.lv.reading.minutes, function () { ex.note = t('exam.timeUp'); goPart('listening'); });
    } else if (part === 'listening') {
      ex.li = ex.li || 0;
      startPartTimer(ex.lv.listening.minutes, function () { ex.note = t('exam.timeUp'); goPart('writing'); });
    } else if (part === 'writing') {
      ex.wi = ex.wi || 0;
      startPartTimer(ex.lv.writing.minutes, function () { ex.note = t('exam.timeUp'); goPart('wcheck'); });
    } else if (part === 'speaking') {
      ex.si = ex.si || 0;
      startPartTimer(ex.lv.speaking.minutes, function () { ex.note = t('exam.timeUp'); goPart('scheck'); });
    }
    renderExamPart();
  }

  function examShell(inner) {
    var timed = ['reading', 'listening', 'writing', 'speaking'].indexOf(ex.part) > -1;
    app.innerHTML =
      '<div class="crumbs"><a href="#/eksamen">' + esc(t('exam.crumb')) + '</a> <span>›</span> <span>' + esc(ex.lv.title) + '</span></div>' +
      (timed
        ? '<div class="exam-bar">' +
            '<span class="exam-part">' + esc(t('exam.part.' + examPartKey())) + '</span>' +
            '<span class="exam-timeleft">' + esc(t('exam.timeLeft')) + '</span>' +
            '<span class="exam-clock' + (ex.remaining <= 60 ? ' low' : '') + '" id="exam-clock">' + fmtClock(ex.remaining) + '</span>' +
          '</div>'
        : '') +
      (ex.note ? '<p class="exam-note">⏰ ' + esc(ex.note) + '</p>' : '') +
      inner;
  }

  function examOption(q, key, selected, group) {
    return '<div class="options">' + q.options.map(function (o, i) {
      return '<button class="opt' + (selected === i ? ' sel' : '') + '" aria-pressed="' + (selected === i ? 'true' : 'false') + '" data-exam-group="' + group + '" data-exam-key="' + esc(key) + '" data-exam-opt="' + i + '">' +
        '<span class="key">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>';
    }).join('') + '</div>';
  }

  function bindExamOptions() {
    app.querySelectorAll('[data-exam-group]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.dataset.examGroup;
        var key = btn.dataset.examKey;
        var val = Number(btn.dataset.examOpt);
        var store = group === 'r' ? ex.ans.r : ex.ans.l;
        store[key] = val;
        app.querySelectorAll('[data-exam-group="' + group + '"][data-exam-key="' + key + '"]').forEach(function (b) {
          var on = Number(b.dataset.examOpt) === val;
          b.classList.toggle('sel', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });
  }

  function renderExamReading() {
    var lv = ex.lv;
    var tx = lv.reading.texts[ex.ti];
    var nTexts = lv.reading.texts.length;
    var body =
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span>' +
        '<span class="chip plain">' + esc(t('exam.textN', { n: ex.ti + 1, total: nTexts })) + '</span></div>' +
        '<h1>' + esc(t('exam.part.reading')) + '</h1>' +
        '<p class="lead">' + esc(t('exam.readNote')) + '</p>' +
      '</div></header>' +
      '<section class="card exam-text">' +
        '<h2>' + esc(tx.title) + '</h2>' +
        '<div class="text-body">' + tx.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      '</section>' +
      '<section class="card">' + tx.questions.map(function (q, qi) {
        var key = ex.ti + ':' + qi;
        return '<div class="exam-q">' +
          '<p class="exam-q-text"><b>' + (qi + 1) + '.</b> ' + esc(q.q) + '</p>' +
          examOption(q, key, ex.ans.r[key], 'r') + '</div>';
      }).join('') + '</section>' +
      '<div class="actions exam-nav">' +
        (ex.ti > 0 ? '<button class="btn ghost" id="ex-prev">' + esc(t('exam.prev')) + '</button>' : '') +
        (ex.ti + 1 < nTexts
          ? '<button class="btn primary" id="ex-next">' + esc(t('exam.next')) + '</button>'
          : '<button class="btn primary" id="ex-finish">' + esc(t('exam.finishReading')) + '</button>') +
        (ex.ti + 1 < nTexts ? '<button class="btn ghost small" id="ex-finish">' + esc(t('exam.finishReading')) + '</button>' : '') +
      '</div>';
    examShell(body);
    bindExamOptions();
    var prev = document.getElementById('ex-prev');
    if (prev) prev.addEventListener('click', function () { ex.note = ''; ex.ti--; renderExamPart(); });
    var next = document.getElementById('ex-next');
    if (next) next.addEventListener('click', function () { ex.note = ''; ex.ti++; renderExamPart(); });
    var fin = document.getElementById('ex-finish');
    if (fin) fin.addEventListener('click', function () { ex.note = ''; goPart('listening'); });
  }

  function renderExamListening() {
    var lv = ex.lv;
    var it = lv.listening.items[ex.li];
    var n = lv.listening.items.length;
    var body =
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span>' +
        '<span class="chip plain">' + esc(t('exam.questionN', { n: ex.li + 1, total: n })) + '</span></div>' +
        '<h1>' + esc(t('exam.part.listening')) + '</h1>' +
        '<p class="lead">' + esc(t('exam.listenNote')) + '</p>' +
      '</div></header>' +
      '<section class="card">' +
        '<div class="listen-box">' +
          '<button class="btn primary" data-say="' + esc(it.audio) + '">' + esc(t('ex.listen')) + '</button>' +
        '</div>' +
        '<div class="exam-q" style="margin-top:1rem">' +
          '<p class="exam-q-text">' + esc(it.q) + '</p>' +
          examOption(it, String(ex.li), ex.ans.l[String(ex.li)], 'l') +
        '</div>' +
      '</section>' +
      '<div class="actions exam-nav">' +
        (ex.li > 0 ? '<button class="btn ghost" id="ex-prev">' + esc(t('exam.prev')) + '</button>' : '') +
        (ex.li + 1 < n
          ? '<button class="btn primary" id="ex-next">' + esc(t('exam.next')) + '</button>'
          : '<button class="btn primary" id="ex-finish">' + esc(t('exam.finishListening')) + '</button>') +
        (ex.li + 1 < n ? '<button class="btn ghost small" id="ex-finish">' + esc(t('exam.finishListening')) + '</button>' : '') +
      '</div>';
    examShell(body);
    bindExamOptions();
    var prev = document.getElementById('ex-prev');
    if (prev) prev.addEventListener('click', function () { ex.note = ''; ex.li--; renderExamPart(); });
    var next = document.getElementById('ex-next');
    if (next) next.addEventListener('click', function () { ex.note = ''; ex.li++; renderExamPart(); });
    var fin = document.getElementById('ex-finish');
    if (fin) fin.addEventListener('click', function () { ex.note = ''; goPart('writing'); });
  }

  function renderExamWriting() {
    var lv = ex.lv;
    var tk = lv.writing.tasks[ex.wi];
    var n = lv.writing.tasks.length;
    var val = ex.txt[ex.wi] || '';
    var body =
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span>' +
        '<span class="chip plain">' + esc(t('exam.taskN', { n: ex.wi + 1, total: n })) + '</span></div>' +
        '<h1>' + esc(t('exam.part.writing')) + '</h1>' +
        '<p class="lead">' + esc(t('exam.writeNote')) + '</p>' +
      '</div></header>' +
      '<section class="card">' +
        '<h2>' + esc(tk.title) + '</h2>' +
        '<p class="exam-prompt">' + esc(tk.prompt) + '</p>' +
        '<p class="ex-hint">' + esc(t('exam.wordsRange', { min: tk.minWords, max: tk.maxWords })) + '</p>' +
        '<textarea class="exam-ta" id="exam-ta" spellcheck="false" aria-label="' + esc(tk.title) + '">' + esc(val) + '</textarea>' +
        '<p class="ex-hint" id="exam-wc">' + esc(t('exam.words', { n: wordCount(val) })) + '</p>' +
      '</section>' +
      '<div class="actions exam-nav">' +
        (ex.wi > 0 ? '<button class="btn ghost" id="ex-prev">' + esc(t('exam.prev')) + '</button>' : '') +
        (ex.wi + 1 < n
          ? '<button class="btn primary" id="ex-next">' + esc(t('exam.next')) + '</button>'
          : '<button class="btn primary" id="ex-check">' + esc(t('exam.checkTitle')) + '</button>') +
        (ex.wi + 1 < n ? '<button class="btn ghost small" id="ex-check">' + esc(t('exam.checkTitle')) + '</button>' : '') +
      '</div>';
    examShell(body);
    var ta = document.getElementById('exam-ta');
    ta.addEventListener('input', function () {
      ex.txt[ex.wi] = ta.value;
      var wc = document.getElementById('exam-wc');
      if (wc) wc.textContent = t('exam.words', { n: wordCount(ta.value) });
    });
    ta.focus();
    var prev = document.getElementById('ex-prev');
    if (prev) prev.addEventListener('click', function () { ex.wi--; renderExamPart(); });
    var next = document.getElementById('ex-next');
    if (next) next.addEventListener('click', function () { ex.wi++; renderExamPart(); });
    var chk = document.getElementById('ex-check');
    if (chk) chk.addEventListener('click', function () { ex.note = ''; goPart('wcheck'); });
  }

  function renderExamCheck(skill, nextPart, finishKey) {
    var lv = ex.lv;
    var tasks = lv[skill].tasks;
    var store = ex.checks[skill] || (ex.checks[skill] = {});
    var body =
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span>' +
        '<span class="chip plain">' + esc(t('exam.part.' + skill)) + '</span></div>' +
        '<h1>' + esc(t('exam.checkTitle')) + '</h1>' +
        '<p class="lead">' + esc(t('exam.checkIntro')) + '</p>' +
      '</div></header>' +
      tasks.map(function (tk, ti) {
        return '<section class="card"><h2>' + esc(tk.title) + '</h2>' +
          '<p class="exam-prompt">' + esc(tk.prompt) + '</p>' +
          (skill === 'writing'
            ? (ex.txt[ti]
              ? '<blockquote class="exam-usertext">' + esc(ex.txt[ti]) + '</blockquote>'
              : '<p class="ex-hint">' + esc(t('exam.noText')) + '</p>')
            : '') +
          '<div class="exam-check">' + tk.checklist.map(function (c, ci) {
            var key = ti + ':' + ci;
            return '<label><input type="checkbox" data-check-skill="' + skill + '" data-check-key="' + key + '"' +
              (store[key] ? ' checked' : '') + '> <span>' + esc(c) + '</span></label>';
          }).join('') + '</div></section>';
      }).join('') +
      '<div class="actions exam-nav"><button class="btn primary" id="ex-check-done">' + esc(t(finishKey)) + '</button></div>';
    examShell(body);
    app.querySelectorAll('[data-check-skill]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        store[cb.dataset.checkKey] = cb.checked;
      });
    });
    document.getElementById('ex-check-done').addEventListener('click', function () { ex.note = ''; goPart(nextPart); });
  }

  function renderExamSpeaking() {
    var lv = ex.lv;
    var tk = lv.speaking.tasks[ex.si];
    var n = lv.speaking.tasks.length;
    var body =
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span>' +
        '<span class="chip plain">' + esc(t('exam.taskN', { n: ex.si + 1, total: n })) + '</span></div>' +
        '<h1>' + esc(t('exam.part.speaking')) + '</h1>' +
        '<p class="lead">' + esc(t('exam.speakNote')) + '</p>' +
      '</div></header>' +
      '<section class="card">' +
        '<h2>' + esc(tk.title) + '</h2>' +
        '<p class="exam-prompt">' + esc(tk.prompt) + '</p>' +
        '<div class="exam-speak">' +
          '<button class="btn ghost" id="ex-prep" data-s="' + tk.prepSeconds + '">' + esc(t('exam.prep', { s: tk.prepSeconds })) + '</button>' +
          '<button class="btn primary" id="ex-talk" data-s="' + tk.speakSeconds + '" hidden>' + esc(t('exam.speakNow', { s: tk.speakSeconds })) + '</button>' +
          '<span class="exam-count" id="ex-count"></span>' +
        '</div>' +
      '</section>' +
      '<div class="actions exam-nav">' +
        (ex.si > 0 ? '<button class="btn ghost" id="ex-prev">' + esc(t('exam.prev')) + '</button>' : '') +
        (ex.si + 1 < n
          ? '<button class="btn primary" id="ex-next">' + esc(t('exam.next')) + '</button>'
          : '<button class="btn primary" id="ex-check">' + esc(t('exam.checkTitle')) + '</button>') +
        (ex.si + 1 < n ? '<button class="btn ghost small" id="ex-check">' + esc(t('exam.checkTitle')) + '</button>' : '') +
      '</div>';
    examShell(body);
    var prep = document.getElementById('ex-prep');
    var talk = document.getElementById('ex-talk');
    var count = document.getElementById('ex-count');
    var tick = null;

    function countdown(sec, el, done) {
      if (tick) clearInterval(tick);
      var left = sec;
      if (el) el.textContent = fmtClock(left);
      tick = setInterval(function () {
        left--;
        if (el) el.textContent = fmtClock(left);
        if (left <= 0) {
          clearInterval(tick);
          tick = null;
          ex.tick = null;
          if (done) done();
        }
      }, 1000);
      ex.tick = tick;
    }

    prep.addEventListener('click', function () {
      prep.disabled = true;
      countdown(Number(prep.dataset.s), count, function () {
        talk.hidden = false;
        prep.hidden = true;
        if (count) count.textContent = t('exam.speakDone');
      });
    });

    talk.addEventListener('click', function () {
      talk.disabled = true;
      countdown(Number(talk.dataset.s), count, function () {
        talk.hidden = true;
        if (count) count.textContent = t('exam.speakDone');
      });
    });

    var prev = document.getElementById('ex-prev');
    if (prev) prev.addEventListener('click', function () { if (tick) clearInterval(tick); ex.si--; renderExamPart(); });
    var next = document.getElementById('ex-next');
    if (next) next.addEventListener('click', function () { if (tick) clearInterval(tick); ex.si++; renderExamPart(); });
    var chk = document.getElementById('ex-check');
    if (chk) chk.addEventListener('click', function () { if (tick) clearInterval(tick); ex.note = ''; goPart('scheck'); });
  }

  function examSummary() {
    var lv = ex.lv;
    var rTotal = readingTotal(lv);
    var rCorrect = 0;
    lv.reading.texts.forEach(function (tx, ti) {
      tx.questions.forEach(function (q, qi) {
        if (ex.ans.r[ti + ':' + qi] === q.answer) rCorrect++;
      });
    });
    var lTotal = lv.listening.items.length;
    var lCorrect = 0;
    lv.listening.items.forEach(function (it, i) {
      if (ex.ans.l[String(i)] === it.answer) lCorrect++;
    });
    var wTotal = checkedTotal(lv, 'writing');
    var wChecked = checkedCount('writing');
    var sTotal = checkedTotal(lv, 'speaking');
    var sChecked = checkedCount('speaking');
    return {
      reading: { correct: rCorrect, total: rTotal, level: ratioLevel(lv.level, rTotal ? rCorrect / rTotal : 0) },
      listening: { correct: lCorrect, total: lTotal, level: ratioLevel(lv.level, lTotal ? lCorrect / lTotal : 0) },
      writing: { correct: wChecked, total: wTotal, level: ratioLevel(lv.level, wTotal ? wChecked / wTotal : 0) },
      speaking: { correct: sChecked, total: sTotal, level: ratioLevel(lv.level, sTotal ? sChecked / sTotal : 0) }
    };
  }

  function renderExamResults() {
    var lv = ex.lv;
    var sum = examSummary();
    var skills = ['reading', 'listening', 'writing', 'speaking'];
    var rows = skills.map(function (k) {
      var s = sum[k];
      var pct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
      return '<tr><td>' + esc(t('exam.skill.' + k)) + (k === 'writing' || k === 'speaking' ? ' <span class="ex-hint">(' + esc(t('exam.selfNote')) + ')</span>' : '') + '</td>' +
        '<td>' + s.correct + '/' + s.total + '</td>' +
        '<td><div class="meter"><i style="width:' + pct + '%"></i></div></td>' +
        '<td><b>' + esc(levelText(lv.level, s.level)) + '</b></td></tr>';
    }).join('');

    var wrong = [];
    lv.reading.texts.forEach(function (tx, ti) {
      tx.questions.forEach(function (q, qi) {
        var chosen = ex.ans.r[ti + ':' + qi];
        if (chosen !== q.answer) {
          wrong.push({ kind: t('exam.skill.reading'), q: q.q, chosen: chosen, right: q.answer, options: q.options, explain: q.explain });
        }
      });
    });
    lv.listening.items.forEach(function (it, i) {
      var chosen = ex.ans.l[String(i)];
      if (chosen !== it.answer) {
        wrong.push({ kind: t('exam.skill.listening'), q: it.q, chosen: chosen, right: it.answer, options: it.options, explain: it.explain });
      }
    });

    var review = wrong.length
      ? '<section class="card"><h2>' + esc(t('exam.reviewTitle')) + '</h2>' +
        wrong.map(function (w) {
          return '<div class="exam-wrong">' +
            '<p class="exam-q-text"><span class="chip plain">' + esc(w.kind) + '</span> ' + esc(w.q) + '</p>' +
            '<p class="ex-hint">' + esc(t('exam.yourAnswer')) + ': ' +
              (w.chosen == null ? esc(t('exam.noAnswer')) : esc(w.options[w.chosen])) + '</p>' +
            '<p class="exam-right"><b>' + esc(t('exam.correctAnswer')) + ':</b> ' + esc(w.options[w.right]) + '</p>' +
            (w.explain ? '<p class="ex-hint">' + esc(w.explain) + '</p>' : '') +
          '</div>';
        }).join('') + '</section>'
      : '';

    var models = '<section class="card"><h2>' + esc(t('exam.model')) + '</h2>' +
      lv.writing.tasks.map(function (tk) {
        return '<div class="exam-model"><p class="exam-q-text">' + esc(tk.title) + ' · ' + esc(t('exam.skill.writing')) + '</p>' +
          '<p class="exam-model-text">' + say(tk.model) + ' ' + esc(tk.model) + '</p></div>';
      }).join('') +
      lv.speaking.tasks.map(function (tk) {
        return '<div class="exam-model"><p class="exam-q-text">' + esc(tk.title) + ' · ' + esc(t('exam.skill.speaking')) + '</p>' +
          '<p class="exam-model-text">' + say(tk.model) + ' ' + esc(tk.model) + '</p></div>';
      }).join('') + '</section>';

    examShell(
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<span class="eyebrow">' + esc(t('exam.resultsTitle')) + '</span>' +
        '<h1>' + esc(lv.title) + '</h1>' +
        '<p class="lead">' + esc(t('exam.resultsSub')) + '</p>' +
      '</div></header>' +
      '<section class="card"><div class="wtable-wrap"><table class="wtable exam-report"><thead><tr>' +
        '<th>' + esc(t('exam.skillLabel')) + '</th><th>' + esc(t('exam.scoreLabel')) + '</th><th></th><th>' + esc(t('exam.levelLabel')) + '</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="ex-hint" style="margin-top:.8rem">' + esc(COURSE.exam.disclaimer) + '</p></section>' +
      review + models +
      '<div class="actions exam-nav">' +
        '<button class="btn primary" id="ex-retry">' + esc(t('exam.retry')) + '</button>' +
        '<a class="btn ghost" href="#/eksamen">' + esc(t('exam.back')) + '</a>' +
      '</div>'
    );

    document.getElementById('ex-retry').addEventListener('click', function () {
      var lv2 = ex.lv;
      startExamSession(lv2);
    });

    if (!ex.saved) {
      ex.saved = true;
      var xp = (sum.reading.correct + sum.listening.correct) * 10 + (sum.writing.correct + sum.speaking.correct) * 2;
      state.exams[lv.id] = {
        at: Date.now(),
        reading: sum.reading,
        listening: sum.listening,
        writing: sum.writing,
        speaking: sum.speaking
      };
      addXp(xp);
      markDay();
      save();
      refreshHud();
      var card = app.querySelector('.exam-report');
      if (card) card.insertAdjacentHTML('afterend',
        '<p class="ex-hint">' + esc(t('exam.saved', { n: xp })) + '</p>');
    }
  }

  function renderExamPart() {
    if (!ex) { renderExam(); return; }
    if (ex.part === 'reading') renderExamReading();
    else if (ex.part === 'listening') renderExamListening();
    else if (ex.part === 'writing') renderExamWriting();
    else if (ex.part === 'wcheck') renderExamCheck('writing', 'speaking', 'exam.toSpeaking');
    else if (ex.part === 'speaking') renderExamSpeaking();
    else if (ex.part === 'scheck') renderExamCheck('speaking', 'result', 'exam.seeReport');
    else renderExamResults();
  }

  function startExamSession(lv) {
    clearExamTimer();
    ex = {
      lv: lv,
      part: 'reading',
      ti: 0,
      li: 0,
      wi: 0,
      si: 0,
      remaining: 0,
      note: '',
      ans: { r: {}, l: {} },
      txt: {},
      checks: { writing: {}, speaking: {} },
      saved: false
    };
    if (location.hash !== '#/eksamen/' + lv.id) {
      location.hash = '#/eksamen/' + lv.id;
      return;
    }
    goPart('reading');
  }

  function examBestChips(id) {
    var r = state.exams[id];
    if (!r) return '';
    var order = [['reading', 'R'], ['listening', 'L'], ['writing', 'W'], ['speaking', 'M']];
    return '<div class="exam-best">' + order.map(function (p) {
      var s = r[p[0]];
      if (!s) return '';
      return '<span class="chip">' + p[1] + ' ' + esc(levelText(EXAMS.find(function (e) { return e.id === id; }).level, s.level)) + '</span>';
    }).join('') + '</div>';
  }

  function renderExam() {
    clearExamTimer();
    ex = null;
    app.innerHTML =
      '<section class="fun-hero exam-hero">' +
      '  <div class="fun-hero-text">' +
      '    <span class="eyebrow">' + esc(t('exam.eyebrow')) + '</span>' +
      '    <h1>' + esc(t('exam.title')) + '</h1>' +
      '    <p>' + esc(COURSE.exam.intro) + '</p>' +
      '    <div class="hero-actions">' +
      '      <a class="btn primary" href="#/eksamen/a1">' + esc(t('exam.startA1')) + '</a>' +
      '    </div>' +
      '  </div>' +
      '  <aside class="fun-hero-card">' +
      '    <div><h3>' + esc(t('exam.howtoTitle')) + '</h3>' +
      '      <ul class="exam-howto">' + COURSE.exam.howto.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></div>' +
      '  </aside>' +
      '</section>' +
      '<p class="exam-note">ℹ️ ' + esc(COURSE.exam.disclaimer) + '</p>' +
      '<h2 class="section-title">' + esc(t('exam.levelsTitle')) + ' <span>' + esc(t('exam.levelsSub')) + '</span></h2>' +
      '<div class="exam-levels">' + EXAMS.map(function (lv) {
        return '<a class="exam-card" href="#/eksamen/' + lv.id + '">' +
          '<div class="exam-card-head"><span class="exam-level">' + esc(lv.level) + '</span>' +
          '<span class="chip plain">' + esc(t('exam.totalTime', { n: examMinutes(lv) })) + '</span></div>' +
          '<h3>' + esc(lv.title) + '</h3>' +
          '<p>' + esc(lv.blurb) + '</p>' +
          '<div class="exam-card-foot">' +
            '<span class="chip plain">' + esc(t('exam.questions', { n: readingTotal(lv) })) + '</span>' +
            '<span class="chip plain">' + esc(t('exam.audio', { n: lv.listening.items.length })) + '</span>' +
            '<span class="chip plain">' + esc(t('exam.tasks', { n: lv.writing.tasks.length + lv.speaking.tasks.length })) + '</span>' +
          '</div>' +
          examBestChips(lv.id) +
          '<span class="go">' + esc(t('exam.start')) + ' →</span>' +
        '</a>';
      }).join('') + '</div>';
  }

  function renderExamLevel(id) {
    var lv = examById(id);
    if (!lv) { renderExam(); return; }
    if (ex && ex.lv.id === id) { renderExamPart(); return; }
    clearExamTimer();
    app.innerHTML =
      '<div class="crumbs"><a href="#/eksamen">' + esc(t('exam.crumb')) + '</a> <span>›</span> <span>' + esc(lv.title) + '</span></div>' +
      '<header class="lesson-head"><div class="lesson-copy">' +
        '<div class="kicker"><span class="chip">' + esc(lv.level) + '</span></div>' +
        '<h1>' + esc(lv.title) + '</h1>' +
        '<p class="lead">' + esc(lv.blurb) + '</p>' +
        '<p class="ex-hint" style="margin-top:.6rem">' + esc(COURSE.exam.intro) + '</p>' +
      '</div></header>' +
      '<section class="card"><h2>' + esc(t('exam.briefing')) + '</h2>' +
        '<div class="exam-plan">' +
          '<div class="exam-plan-row"><b>' + esc(t('exam.part.reading')) + '</b><span>' + esc(t('exam.readMinutes', { n: lv.reading.minutes })) + '</span></div>' +
          '<div class="exam-plan-row"><b>' + esc(t('exam.part.listening')) + '</b><span>' + esc(t('exam.listenMinutes', { n: lv.listening.minutes })) + '</span></div>' +
          '<div class="exam-plan-row"><b>' + esc(t('exam.part.writing')) + '</b><span>' + esc(t('exam.writeMinutes', { n: lv.writing.minutes })) + '</span></div>' +
          '<div class="exam-plan-row"><b>' + esc(t('exam.part.speaking')) + '</b><span>' + esc(t('exam.speakMinutes', { n: lv.speaking.minutes })) + '</span></div>' +
        '</div>' +
        '<p class="ex-hint" style="margin-top:.8rem">' + esc(t('exam.note')) + '</p>' +
        '<div class="actions" style="margin-top:1rem">' +
          '<button class="btn primary" id="ex-start">' + esc(t('exam.startNow')) + '</button>' +
          '<a class="btn ghost" href="#/eksamen">' + esc(t('exam.back')) + '</a>' +
        '</div>' +
      '</section>';
    document.getElementById('ex-start').addEventListener('click', function () { startExamSession(lv); });
  }



  function route() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var parts = raw.split('/');
    var name = parts[0] || '';
    var arg = parts[1] || '';

    if (window.TTS) window.TTS.stop();
    pronStopRecognition();
    sprintStop();
    kortStop();
    snakkStop();
    if (window.__robinson3d) { try { window.__robinson3d(); } catch (e) { /* ya destruido */ } window.__robinson3d = null; }
    if (wordle) wordle.active = false;
    if (memoryGame) { memoryStop(); memoryGame.active = false; }
    clearExamTimer();
    window.scrollTo({ top: 0, behavior: 'auto' });

    var active = (name === 'curso' || name === 'lecciones' || name === 'leksjon' || name === 'a0' || name === 'gramatica') ? 'curso'
      : (name === 'practicar' || name === 'frases' || name === 'repaso' || name === 'pronunciacion' || name === 'snakk' || name === 'juegos' || name === 'trener') ? 'practicar'
        : (name === 'vocabulario' || name === 'kjerneord' || name === 'verbos' || name === 'flashcards' || name === 'kort' || name === 'kroppen' || name === 'coloquial') ? 'vocabulario'
          : (name === 'inmersion' || name === 'historien' || name === 'robinson' || name === 'samtaler' || name === 'samtale' || name === 'meldinger' || name === 'melding' || name === 'tull') ? 'inmersion'
            : (name === 'examen' || name === 'eksamen' || name === 'nivel' || name === 'progreso') ? 'examen'
              : (name === 'app' || name === 'panel') ? '' : 'home';
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.classList.toggle('active', a.dataset.route === active);
    });
    var activeLink = document.querySelector('.nav a.active');
    if (activeLink && activeLink.scrollIntoView) {
      activeLink.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    var moreToggle = document.querySelector('.nav-more-toggle');
    if (moreToggle) {
      moreToggle.classList.toggle('active', ['a0', 'body', 'fun', 'exam', 'colloquial', 'review', 'games', 'verbos', 'flashcards', 'pron', 'kort', 'snakk', 'frases', 'robinson'].indexOf(active) > -1);
    }
    var navMoreMenu = document.querySelector('.nav-more-menu');
    if (navMoreMenu) {
      navMoreMenu.hidden = true;
      if (moreToggle) moreToggle.setAttribute('aria-expanded', 'false');
    }

    if (name === 'curso' || name === 'practicar' || name === 'vocabulario' || name === 'inmersion' || name === 'examen') {
      renderHub(name);
    } else if (name === 'panel') {
      renderDashboard();
    } else if (name === 'leksjon') {
      var lesson = LESSONS.find(function (l) { return l.id === arg; });
      renderLesson(lesson || LESSONS[0]);
    } else if (name === 'lecciones') {
      renderLessons(arg);
    } else if (name === 'kjerneord') {
      if (arg) renderCorePack(arg);
      else renderCore();
    } else if (name === 'samtaler') {
      renderDialogues();
    } else if (name === 'app') {
      renderApp();
    } else if (name === 'progreso') {
      renderProgress();
    } else if (name === 'nivel') {
      renderLevelTest();
    } else if (name === 'trener') {
      renderTrainer(arg);
    } else if (name === 'kroppen') {
      renderBody();
    } else if (name === 'meldinger') {
      renderChats();
    } else if (name === 'melding') {
      var chat = CHATS.find(function (c) { return c.id === arg; });
      if (chat) renderChat(chat);
      else renderChats();
    } else if (name === 'samtale') {
      var dialogue = DIALOGUES.find(function (d) { return d.id === arg; });
      if (dialogue) renderDialogue(dialogue);
      else renderDialogues();
    } else if (name === 'juegos') {
      if (arg === 'hukommelse') renderMemory('easy');
      else if (arg === 'kryssord') renderCrossword();
      else if (arg === 'sprint') {
        if (parts[2]) renderSprintGame(parts[2]);
        else renderSprintHub();
      }
      else renderGames();
    } else if (name === 'gramatica') {
      if (arg === 'practica' || arg === 'reto') renderGrammarPractice(arg);
      else if (arg) renderGrammarTopic(grammarTopic(arg));
      else renderGrammar();
    } else if (name === 'verbos') {
      if (arg === 'alle') renderVerbosAll();
      else if (arg) renderVerbPack(arg);
      else renderVerbos();
    } else if (name === 'flashcards') {
      if (arg) renderFlashcardsPack(arg);
      else renderFlashcards();
    } else if (name === 'kort') {
      if (arg === 'mis') renderKortCards();
      else renderKort();
    } else if (name === 'snakk') {
      if (arg) renderSnakkScenario(arg);
      else renderSnakkHub();
    } else if (name === 'frases') {
      if (arg === 'diario') renderDailyPhrases();
      else renderFrases();
    } else if (name === 'pronunciacion') {
      renderPronunciation();
    } else if (name === 'a0') {
      renderA0();
    } else if (name === 'historien') {
      if (arg) renderStory(storyById(arg));
      else renderStories();
    } else if (name === 'robinson') {
      if (arg) renderRobinsonChapter(robinsonById(arg));
      else renderRobinson();
    } else if (name === 'privacidad') {
      renderPrivacy();
    } else if (name === 'coloquial') {
      renderColoquial();
    } else if (name === 'tull') {
      renderFun(arg);
    } else if (name === 'eksamen') {
      if (arg) renderExamLevel(arg);
      else renderExam();
    } else if (name === 'repaso') {
      renderReview();
    } else if (name === 'empieza') {
      guideReset();
      renderGuidedStart();
    } else {
      renderHome();
    }

    localizeOrg(app);
    localizeOrg(document.querySelector('.nav'));
    refreshHud();
  }

  /* =======================================================
     Eventos globales
     ======================================================= */

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-sprint-sound]')) {
      e.preventDefault();
      sprintToggleSound();
      return;
    }
    if (e.target.closest('[data-skip]')) {
      e.preventDefault();
      app.focus();
      app.scrollIntoView({ block: 'start' });
      return;
    }
    var b = e.target.closest('[data-say]');
    if (b && window.TTS) {
      e.preventDefault();
      window.TTS.speak(b.getAttribute('data-say'));
    }
    var seqBtn = e.target.closest('[data-say-seq]');
    if (seqBtn && window.TTS) {
      e.preventDefault();
      window.TTS.speakSequence(seqBtn.getAttribute('data-say-seq').split('|||'));
      return;
    }
    var verbKnow = e.target.closest('[data-verb-know]');
    if (verbKnow) {
      var verbId = verbKnow.getAttribute('data-verb-know');
      if (state.verbos.known[verbId]) delete state.verbos.known[verbId];
      else state.verbos.known[verbId] = true;
      save();
      paintVerbos();
      return;
    }
    if (e.target.closest('#wordle-share')) {
      wordleShare();
      return;
    }
    if (e.target.closest('#wordle-new')) {
      renderDagensOrd('practice');
      return;
    }
    if (e.target.closest('#memory-new')) {
      renderMemory(memoryGame ? memoryGame.level : 'easy');
      return;
    }
    var install = e.target.closest('[data-install]');
    if (install) {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function () {
        deferredInstallPrompt = null;
        refreshInstallUI();
      });
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!wordle || !wordle.active) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      wordlePress('enter');
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      wordlePress('delete');
      return;
    }
    var k = String(e.key).toLowerCase();
    if (/^[a-zæøå]$/.test(k)) {
      e.preventDefault();
      wordlePress(k);
    }
  });

  /* ---------------- submenú del menú principal ---------------- */

  var navMoreToggle = document.querySelector('.nav-more-toggle');
  var navMoreMenu = document.querySelector('.nav-more-menu');
  if (navMoreToggle && navMoreMenu) {
    navMoreToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = navMoreToggle.getAttribute('aria-expanded') !== 'true';
      navMoreToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navMoreMenu.hidden = !open;
    });
    navMoreMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navMoreMenu.hidden = true;
        navMoreToggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest('.nav-more')) return;
      navMoreMenu.hidden = true;
      navMoreToggle.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        navMoreMenu.hidden = true;
        navMoreToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------------- velocidad del audio ---------------- */

  var speedSel = document.getElementById('speed');
  if (speedSel && window.TTS) {
    speedSel.value = String(window.TTS.getRate());
    speedSel.addEventListener('change', function () {
      window.TTS.setRate(parseFloat(speedSel.value));
      speedSel.blur();
    });
  }

  initTheme();
  initKeyboard();
  window.addEventListener('hashchange', route);
  route();
})();
