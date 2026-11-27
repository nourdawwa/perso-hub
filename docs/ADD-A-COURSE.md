# German Hub — adding a course

Courses are **pure data files**: the app loads them at runtime, so adding
a course never touches the code.

The workflow: you have a book (PDF or word list), you turn it into a
course JSON, you drop the file in — the course appears on the home page
automatically.

## Where courses live

```
<app folder>/        german-hub/ in the study hub, public/ in the dev sandbox
  courses/
    index.json                      <- the manifest (lists every course)
    verben-dativ-akkusativ.json     <- course 1 (verblist, from a book)
    praepositionen-dat-akk.json     <- course 2 (preplist)
    substantive-artikel.json        <- course 3 (nounlist)
    pdf/
      verben-dativ-akkusativ.pdf    <- the source book of course 1
```

## Adding a course in 3 steps

1. Put the course JSON into the app's `courses/` folder (for example
   `prapositionen.json`).
2. If it comes from a book, put the book PDF into `courses/pdf/`.
3. Add one entry to the `courses` array in `courses/index.json`:

```json
{
  "version": 1,
  "courses": [
    { "id": "verben-dativ-akkusativ", "file": "courses/verben-dativ-akkusativ.json" },
    { "id": "prapositionen", "file": "courses/prapositionen.json" }
  ]
}
```

Reopen the page — the new course card is there. No build, no code change.
(If you host the folder statically anywhere else, the same three files travel
with it.)

## The three course formats

Common wrapper fields for every course type:

```json
{
  "id": "verben-dativ-akkusativ",
  "type": "verblist",
  "title":       { "en": "English title",  "de": "Deutscher Titel" },
  "subtitle":    { "en": "one line",       "de": "eine Zeile" },
  "description": { "en": "2-3 sentences",  "de": "2-3 Sätze" },
  "level": "A2-B1",
  "source": {
    "brand": "MARODEU",
    "book": "Verben und ihre Ergänzungen im Dativ und Akkusativ",
    "pdf": "courses/pdf/verben-dativ-akkusativ.pdf",
    "pdfPages": 7
  },
  "units": [
    { "id": "u1", "title": { "en": "abgeben – anschau…", "de": "…" },
      "entryIds": ["abgeben", "abholen", "…"] }
  ],
  "entries": [ "…type-specific, see below…" ]
}
```

- `type` — the course kind: `verblist`, `preplist` or `nounlist`.
- `units` — how the entries are split into lessons (the order of
  `entryIds` defines study order; units only reference entries by id).
- `source.pdf` is optional. A course without a PDF simply has no Book
  tab and no page deep-links (see courses 2 and 3).
- The app **generates all exercises itself** from these fields: case,
  gender, meaning, cloze and typing questions, flashcards, quizzes.
- Progress (answers, known cards, error log with 1/3/7-day spaced
  repetition, quiz history) is saved per course in the learner's
  browser, keyed by `id`.

### 1. verblist — verbs with case patterns

```json
{
  "id": "abgeben",
  "verb": "abgeben",
  "separable": true,
  "reflexive": false,
  "case": "A",
  "example": "Er gibt das Auto ab.",
  "meaningEn": "to hand in; to drop off",
  "exampleEn": "He drops off the car.",
  "page": 2
}
```

`case` is `"D"` (Dativ only), `"A"` (Akkusativ only) or `"DA"` (both).
`page` is the page in the source PDF; every exercise can deep-link into
the book viewer. Omit it when there is no book.

### 2. preplist — prepositions with case

```json
{
  "id": "an",
  "prep": "an",
  "case": "DA",
  "example": "Ich hänge das Bild an die Wand.",
  "example2": "Das Bild hängt an der Wand.",
  "meaningEn": "on / at / to (surface, edge)",
  "exampleEn": "I hang the picture on the wall.",
  "example2En": "The picture hangs on the wall."
}
```

`case: "DA"` marks a **Wechselpräposition** (Akkusativ for motion,
Dativ for position) — shown with both marks and, ideally, two example
sentences: `example` = motion (Wohin?), `example2` = position (Wo?).
Fixed-case prepositions use `"D"` or `"A"` and omit `example2`.

Cloze rule: the preposition must appear as a standalone word in
`example` — the app blanks it to build fill-in exercises.

### 3. nounlist — nouns with gender

```json
{
  "id": "tisch",
  "noun": "Tisch",
  "gender": "m",
  "plural": "Tische",
  "example": "Der Tisch ist neu.",
  "meaningEn": "table",
  "exampleEn": "The table is new."
}
```

`gender` is `"m"`, `"f"` or `"n"`; `plural` is the dictionary plural
without article (`"-"` if the noun has none).

Cloze rules (the app blanks the article to build fill-in exercises, so
they matter):

- `example` must contain the article **der/die/das** immediately before
  the noun, in the **nominative** case matching the gender.
- The noun appears **exactly once** in the sentence.
- No possessives (mein/kein) or declined articles (den/dem) in front of
  the noun; elsewhere in the sentence they are fine
  ("Der Garten liegt hinter **dem** Haus." works).

## Notes on the included courses

**Course 1 (192 verbs, 12 units of 16)** was converted from the MARODEU
booklet. Corrections made to the printed book during conversion
(everything else is verbatim):

1. `anbieten` and `vermieten` — printed with an Akkusativ-only marker
   but the printed examples use Dativ + Akkusativ; both set to `DA`.
2. The second `vertrauen` row is actually `verzeihen` (its example reads
   "Ich verzeihe dir!") — renamed.
3. `einladen` appears twice in the book — the duplicate was dropped.
4. `überweisen` is printed with the separable-verb scissors; in standard
   German it is inseparable — fixed to `separable: false`.
5. OCR errors in three example sentences repaired (ähneln, haben, stecken).

**Course 2 (25 prepositions)** is a German Hub Original: nine
Wechselpräpositionen with motion/position example pairs, nine
Dativ-only and seven Akkusativ-only prepositions.

**Course 3 (96 nouns)** is a German Hub Original: 32 masculine,
34 feminine, 30 neuter common nouns in six themed units, each with
dictionary plural and a cloze-safe nominative example sentence.

When you send a different kind of book (question banks, grammar rules,
vocabulary), a new `type` can be designed for it — the app learns to
render it. That is the "specially designed for every book" part.
