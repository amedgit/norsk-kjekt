#!/usr/bin/env node
/* Comprueba que todo el contenido en español de data.js tiene traducción en
   los mapas de idiomas (content-en.js, content-fa.js, …). El noruego no se
   traduce y se detecta automáticamente.

   Uso: node tools/check-i18n.mjs
   Sale con código 1 si falta alguna traducción. */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(readFileSync(join(root, 'assets/js/data.js'), 'utf8'), context);
for (const f of ['daily-phrases-1.js', 'daily-phrases-2.js', 'daily-phrases-3.js', 'daily-phrases-4.js']) {
  vm.runInContext(readFileSync(join(root, 'assets/js', f), 'utf8'), context);
}

/* [nombre legible, fichero, variable global] */
const LANGS = [
  ['inglesa', 'content-en.js', 'EN_STRINGS'],
  ['persa (فارسی)', 'content-fa.js', 'FA_STRINGS'],
];

const C = context.window.COURSE;
const DAILY = context.window.DAILY_PHRASES || {};

const items = [];
const add = (path, s) => { if (typeof s === 'string' && s.trim()) items.push({ path, s }); };

for (const l of C.lessons) {
  add(`lesson:${l.id}.imageAlt`, l.imageAlt);
  add(`lesson:${l.id}.subtitle`, l.subtitle);
  l.goals.forEach((x, i) => add(`lesson:${l.id}.goals[${i}]`, x));
  l.text.forEach((p, i) => add(`lesson:${l.id}.text[${i}].es`, p.es));
  l.vocab.forEach((v, i) => {
    add(`lesson:${l.id}.vocab[${i}].es`, v.es);
    add(`lesson:${l.id}.vocab[${i}].note`, v.note);
  });
  l.phrases.forEach((p, i) => add(`lesson:${l.id}.phrases[${i}].es`, p.es));
  add(`lesson:${l.id}.tip`, l.tip);
  if (l.grammar) {
    add(`lesson:${l.id}.grammar.title`, l.grammar.title);
    l.grammar.points.forEach((x, i) => add(`lesson:${l.id}.grammar.points[${i}]`, x));
    l.grammar.examples.forEach((x, i) => add(`lesson:${l.id}.grammar.examples[${i}].es`, x.es));
  }
  l.exercises.forEach((e, i) => {
    const p = `lesson:${l.id}.ex[${i}]`;
    add(p + '.prompt', e.prompt);
    e.options?.forEach((o, j) => add(p + `.options[${j}]`, o));
    e.pairs?.forEach((q, j) => add(p + `.pairs[${j}].b`, q.b));
    add(p + '.explain', e.explain);
    add(p + '.es', e.es);
    add(p + '.hint', e.hint);
  });
}

for (const [cat, rows] of Object.entries(DAILY)) {
  rows.forEach((row, i) => add(`daily:${cat}.${i}`, row[1]));
}

C.colloquial.forEach((c, i) => {
  const p = `col[${i}]`;
  add(p + '.literal', c.literal);
  add(p + '.meaning', c.meaning);
  add(p + '.tip', c.tip);
  c.example.forEach((e, j) => add(p + `.example[${j}].es`, e.es));
});

(C.dialogues || []).forEach((d) => {
  const p = `dlg:${d.id}`;
  add(p + '.imageAlt', d.imageAlt);
  add(p + '.subtitle', d.subtitle);
  add(p + '.intro', d.intro);
  add(p + '.tip', d.tip);
  d.lines.forEach((l, j) => add(p + `.lines[${j}].es`, l.es));
  d.vocab.forEach((v, j) => add(p + `.vocab[${j}].es`, v.es));
  d.phrases.forEach((ph, j) => add(p + `.phrases[${j}].es`, ph.es));
  d.exercises.forEach((e, j) => {
    const q = `${p}.ex[${j}]`;
    add(q + '.prompt', e.prompt);
    e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
    e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
    add(q + '.explain', e.explain);
    add(q + '.es', e.es);
    add(q + '.hint', e.hint);
  });
});

(C.chats || []).forEach((c) => {
  const p = `chat:${c.id}`;
  add(p + '.subtitle', c.subtitle);
  add(p + '.intro', c.intro);
  add(p + '.tip', c.tip);
  c.messages.forEach((m, j) => add(p + `.messages[${j}].es`, m.es));
  c.glossary.forEach((g, j) => add(p + `.glossary[${j}].es`, g.es));
});
(C.core ? C.core.packs : []).forEach((p, j) => {
  add(`core.packs[${j}].title`, p.title);
  add(`core.packs[${j}].subtitle`, p.subtitle);
  (p.words || []).forEach((w, k) => add(`core.packs[${j}].words[${k}].es`, w.es));
});

