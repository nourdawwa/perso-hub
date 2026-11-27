// UI strings, English + German. Sentence case, no trailing periods on labels.

export const LANGS = ['en', 'de'];

/** @type {Record<string, {en: string, de: string}>} */
export const S = {
  // header / nav
  appName: { en: 'German Hub', de: 'German Hub' },
  tagline: { en: 'Learn German from your books', de: 'Deutsch lernen mit deinen Büchern' },
  navOverview: { en: 'Overview', de: 'Überblick' },
  navTable: { en: 'Table', de: 'Tabelle' },
  navFlashcards: { en: 'Flashcards', de: 'Karteikarten' },
  navPractice: { en: 'Practice', de: 'Üben' },
  navQuiz: { en: 'Quiz', de: 'Quiz' },
  navErrors: { en: 'Errors', de: 'Fehler' },
  navBook: { en: 'Book', de: 'Buch' },
  navStats: { en: 'Stats', de: 'Statistik' },
  back: { en: 'Back', de: 'Zurück' },

  // home
  heroTitle: { en: 'Learn German from your books', de: 'Deutsch lernen mit deinen Büchern' },
  heroSub: {
    en: 'Every book becomes an interactive course: study tables, flashcards, drills and quizzes. Your progress stays in this browser.',
    de: 'Jedes Buch wird zu einem interaktiven Kurs: Tabellen, Karteikarten, Übungen und Quiz. Dein Fortschritt bleibt in diesem Browser.',
  },
  coursesHeading: { en: 'Courses', de: 'Kurse' },
  verbsLabel: { en: 'verbs', de: 'Verben' },
  prepsLabel: { en: 'prepositions', de: 'Präpositionen' },
  nounsLabel: { en: 'nouns', de: 'Substantive' },
  patternsLabel: { en: 'verb patterns', de: 'Verbverbindungen' },
  itemsLabel: { en: 'items', de: 'Einträge' },
  vocabLabel: { en: 'vocabulary', de: 'Wortschatz' },
  grammarLabel: { en: 'grammar', de: 'Grammatik' },
  drillsLabel: { en: 'drills', de: 'Übungen' },
  gapQuestion: { en: 'Complete the sentence from the book', de: 'Ergänze den Satz aus dem Buch' },
  oddQuestion: { en: 'Which word does not fit?', de: 'Welches Wort passt nicht?' },
  ruleQuestion: { en: 'Which rule does this sentence follow?', de: 'Welche Regel gilt in diesem Satz?' },
  typeMissing: { en: 'Type the missing word', de: 'Schreibe das fehlende Wort' },
  typeWord: { en: 'Type the German word', de: 'Schreibe das deutsche Wort' },
  hintLabel: { en: 'from', de: 'aus' },
  patternLabel: { en: 'Pattern', de: 'Muster' },
  unitsLabel: { en: 'units', de: 'Lektionen' },
  dativeOnly: { en: 'Dativ only', de: 'nur Dativ' },
  bothCases: { en: 'Dativ + Akkusativ', de: 'Dativ + Akkusativ' },
  wechselLabel: { en: 'two-way', de: 'Wechsel' },
  derLabel: { en: 'der', de: 'der' },
  dieLabel: { en: 'die', de: 'die' },
  dasLabel: { en: 'das', de: 'das' },
  continueCourse: { en: 'Continue', de: 'Weiterlernen' },
  startCourse: { en: 'Start course', de: 'Kurs starten' },
  progressLabel: { en: 'practiced', de: 'geübt' },
  addBookTitle: { en: 'Add your next book', de: 'Nächstes Buch hinzufügen' },
  addBookBody: {
    en: 'Courses are plain JSON files. Drop one into the courses folder, list it in the manifest, and it shows up here.',
    de: 'Kurse sind einfache JSON-Dateien. Lege eine Datei in den courses-Ordner, trage sie im Manifest ein — sie erscheint hier.',
  },
  noCourses: { en: 'No courses found', de: 'Keine Kurse gefunden' },
  loading: { en: 'Loading courses', de: 'Kurse werden geladen' },

  // backup
  backupTitle: { en: 'Progress backup', de: 'Fortschritt sichern' },
  backupIntro: {
    en: 'Your answers, known cards and error log live only in this browser. Export a backup file to keep them, and import it on another device.',
    de: 'Deine Antworten, gewussten Karten und Fehler bleiben nur in diesem Browser. Exportiere eine Backup-Datei und importiere sie auf einem anderen Gerät.',
  },
  exportBtn: { en: 'Export backup', de: 'Backup exportieren' },
  importBtn: { en: 'Import backup', de: 'Backup importieren' },
  exportDone: { en: 'Backup file downloaded', de: 'Backup-Datei heruntergeladen' },
  importDone: { en: 'Backup imported', de: 'Backup importiert' },
  importBad: { en: 'This is not a German Hub backup file', de: 'Dies ist keine German-Hub-Backup-Datei' },
  importCount: { en: '{n} course(s) restored', de: '{n} Kurs(e) wiederhergestellt' },

  // course overview
  levelLabel: { en: 'Level', de: 'Niveau' },
  unitsHeading: { en: 'Units', de: 'Lektionen' },
  unitLabel: { en: 'Unit', de: 'Lektion' },
  study: { en: 'Study', de: 'Lernen' },
  practiceUnit: { en: 'Practice', de: 'Üben' },
  flashcardsUnit: { en: 'Flashcards', de: 'Karteikarten' },
  knownLabel: { en: 'known', de: 'gewusst' },
  errorsLabel: { en: 'errors', de: 'Fehler' },
  quizzesTaken: { en: 'quizzes taken', de: 'Quiz absolviert' },
  quickActions: { en: 'Study tools', de: 'Lernwerkzeuge' },
  bestScore: { en: 'Best score', de: 'Bestes Ergebnis' },
  listen: { en: 'Listen', de: 'Anhören' },

  // table / study
  searchPh: { en: 'Search word or meaning', de: 'Wort oder Bedeutung suchen' },
  filterAll: { en: 'All', de: 'Alle' },
  filterNew: { en: 'New', de: 'Neu' },
  filterKnown: { en: 'Known', de: 'Gewusst' },
  filterWrong: { en: 'Wrong', de: 'Falsch' },
  pageShort: { en: 'p.', de: 'S.' },
  legendSep: { en: 'separable verb', de: 'trennbares Verb' },
  legendWechsel: { en: 'two-way preposition', de: 'Wechselpräposition' },
  pluralLabel: { en: 'Plural', de: 'Plural' },
  noResults: { en: 'Nothing matches this filter', de: 'Nichts gefunden' },
  entriesInUnit: { en: 'words in this unit', de: 'Wörter in dieser Lektion' },

  // practice
  practiceHeading: { en: 'Practice', de: 'Üben' },
  startPractice: { en: 'Start practice', de: 'Übung starten' },
  questionsPer: { en: 'questions per round', de: 'Fragen pro Runde' },
  questionOf: { en: 'of', de: 'von' },
  caseQuestion: { en: 'Which case does this word take', de: 'Welchen Kasus verlangt dieses Wort' },
  meaningQuestion: { en: 'What does this word mean', de: 'Was bedeutet dieses Wort' },
  whichVerbQuestion: { en: 'Which word fits this meaning', de: 'Welches Wort passt zu dieser Bedeutung' },
  fillBlank: { en: 'Fill in the blank', de: 'Setze das richtige Wort ein' },
  genderQuestion: { en: 'Which article fits this noun', de: 'Welcher Artikel passt zu diesem Substantiv' },
  typeNoun: { en: 'Type the noun with its article', de: 'Schreibe das Substantiv mit Artikel' },
  typeVerb: { en: 'Type the infinitive', de: 'Schreibe den Infinitiv' },
  typePrep: { en: 'Type the preposition', de: 'Schreibe die Präposition' },
  typePattern: { en: 'Type the verb with its preposition', de: 'Schreibe das Verb mit Präposition' },
  checkBtn: { en: 'Check', de: 'Prüfen' },
  correct: { en: 'Correct', de: 'Richtig' },
  notRight: { en: 'Not right', de: 'Nicht richtig' },
  answerWord: { en: 'Answer', de: 'Antwort' },
  next: { en: 'Next', de: 'Weiter' },
  finish: { en: 'Finish', de: 'Abschließen' },
  sessionDone: { en: 'Practice finished', de: 'Übung beendet' },
  again: { en: 'Practice again', de: 'Nochmal üben' },
  backToCoursePage: { en: 'Course page', de: 'Kursseite' },

  // flashcards
  flashcardsHeading: { en: 'Flashcards', de: 'Karteikarten' },
  startFlashcards: { en: 'Start flashcards', de: 'Karteikarten starten' },
  showCard: { en: 'Show answer', de: 'Antwort zeigen' },
  knowIt: { en: 'I know it', de: 'Ich weiß es' },
  cardAgain: { en: 'Again', de: 'Nochmal' },
  deckDone: { en: 'Deck finished', de: 'Stapel geschafft' },
  knownCount: { en: 'marked as known', de: 'als gewusst markiert' },
  flipHint: { en: 'Tap the card to flip', de: 'Karte antippen zum Umdrehen' },

  // quiz
  quizHeading: { en: 'Quiz', de: 'Quiz' },
  questionsLabel: { en: 'Questions', de: 'Fragen' },
  startQuiz: { en: 'Start quiz', de: 'Quiz starten' },
  questionLabel: { en: 'Question', de: 'Frage' },
  submitQuiz: { en: 'See score', de: 'Ergebnis ansehen' },
  quizResult: { en: 'Score', de: 'Ergebnis' },
  passed: { en: 'Passed', de: 'Bestanden' },
  notPassed: { en: 'Not passed', de: 'Nicht bestanden' },
  passAt: { en: 'Pass at 80 percent', de: 'Bestehen ab 80 Prozent' },
  reviewWrongs: { en: 'Review wrong answers', de: 'Fehler ansehen' },
  retryQuiz: { en: 'Try again', de: 'Nochmal versuchen' },
  yourAnswer: { en: 'Your answer', de: 'Deine Antwort' },

  // errors
  errorsHeading: { en: 'Error log', de: 'Fehlerliste' },
  errorsIntro: {
    en: 'Wrong answers land in this list and come back after 1, 3 and 7 days until you answer them right twice.',
    de: 'Falsche Antworten landen in dieser Liste und kehren nach 1, 3 und 7 Tagen zurück, bis du sie zweimal richtig beantwortest.',
  },
  errorsEmpty: {
    en: 'Nothing here yet. Answer something wrong in practice or a quiz and it shows up here.',
    de: 'Noch nichts hier. Beantworte etwas falsch — es erscheint dann hier.',
  },
  dueNow: { en: 'Due now', de: 'Jetzt fällig' },
  dueInDays: { en: 'in {n} days', de: 'in {n} Tagen' },
  dueTomorrow: { en: 'tomorrow', de: 'morgen' },
  drillDue: { en: 'Drill due errors', de: 'Fällige Fehler üben' },
  drillAll: { en: 'Drill all errors', de: 'Alle Fehler üben' },
  missesLabel: { en: 'misses', de: 'davon falsch' },

  // stats
  inNumbers: { en: 'In numbers', de: 'In Zahlen' },
  quizHistory: { en: 'Quiz history', de: 'Quiz-Verlauf' },
  unitMastery: { en: 'Unit mastery', de: 'Fortschritt je Lektion' },
  noQuizzes: { en: 'No quizzes yet — take one and it appears here', de: 'Noch keine Quiz — absolviere eins, dann erscheint es hier' },
  answersLabel: { en: 'answers', de: 'Antworten' },
  correctLabel: { en: 'correct', de: 'richtig' },
  wrongLabel: { en: 'wrong', de: 'falsch' },
  lastQuiz: { en: 'last quiz', de: 'letztes Quiz' },
  resetProgress: { en: 'Reset progress', de: 'Fortschritt zurücksetzen' },
  resetConfirm: {
    en: 'Delete all progress for this course in this browser?',
    de: 'Den gesamten Fortschritt dieses Kurses in diesem Browser löschen?',
  },

  // book
  bookHeading: { en: 'Course book', de: 'Kursbuch' },
  pageLabel: { en: 'Page', de: 'Seite' },
  goToPage: { en: 'Go to page', de: 'Zur Seite' },
  openPdfTab: { en: 'Open PDF in new tab', de: 'PDF in neuem Tab öffnen' },
  fromBook: { en: 'From the book', de: 'Aus dem Buch' },

  // misc
  langToggle: { en: 'DE', de: 'EN' }, // shows what you switch TO
  themeToggle: { en: 'Toggle theme', de: 'Design wechseln' },
  footerNote: {
    en: 'Vanilla HTML · courses are data files in /courses',
    de: 'Vanilla HTML · Kurse sind Datendateien in /courses',
  },
};

export function t(lang, key, vars) {
  const entry = S[key];
  let text = entry ? entry[lang] : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
