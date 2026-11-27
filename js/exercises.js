// Exercise generation for all course kinds. Everything is derived from the
// course data at runtime, so the course file stays pure data.
//
// Kinds:
//   case    — which case does this verb/preposition take (3 options)
//   gender  — which article fits this noun (der/die/das)
//   de-en   — meaning, multiple choice
//   en-de   — which word fits this meaning, multiple choice
//   cloze   — fill the blank in the example sentence, multiple choice
//   typing  — type the German word (nouns with article), free input
//   gapfill — complete a book exercise sentence (bookcourse only)
//   rule    — which grammar rule does this sentence follow (bookcourse only)

import {
  articleOf,
  entryCase,
  entryGender,
  entryMeaning,
  entryTerm,
  entryTermFull,
  isGapfillEntry,
  isGrammarEntry,
  isNounEntry,
  isPrepEntry,
  isVocabEntry,
  isVerbPrepEntry,
} from './entries.js';

export const KINDS = {
  verblist: ['case', 'de-en', 'en-de', 'typing'],
  preplist: ['case', 'cloze', 'de-en', 'en-de', 'typing'],
  nounlist: ['gender', 'cloze', 'de-en', 'en-de', 'typing'],
  verbpreplist: ['case', 'cloze', 'de-en', 'en-de', 'typing'],
  bookcourse: ['gender', 'cloze', 'de-en', 'en-de', 'typing', 'gapfill', 'rule'],
};

/** Can this kind of question be built for this entry? (bookcourse pools are mixed) */
export function kindApplies(kind, e) {
  switch (kind) {
    case 'gender':
      return entryGender(e) != null;
    case 'case':
      return entryCase(e) != null;
    case 'gapfill':
      return isGapfillEntry(e);
    case 'rule':
      return isGrammarEntry(e);
    case 'cloze': {
      if (isGapfillEntry(e)) return false;
      if (isGrammarEntry(e)) return Boolean(e.example && e.focus);
      if (isVocabEntry(e)) return Boolean(e.example);
      return true;
    }
    case 'de-en':
    case 'en-de':
      return Boolean(entryMeaning(e)) && Boolean(entryTerm(e));
    case 'typing':
      return isVocabEntry(e) || isGapfillEntry(e) || isNounEntry(e);
    default:
      return true;
  }
}

// ---- answer normalization (German-aware) ----

/** Lowercase, trim, collapse spaces, treat ss and ß as equivalent. */
export function normalizeAnswer(s) {
  return s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/ß/g, 'ss');
}

export function checkTyped(input, target) {
  return normalizeAnswer(input) === normalizeAnswer(target);
}

// ---- labels ----

export function caseLabel(c, courseType) {
  if (c === 'D') return 'Dativ';
  if (c === 'A') return 'Akkusativ';
  return courseType === 'preplist' ? 'Dativ oder Akkusativ' : 'Dativ + Akkusativ';
}

