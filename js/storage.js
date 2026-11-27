// Progress storage: browser localStorage, one record per course.
// Wrong answers enter a spaced-repetition error log (re-due after 1/3/7
// days, cleared after two consecutive correct answers).
// Keys are identical to the previous Next.js build, so existing browser
// progress carries over unchanged.

const PREFIX = 'gh_';

export const REPETITION_DAYS = [1, 3, 7];
const DAY_MS = 86_400_000;

export function emptyProgress() {
  return { answers: {}, errors: {}, known: {}, quizzes: [], lastUnit: undefined };
}

function key(courseId) {
  return `${PREFIX}progress_${courseId}`;
}

export function loadProgress(courseId) {
  try {
    const raw = window.localStorage.getItem(key(courseId));
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw);
    return {
      answers: p.answers ?? {},
      errors: p.errors ?? {},
      known: p.known ?? {},
      quizzes: Array.isArray(p.quizzes) ? p.quizzes : [],
      lastUnit: p.lastUnit,
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(courseId, p) {
  try {
    window.localStorage.setItem(key(courseId), JSON.stringify(p));
  } catch { /* storage full or blocked: keep going in memory */ }
}

/** Record an answer. Returns the updated progress (also persisted). */
export function recordAnswer(courseId, prev, entryId, correct) {
  const p = {
    answers: { ...prev.answers },
    errors: { ...prev.errors },
    known: { ...prev.known },
    quizzes: prev.quizzes,
    lastUnit: prev.lastUnit,
  };
  const stat = p.answers[entryId] ?? { correct: 0, wrong: 0, streak: 0, last: 'correct', lastAt: 0 };
  const err = p.errors[entryId];

  if (correct) {
    p.answers[entryId] = {
      correct: stat.correct + 1,
      wrong: stat.wrong,
      streak: stat.streak + 1,
      last: 'correct',
      lastAt: Date.now(),
    };
    // two consecutive correct answers clear the error
    if (err && p.answers[entryId].streak >= 2) {
      delete p.errors[entryId];
    }
  } else {
    const misses = (err?.misses ?? 0) + 1;
    const step = REPETITION_DAYS[Math.min(misses - 1, REPETITION_DAYS.length - 1)];
    p.answers[entryId] = { ...stat, wrong: stat.wrong + 1, streak: 0, last: 'wrong', lastAt: Date.now() };
    p.errors[entryId] = { misses, dueAt: Date.now() + step * DAY_MS, addedAt: err?.addedAt ?? Date.now() };
    // a wrong answer un-marks "known"
    delete p.known[entryId];
  }
  saveProgress(courseId, p);
  return p;
}

export function recordQuiz(courseId, prev, score, total) {
  const p = {
    ...prev,
    answers: { ...prev.answers },
    errors: { ...prev.errors },
    known: { ...prev.known },
    quizzes: [...prev.quizzes, { at: Date.now(), score, total }],
  };
  saveProgress(courseId, p);
  return p;
}

export function setKnown(courseId, prev, entryId, known) {
  const p = {
    ...prev,
    answers: { ...prev.answers },
    errors: { ...prev.errors },
    known: { ...prev.known },
  };
  if (known) p.known[entryId] = true;
  else delete p.known[entryId];
  saveProgress(courseId, p);
  return p;
}

export function clearProgress(courseId) {
  try {
    window.localStorage.removeItem(key(courseId));
  } catch { /* ignore */ }
}

export function errorDueState(p, entryId) {
  const e = p.errors[entryId];
  if (!e) return 'none';
  return e.dueAt <= Date.now() ? 'due' : 'later';
}

export function dueErrorIds(p) {
  const now = Date.now();
  return Object.entries(p.errors)
    .filter(([, e]) => e.dueAt <= now)
    .map(([id]) => id);
}

/** 0..1 share of entries with at least one recorded answer. */
export function practicedShare(course, p) {
  if (course.entries.length === 0) return 0;
  const hit = course.entries.filter((e) => p.answers[e.id]).length;
  return hit / course.entries.length;
}

// ---- language preference (same key as the previous build) ----

export function loadLang() {
  try {
    return window.localStorage.getItem(`${PREFIX}lang`) === 'de' ? 'de' : 'en';
  } catch {
    return 'en'; // storage blocked (strict private mode): default language
  }
}

export function saveLang(lang) {
  try {
    window.localStorage.setItem(`${PREFIX}lang`, lang);
  } catch { /* ignore */ }
}

// ---- backup export / import ----

/** Collect every gh_ localStorage entry into one backup object. */
export function exportBackup() {
  const out = { app: 'german-hub', version: 1, savedAt: new Date().toISOString(), data: {} };
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) out.data[k] = window.localStorage.getItem(k);
    }
  } catch { /* storage blocked: export what we have (an empty backup) */ }
  return out;
}

/** Write a backup object back into localStorage. Returns restored key count. */
export function importBackup(backup) {
  if (!backup || backup.app !== 'german-hub' || typeof backup.data !== 'object' || backup.data === null) {
    throw new Error('not a German Hub backup');
  }
  let n = 0;
  for (const [k, v] of Object.entries(backup.data)) {
    if (typeof k === 'string' && k.startsWith(PREFIX) && typeof v === 'string') {
      window.localStorage.setItem(k, v);
      n++;
    }
  }
  return n;
}

/** Download the backup as a JSON file. */
export function downloadBackup(backup) {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  a.href = url;
  a.download = `german-hub-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