(C.body ? [C.body] : []).forEach((b) => {
  b.parts.forEach((x, j) => add(`body.parts[${j}].es`, x.es));
  b.phrases.forEach((x, j) => add(`body.phrases[${j}].es`, x.es));
  b.sensations.forEach((x, j) => add(`body.sensations[${j}].es`, x.es));
  b.intensities.forEach((x, j) => add(`body.intensities[${j}].es`, x.es));
  b.durations.forEach((x, j) => add(`body.durations[${j}].es`, x.es));
  b.scenarios.forEach((sc, j) => {
    add(`body.scenarios[${j}].intro`, sc.intro);
    sc.lines.forEach((l, k) => add(`body.scenarios[${j}].lines[${k}].es`, l.es));
  });
  add('body.tip', b.tip);
  b.exercises.forEach((e, j) => {
    const q = `body.ex[${j}]`;
    add(q + '.prompt', e.prompt);
    e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
    e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
    add(q + '.explain', e.explain);
    add(q + '.es', e.es);
  });
});

(C.stories ? C.stories.chapters : []).forEach((ch) => {
  if (ch.soon) return;
  const p = `story:${ch.id}`;
  add(p + '.subtitle', ch.subtitle);
  add(p + '.intro', ch.intro);
  ch.paragraphs.forEach((x, j) => add(p + `.p[${j}].es`, x.es));
  ch.vocab.forEach((v, j) => add(p + `.vocab[${j}].es`, v.es));
  add(p + '.grammar.title', ch.grammar.title);
  add(p + '.grammar.es', ch.grammar.es);
  ch.grammar.examples.forEach((g, j) => add(p + `.grammar.examples[${j}].es`, g.es));
  ch.exercises.forEach((e, j) => {
    const q = `${p}.ex[${j}]`;
    add(q + '.prompt', e.prompt);
    e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
    e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
    add(q + '.explain', e.explain);
    add(q + '.es', e.es);
    add(q + '.hint', e.hint);
  });
});

if (C.robinson) {
  C.robinson.chapters.forEach((ch) => {
    if (ch.soon) return;
    const p = `robinson:${ch.id}`;
    add(p + '.subtitle', ch.subtitle);
    add(p + '.intro', ch.intro);
    ch.paragraphs.forEach((x, j) => add(p + `.p[${j}].es`, x.es));
    ch.paragraphs.forEach((x, j) => add(p + `.p[${j}].alt`, x.imageAlt));
    ch.vocab.forEach((v, j) => add(p + `.vocab[${j}].es`, v.es));
    add(p + '.grammar.title', ch.grammar.title);
    add(p + '.grammar.es', ch.grammar.es);
    ch.grammar.examples.forEach((g, j) => add(p + `.grammar.examples[${j}].es`, g.es));
    add(p + '.scene.title', ch.scene.title);
    add(p + '.scene.intro', ch.scene.intro);
    ch.scene.hotspots.forEach((h, j) => add(p + `.scene.hotspots[${j}].es`, h.es));
    ch.exercises.forEach((e, j) => {
      const q = `${p}.ex[${j}]`;
      add(q + '.prompt', e.prompt);
      e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
      e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
      add(q + '.explain', e.explain);
      add(q + '.es', e.es);
      add(q + '.hint', e.hint);
    });
  });
}

if (C.verbos) {
  C.verbos.items.forEach((v, i) => {
    add(`verbos.items[${i}].es`, v.es);
    add(`verbos.items[${i}].exampleEs`, v.exampleEs);
  });
}

if (C.grammar) {
  C.grammar.topics.forEach((t, i) => {
    const p = `grammar:${t.id}`;
    add(p + '.title', t.title);
    add(p + '.subtitle', t.subtitle);
    add(p + '.intro', t.intro);
    t.notes.forEach((n, j) => add(p + `.notes[${j}]`, n));
    t.examples.forEach((e, j) => add(p + `.examples[${j}].es`, e.es));
    add(p + '.mistake.why', t.mistake.why);
    t.exercises.forEach((e, j) => {
      const q = `${p}.ex[${j}]`;
      add(q + '.prompt', e.prompt);
      e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
      e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
      add(q + '.explain', e.explain);
      add(q + '.es', e.es);
      add(q + '.hint', e.hint);
    });
  });
}