// ---- helpers ----

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistractors(pool, excludeId, valueOf, n) {
  const seen = new Set();
  const out = [];
  for (const e of shuffle(pool)) {
    if (e.id === excludeId) continue;
    const v = valueOf(e);
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
    if (out.length === n) break;
  }
  return out;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CLOZE_TOKEN = '%%BLANK%%';

// ---- cloze builders ----

function prepCloze(entry, pool) {
  const re = new RegExp(`(?<![\\p{L}])${escapeRe(entry.prep)}(?![\\p{L}])`, 'giu');
  if (!re.test(entry.example)) return null;
  const clozeSentence = entry.example.replace(re, CLOZE_TOKEN);
  const distractors = pickDistractors(
    pool.filter(isPrepEntry),
    entry.id,
    (e) => e.prep,
    3,
  );
  const options = shuffle([entry.prep, ...distractors]);
  return { clozeSentence, options, answerIndex: options.indexOf(entry.prep) };
}

// Cloze for verb + fixed preposition: blank the preposition. Distractors
// come from the course's other prepositions (never the answer itself),
// padded from a built-in list so small units still get four options.
const COMMON_PREPS = ['an', 'auf', 'aus', 'bei', 'für', 'gegen', 'in', 'mit', 'nach', 'über', 'um', 'von', 'vor', 'zu'];

function verbPrepCloze(entry, pool) {
  const re = new RegExp(`(?<![\\p{L}])${escapeRe(entry.preposition)}(?![\\p{L}])`, 'giu');
  if (!re.test(entry.example)) return null;
  const clozeSentence = entry.example.replace(re, CLOZE_TOKEN);
  const distractors = pickDistractors(
    pool.filter((e) => isVerbPrepEntry(e) && e.preposition !== entry.preposition),
    entry.id,
    (e) => e.preposition,
    3,
  );
  for (const p of COMMON_PREPS) {
    if (distractors.length >= 3) break;
    if (p !== entry.preposition && !distractors.includes(p)) distractors.push(p);
  }
  const options = shuffle([entry.preposition, ...distractors]);
  return { clozeSentence, options, answerIndex: options.indexOf(entry.preposition) };
}

function nounCloze(entry) {
  // the data spec guarantees: nominative article directly before the noun,
  // noun appears exactly once
  const noun = entry.noun || entry.term;
  const re = new RegExp(`(der|die|das)\\s+(${escapeRe(noun)})`, 'i');
  const m = entry.example.match(re);
  if (!m) return null;
  const clozeSentence = entry.example.replace(re, `${CLOZE_TOKEN} ${m[2]}`);
  const answer = m[1].toLowerCase();
  const options = shuffle(['der', 'die', 'das']);
  return { clozeSentence, options, answerIndex: options.indexOf(answer) };
}

/** Grammar cloze: blank the rule's focus word in the example sentence. */
function grammarCloze(entry, pool) {
  const re = new RegExp(`(?<![\\p{L}])${escapeRe(entry.focus)}(?![\\p{L}])`, 'giu');
  if (!re.test(entry.example)) return null;
  const clozeSentence = entry.example.replace(re, CLOZE_TOKEN);
  const others = pool.filter((x) => isGrammarEntry(x) && x.focus !== entry.focus);
  const distractors = pickDistractors(others, entry.id, (x) => x.focus, 3);
  const options = shuffle([entry.focus, ...distractors]);
  return { clozeSentence, options, answerIndex: options.indexOf(entry.focus) };
}

/** Vocab cloze: blank the term itself when it appears verbatim in the example. */
function vocabCloze(entry, pool) {
  const re = new RegExp(`(?<![\\p{L}])${escapeRe(entry.term)}(?![\\p{L}])`, 'iu');
  if (!re.test(entry.example)) return null;
  const clozeSentence = entry.example.replace(re, CLOZE_TOKEN);
  const others = pool.filter((x) => isVocabEntry(x) && x.term !== entry.term);
  const distractors = pickDistractors(others, entry.id, (x) => x.term, 3);
  const options = shuffle([entry.term, ...distractors]);
  return { clozeSentence, options, answerIndex: options.indexOf(entry.term) };
}

// ---- exercise builder ----

export function makeExercise(kind, entry, pool, courseType) {
  if (kind === 'case') {
    const answer = caseLabel(entryCase(entry), courseType);
    const options = shuffle(
      courseType === 'preplist'
        ? ['Dativ', 'Akkusativ', 'Dativ oder Akkusativ']
        : courseType === 'verbpreplist'
          ? ['Dativ', 'Akkusativ']
          : ['Dativ', 'Akkusativ', 'Dativ + Akkusativ'],
    );
    return { kind, entry, options, answerIndex: Math.max(0, options.indexOf(answer)) };
  }

  if (kind === 'gender') {
    const answer = articleOf(entry.gender);
    const options = shuffle(['der', 'die', 'das']);
    return { kind, entry, options, answerIndex: options.indexOf(answer) };
  }

  if (kind === 'de-en') {
    const answer = entryMeaning(entry);
    const distractors = pickDistractors(pool, entry.id, entryMeaning, 3);
    const options = shuffle([answer, ...distractors]);
    return { kind, entry, options, answerIndex: Math.max(0, options.indexOf(answer)) };
  }

  if (kind === 'en-de') {
    const answer = entryTerm(entry);
    const distractors = pickDistractors(pool, entry.id, entryTerm, 3);
    const options = shuffle([answer, ...distractors]);
    return { kind, entry, options, answerIndex: Math.max(0, options.indexOf(answer)) };
  }

  if (kind === 'gapfill') {
    // A drill built from a book exercise: the prompt carries the blank,
    // the answer comes from the book's own answer key.
    let options;
    if (Array.isArray(entry.choices) && entry.choices.length >= 2) {
      options = shuffle(entry.choices);
    } else {
      const distractors = pickDistractors(
        pool.filter((x) => isGapfillEntry(x) && x.answer !== entry.answer),
        entry.id,
        (x) => x.answer,
        3,
      );
      options = shuffle([entry.answer, ...distractors]);
      if (new Set(options).size < 2) {
        // a lone drill in its unit: ask it as a typing question instead
        return { kind: 'typing', entry, options: [], answerIndex: -1, answer: entry.answer };
      }
    }
    return {
      kind,
      entry,
      clozeSentence: entry.prompt.replaceAll('___', CLOZE_TOKEN),
      options,
      answerIndex: Math.max(0, options.indexOf(entry.answer)),
    };
  }

  if (kind === 'rule') {
    // Given the rule's example sentence: which rule is at work here?
    const others = pool.filter((x) => x.id !== entry.id && isGrammarEntry(x));
    const distractors = pickDistractors(others, entry.id, (x) => x.rule, 3);
    const options = shuffle([entry.rule, ...distractors]);
    return { kind, entry, options, answerIndex: Math.max(0, options.indexOf(entry.rule)) };
  }

  if (kind === 'cloze') {
    const built = isVerbPrepEntry(entry)
      ? verbPrepCloze(entry, pool)
      : isPrepEntry(entry)
        ? prepCloze(entry, pool)
        : isGrammarEntry(entry)
          ? grammarCloze(entry, pool)
          : isNounEntry(entry)
            ? nounCloze(entry)
            : vocabCloze(entry, pool);
    if (built) {
      return { kind, entry, ...built };
    }
    // sentence did not fit the pattern: fall back to meaning question
    return makeExercise('de-en', entry, pool, courseType);
  }

  // typing
  return {
    kind: 'typing',
    entry,
    options: [],
    answerIndex: -1,
    answer: isGapfillEntry(entry) ? entry.answer : entryTermFull(entry),
  };
}

/**
 * Build a practice/quiz session.
 * Priority: entries with due errors first, then never-practiced, then the rest.
 * Kind rotates so consecutive questions differ.
 */
export function buildSession(pool, count, dueIds, practiced, courseType) {
  const due = pool.filter((e) => dueIds.has(e.id));
  const fresh = pool.filter((e) => !practiced.has(e.id) && !dueIds.has(e.id));
  const rest = pool.filter((e) => practiced.has(e.id) && !dueIds.has(e.id));

  const ordered = [...shuffle(due), ...shuffle(fresh), ...shuffle(rest)].slice(0, Math.max(1, count));
  const kinds = KINDS[courseType] ?? KINDS.verblist;
  const offset = Math.floor(Math.random() * kinds.length);

  return ordered.map((entry, i) => {
    // mixed pools: only ask what this entry can answer
    const usable = kinds.filter((k) => kindApplies(k, entry));
    const list = usable.length ? usable : kinds;
    return makeExercise(list[(i + offset) % list.length], entry, pool, courseType);
  });
}
