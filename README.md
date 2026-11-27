# German Hub

Turn German-learning books into interactive courses: reference tables,
flashcards, drills, quizzes, an error notebook with spaced repetition,
audio pronunciation and progress stats. Progress saves in the browser
(localStorage) — no server logic, no database, no account.

The app is **pure vanilla HTML, CSS and JavaScript**. No React, no
TypeScript, no build step, no npm, no Node. Any static file server can
host it, at a site root or in any subfolder — every asset path is
relative, so the app does not care where it is mounted.

## Run it inside the study hub

The app is a drop-in folder for the study hub:

```
your study hub folder/
  server.py        starts the hub, serves everything below on 127.0.0.1:8787
  hub.html         the hub page
  german-hub/      ← this app
  index.html, …    your other tools
```

1. Copy the app folder into the hub as `german-hub/`, replacing the old
   one.
2. Start the hub: `python server.py` (on Windows without a console:
   `pythonw server.py`). If it is already running, stop it first with the
   **Stop server** button on the hub page, then start it again.
3. Open the **German Hub** card. It points at `german-hub/`, served by
   the same server — no Node, no npm install, no port 8788 anymore.

## Run it standalone

Any static server on the app folder:

```bash
cd german-hub
python3 -m http.server 8000
# open http://localhost:8000
```

The page needs an http server because it fetches its course JSONs at
runtime; opening `index.html` straight from disk will not load them.

## What's inside

```
index.html            the app shell (header, main, footer)
styles.css            the whole design system (CSS variables, no framework)
js/                   ES modules, no bundler
  app.js              boot, view router, header/footer, speak delegation
  i18n.js             English / German interface strings
  courses.js          runtime course loading — mount-path safe
  entries.js          per-type entry helpers (verblist / preplist / nounlist)
  exercises.js        generates practice/quiz questions from course data
  storage.js          localStorage progress + spaced repetition + backup
  speech.js           German text-to-speech (browser SpeechSynthesis)
  markers.js          the signature: case dots/arrows, gender squares, legend
  icons.js            inline SVG icon set
  views/              one module per view: home, course, table, practice,
                      flashcards, quiz, errors, book, stats
courses/              the courses themselves — pure data files
  index.json          the manifest: one line per course
  pdf/                source books, shown in the in-app book viewer
```

(In the development sandbox the same app folder is called `public/`, and
a tiny Next.js route handler serves `index.html` at `/` for preview —
hosting the folder on GitHub Pages, nginx or `python -m http.server`
works exactly the same.)

## Courses are data, not code

Adding a course never touches the source code. Drop a course JSON (and
optionally the book PDF) into `courses/`, add one line to
`courses/index.json`, and the course appears on the home page. The full
workflow and the three data formats are documented in
[docs/ADD-A-COURSE.md](docs/ADD-A-COURSE.md).

## Included courses

1. **Verben und ihre Ergänzungen im Dativ und Akkusativ** (MARODEU) —
   192 verbs, 12 units, A2–B1, with case patterns, examples and English
   translations. Five printing errors in the source book were corrected
   during digitisation (listed in docs/ADD-A-COURSE.md).
2. **Präpositionen mit Dativ und Akkusativ** (German Hub Original) —
   25 prepositions: 9 two-way (Wechselpräpositionen, each with a
   motion and a position example), 9 Dativ-only, 7 Akkusativ-only.
3. **Substantive und ihre Artikel** (German Hub Original) — 96 common
   A1–A2 nouns with gender, plural and example sentences, in 6 themed units.

## The error notebook (spaced repetition)

Any exercise or quiz answer that is wrong lands in the error notebook
and comes back after 1, 3 and 7 days. Answer it correctly twice in a row
and it is cleared.

## Exercise kinds

All questions are generated from the course data at runtime:

- **case** — which case does this verb/preposition take
- **gender** — which article fits this noun (der/die/das)
- **meaning** — German→English and English→German, multiple choice
- **cloze** — fill the blank in the example sentence (preposition or article)
- **typing** — type the German word; nouns with their article, with
  ä/ö/ü/ß helper keys

## Design

Warm-paper light theme, Forest Study dark theme, Fraunces / Instrument
Sans / IBM Plex Mono, hairline borders, tabular figures, one easing
curve. Every color means something: amber = Dativ, teal = Akkusativ,
slate = der, red = die, green = das — the book's own legend, carried
through every screen.