if (C.a0) {
  add('a0.subtitle', C.a0.subtitle);
  add('a0.intro', C.a0.intro);
  C.a0.language.forEach((x, i) => {
    add(`a0.language[${i}].title`, x.title);
    add(`a0.language[${i}].text`, x.text);
  });
  C.a0.alphabet.forEach((x, i) => add(`a0.alphabet[${i}].es`, x.es));
  C.a0.vowels.forEach((v, i) => {
    add(`a0.vowels[${i}].sound`, v.sound);
    add(`a0.vowels[${i}].exampleEs`, v.exampleEs);
    add(`a0.vowels[${i}].note`, v.note);
  });
  C.a0.pairs.forEach((p, i) => {
    add(`a0.pairs[${i}].longEs`, p.longEs);
    add(`a0.pairs[${i}].shortEs`, p.shortEs);
    add(`a0.pairs[${i}].note`, p.note);
  });
  C.a0.consonants.forEach((c, i) => {
    add(`a0.consonants[${i}].text`, c.text);
    c.examples.forEach((e, j) => add(`a0.consonants[${i}].examples[${j}].es`, e.es));
  });
  C.a0.phrases.forEach((p, i) => add(`a0.phrases[${i}].es`, p.es));
  C.a0.exercises.forEach((e, i) => {
    const q = `a0.ex[${i}]`;
    add(q + '.prompt', e.prompt);
    e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
    e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
    add(q + '.explain', e.explain);
    add(q + '.es', e.es);
    add(q + '.hint', e.hint);
  });
}

add('fun.intro', C.fun.intro);
C.fun.packs.forEach((p) => {
  const pp = `pack:${p.id}`;
  add(pp + '.title', p.title);
  add(pp + '.subtitle', p.subtitle);
  add(pp + '.intro', p.intro);
  p.exercises.forEach((e, j) => {
    const q = `${pp}.ex[${j}]`;
    add(q + '.prompt', e.prompt);
    e.options?.forEach((o, k) => add(q + `.options[${k}]`, o));
    e.pairs?.forEach((q2, k) => add(q + `.pairs[${k}].b`, q2.b));
    add(q + '.explain', e.explain);
    add(q + '.es', e.es);
    add(q + '.hint', e.hint);
  });
});

C.wordbank.forEach((w, i) => {
  add(`wb[${i}].es`, w.es);
  add(`wb[${i}].note`, w.note);
});
C.verbs.forEach((v, i) => add(`verb[${i}].es`, v.es));

/* simulacro de examen: solo lo que no es bokmål se traduce */
if (C.exam) {
  add('exam.intro', C.exam.intro);
  add('exam.disclaimer', C.exam.disclaimer);
  C.exam.howto.forEach((x, i) => add(`exam.howto[${i}]`, x));
  C.exam.levels.forEach((lv) => {
    add(`exam.${lv.id}.title`, lv.title);
    add(`exam.${lv.id}.blurb`, lv.blurb);
    lv.reading.texts.forEach((tx, ti) => {
      tx.questions.forEach((q, qi) => add(`exam.${lv.id}.read[${ti}].q[${qi}].explain`, q.explain));
    });
    lv.listening.items.forEach((it, ii) => add(`exam.${lv.id}.listen[${ii}].explain`, it.explain));
    lv.writing.tasks.forEach((tk, ki) => tk.checklist.forEach((c, ci) => add(`exam.${lv.id}.write[${ki}].check[${ci}]`, c)));
    lv.speaking.tasks.forEach((tk, ki) => tk.checklist.forEach((c, ci) => add(`exam.${lv.id}.speak[${ki}].check[${ci}]`, c)));
  });
}

/* Cadenas noruegas: nunca deben traducirse. Si una opción es exactamente una
   de estas, se deja intacta (p. ej. «kaffe», «flink», «Jeg heter Alex»). */
