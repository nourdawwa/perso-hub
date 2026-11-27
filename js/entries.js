// Per-type entry access. Views never touch entry fields directly — they go
// through these helpers, so every course kind renders the same way.
// Types: 'verblist' | 'preplist' | 'nounlist' | 'verbpreplist' | 'bookcourse'
// A 'bookcourse' mixes three duck-typed entry kinds in one course file:
//   vocab    — has 'term' (plus optional 'gender'/'plural' for nouns)
//   grammar  — has 'rule'
//   gapfill  — has 'prompt' (drill built from a book exercise + its Lösung)

export function isVerbEntry(e) {
  return 'verb' in e;
}
export function isPrepEntry(e) {
  return 'prep' in e;
}
// Verbs with a fixed preposition ('warten auf + Akk.'): a separate field
// name ('preposition', not 'prep') keeps preplist detection untouched.
export function isVerbPrepEntry(e) {
  return 'preposition' in e;
}
export function isNounEntry(e) {
  return 'noun' in e || ('term' in e && 'gender' in e && e.gender);
}
export function isVocabEntry(e) {
  return 'term' in e;
}
export function isGrammarEntry(e) {
  return 'rule' in e;
}
export function isGapfillEntry(e) {
  return 'prompt' in e;
}

export function articleOf(g) {
  return g === 'm' ? 'der' : g === 'f' ? 'die' : 'das';
}

/** The bare term: infinitive, preposition, pattern, noun, rule or answer. */
export function entryTerm(e) {
  if (isGapfillEntry(e)) return e.answer;
  if (isGrammarEntry(e)) return e.rule;
  if (isVerbPrepEntry(e)) return `${e.verb} ${e.preposition}`;
  if (isVerbEntry(e)) return e.verb;
  if (isPrepEntry(e)) return e.prep;
  if (isNounEntry(e)) return e.noun || e.term;
  return e.term;
}

/** The term as expected in a typed answer: nouns carry their article. */
export function entryTermFull(e) {
  if (isGapfillEntry(e)) return e.answer;
  if (isNounEntry(e)) return `${articleOf(e.gender)} ${e.noun || e.term}`;
  return entryTerm(e);
}

export function entryMeaning(e) {
  if (isGrammarEntry(e)) return e.ruleEn;
  if (isVocabEntry(e)) return e.meaningEn;
  if (isGapfillEntry(e)) return '';
  return e.meaningEn;
}
export function entryExample(e) {
  if (isGapfillEntry(e)) return e.solved || e.prompt;
  return e.example;
}
export function entryExampleEn(e) {
  return e.exampleEn;
}
export function entryPage(e) {
  return e.page;
}

/** Case pattern for verbs and prepositions; null for nouns. */
export function entryCase(e) {
  if (isVerbEntry(e) || isPrepEntry(e)) return e.case;
  return null;
}

/** Gender for nouns (incl. bookcourse vocab nouns); null otherwise. */
export function entryGender(e) {
  if (isNounEntry(e)) return e.gender;
  if (isVocabEntry(e)) return e.gender ?? null;
  return null;
}

export function entryPlural(e) {
  if (isNounEntry(e)) return e.plural || '';
  return '';
}

export function entrySeparable(e) {
  return isVerbEntry(e) ? e.separable : false;
}

/** Wechselpräposition: Akkusativ for motion, Dativ for position. */
export function isWechsel(e) {
  return isPrepEntry(e) && e.case === 'DA';
}

export function courseStats(course) {
  const s = {
    entries: course.entries.length,
    units: course.units.length,
    dative: 0,
    accusative: 0,
    both: 0,
    masc: 0,
    fem: 0,
    neut: 0,
  };
  for (const e of course.entries) {
    const c = entryCase(e);
    if (c === 'D') s.dative++;
    else if (c === 'A') s.accusative++;
    else if (c === 'DA') s.both++;
    const g = entryGender(e);
    if (g === 'm') s.masc++;
    else if (g === 'f') s.fem++;
    else if (g === 'n') s.neut++;
  }
  return s;
}

/** Entries of a unit in study order; all entries when unitId is empty. */
export function unitEntries(course, unitId) {
  if (!unitId) return course.entries;
  const unit = course.units.find((u) => u.id === unitId);
  if (!unit) return course.entries;
  const byId = new Map(course.entries.map((e) => [e.id, e]));
  return unit.entryIds.map((id) => byId.get(id)).filter(Boolean);
}

/** Entries covered by a list of unit ids (deduplicated). */
export function poolForUnits(course, unitIds) {
  const ids = new Set();
  for (const u of course.units) {
    if (unitIds.includes(u.id)) u.entryIds.forEach((id) => ids.add(id));
  }
  return course.entries.filter((e) => ids.has(e.id));
}