const NO = new Set();
const addNo = (s) => { if (typeof s === 'string' && s.trim()) NO.add(s); };
const addExerciseNo = (e) => {
  ['sentence', 'text', 'source', 'correct', 'audio'].forEach((k) => addNo(e[k]));
  ['answers', 'bank', 'words'].forEach((k) => (e[k] || []).forEach(addNo));
  e.pairs?.forEach((p) => addNo(p.a));
};
for (const l of C.lessons) {
  addNo(l.title);
  l.text.forEach((p) => addNo(p.no));
  l.vocab.forEach((v) => addNo(v.no));
  l.phrases.forEach((p) => addNo(p.no));
  l.grammar?.examples.forEach((e) => addNo(e.no));
  l.exercises.forEach(addExerciseNo);
}
for (const c of C.colloquial) {
  addNo(c.term);
  c.example.forEach((e) => { addNo(e.no); addNo(e.who); });
}
for (const d of C.dialogues || []) {
  d.lines.forEach((l) => addNo(l.no));
  d.vocab.forEach((v) => addNo(v.no));
  d.phrases.forEach((p) => addNo(p.no));
  d.exercises.forEach(addExerciseNo);
}
if (C.core) {
  C.core.packs.forEach((p) => {
    (p.words || []).forEach((w) => {
      addNo(w.no);
      if (w.forms) addNo(w.forms);
    });
  });
}
if (C.body) {
  C.body.parts.forEach((p) => { addNo(p.no); addNo(p.def); });
  C.body.phrases.forEach((p) => addNo(p.no));
  C.body.scenarios.forEach((sc) => {
    sc.lines.forEach((l) => { addNo(l.no); addNo(l.who); });
  });
  C.body.exercises.forEach(addExerciseNo);
}
if (C.stories) {
  C.stories.chapters.forEach((ch) => {
    if (ch.soon) return;
    ch.paragraphs.forEach((p) => addNo(p.no));
    ch.vocab.forEach((v) => {
      addNo(v.no);
      if (v.forms) addNo(v.forms);
    });
    ch.grammar.examples.forEach((g) => addNo(g.no));
    ch.exercises.forEach(addExerciseNo);
  });
}
if (C.verbos) {
  C.verbos.items.forEach((v) => {
    addNo(v.inf);
    addNo(v.present);
    addNo(v.past);
    addNo(v.perfect);
    addNo(v.imperative);
    addNo(v.example);
  });
}
if (C.grammar) {
  C.grammar.topics.forEach((t) => {
    t.examples.forEach((e) => addNo(e.no));
    addNo(t.mistake.right);
    addNo(t.mistake.wrong);
    t.exercises.forEach(addExerciseNo);
  });
}
if (C.a0) {
  C.a0.alphabet.forEach((x) => addNo(x.word));
  C.a0.vowels.forEach((v) => addNo(v.example));
  C.a0.pairs.forEach((p) => { addNo(p.long); addNo(p.short); });
  C.a0.consonants.forEach((c) => c.examples.forEach((e) => addNo(e.no)));
  C.a0.phrases.forEach((p) => addNo(p.no));
  C.a0.exercises.forEach(addExerciseNo);
}
for (const c of C.chats || []) {
  c.people.forEach((p) => addNo(p.name));
  c.messages.forEach((m) => addNo(m.no));
  c.glossary.forEach((g) => addNo(g.no));
}
for (const p of C.fun.packs) {
  addNo(p.level);
  p.exercises.forEach(addExerciseNo);
}
for (const w of C.wordbank) addNo(w.no);
for (const v of C.verbs) {
  addNo(v.inf);
  addNo(v.present);
  addNo(v.past);
  addNo(v.perfect);
}

const byString = new Map();
for (const it of items) {
  if (!byString.has(it.s)) byString.set(it.s, []);
  byString.get(it.s).push(it.path);
}

const translatable = [];
for (const [s, paths] of byString) {
  const onlyOptions = paths.every((p) => p.includes('.options['));
  if (onlyOptions && NO.has(s)) continue;
  translatable.push(s);
}

console.log('Cadenas únicas traducibles :', translatable.length, '\n');

let failed = false;

for (const [label, file, globalName, scope] of LANGS) {
  let MAP = {};
  try {
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(readFileSync(join(root, 'assets/js', file), 'utf8'), ctx);
    MAP = ctx.window[globalName] || {};
  } catch (e) {
    console.error(`✗ ${file}: no se puede leer (${e.message})`);
    failed = true;
    continue;
  }

  const target = scope ? translatable.filter((s) => byString.get(s).some((p) => scope(p))) : translatable;
  const missing = target.filter((s) => !(s in MAP));
  const unused = Object.keys(MAP).filter((s) => !byString.has(s));
  const empty = Object.entries(MAP).filter(([, v]) => !String(v || '').trim());
  const identical = target.filter((s) => MAP[s] === s && !NO.has(s));

  console.log(`── ${label} (${file})`);
  console.log('  Traducciones en el mapa    :', Object.keys(MAP).length);
  console.log('  Cadenas exigidas           :', target.length);
  console.log('  Sin traducir               :', missing.length);
  if (unused.length) console.log('  Traducciones sin uso       :', unused.length);
  if (empty.length) console.log('  Traducciones vacías        :', empty.length);
  if (identical.length) {
    console.log('  Idénticas al español (revisar) :', identical.length);
    identical.slice(0, 5).forEach((s) => console.log('    ·', JSON.stringify(s)));
  }

  if (missing.length) {
    failed = true;
    console.error(`\n  Faltan traducciones ${label}. Añádelas a assets/js/${file}:`);
    (process.env.ALL === '1' ? missing : missing.slice(0, 30)).forEach((s) => console.error('    ' + JSON.stringify(s) + '  // ' + byString.get(s).slice(0, 2).join(' | ')));
    if (process.env.ALL !== '1' && missing.length > 30) console.error(`    … y ${missing.length - 30} más`);
  }
  if (empty.length) {
    failed = true;
    console.error(`\n  Hay traducciones vacías en assets/js/${file}.`);
  }
  console.log('');
}

if (failed) process.exit(1);
console.log('OK: todo el contenido está traducido en todos los idiomas.');
