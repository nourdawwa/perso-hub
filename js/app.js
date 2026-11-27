// German Hub — vanilla app shell. Views are plain functions, courses are
// runtime data from the app's courses/ folder, progress lives in
// localStorage. No framework, no build step: index.html + styles.css + js/
// is the whole app. All asset paths are relative — any mount path works.

import { loadAllCourses } from './courses.js';
import { t } from './i18n.js';
import { icon } from './icons.js';
import {
  loadLang,
  loadProgress,
  recordAnswer,
  recordQuiz,
  saveLang,
  setKnown,
} from './storage.js';
import { speak, stopSpeaking } from './speech.js';

import * as homeView from './views/home.js';
import * as courseView from './views/course.js';
import * as tableView from './views/table.js';
import * as practiceView from './views/practice.js';
import * as flashcardsView from './views/flashcards.js';
import * as quizView from './views/quiz.js';
import * as errorsView from './views/errors.js';
import * as bookView from './views/book.js';
import * as statsView from './views/stats.js';

const VIEWS = {
  home: homeView,
  course: courseView,
  table: tableView,
  practice: practiceView,
  flashcards: flashcardsView,
  quiz: quizView,
  errors: errorsView,
  book: bookView,
  stats: statsView,
};

const state = {
  courses: null,
  loadError: null,
  lang: 'en',
  view: { name: 'home' },
  progressByCourse: {},
};

const headerEl = document.getElementById('gh-header');
const mainEl = document.getElementById('gh-main');
const footerNote = document.getElementById('gh-footer-note');

// ---- progress plumbing (same keys as the previous build) ----

function getProgress(courseId) {
  return state.progressByCourse[courseId] ?? loadProgress(courseId);
}

function updateProgress(courseId, fn) {
  const cur = getProgress(courseId);
  state.progressByCourse[courseId] = fn(cur);
}

// ---- navigation ----

function go(view) {
  state.view = view;
  stopSpeaking();
  render();
  window.scrollTo({ top: 0 });
}

function refresh() {
  state.progressByCourse = {};
  render();
}

// ---- render ----

function activeCourse() {
  if (!state.courses || state.view.name === 'home') return null;
  const id = state.view.courseId;
  return id ? state.courses.find((c) => c.id === id) ?? null : null;
}

function renderHeader() {
  const lang = state.lang;
  const course = activeCourse();

  let nav = '';
  if (course) {
    const items = navItemsFor(course, true);
    nav = `
      <nav class="gh-coursebar gh-scroll" aria-label="Course">
        ${items
          .map(
            (it) => `
          <button class="gh-navchip ${state.view.name === it.key ? 'is-active' : ''}" data-nav="${it.key}">
            ${icon(it.ic, 14)} ${it.label}
          </button>`,
          )
          .join('')}
      </nav>`;
  }

  headerEl.innerHTML = `
    <div class="gh-shell">
      <div class="gh-header-inner">
        <div class="gh-header-left">
          ${state.view.name !== 'home' ? `
            <button class="gh-back" id="gh-back" aria-label="${t(lang, 'back')}">
              ${icon('arrow-left', 16)} <span>${t(lang, 'back')}</span>
            </button>` : ''}
          <button class="gh-logo" id="gh-logo" aria-label="German Hub">
            <span class="gh-logo-name">German Hub</span>
            <span class="gh-logo-tag">${t(lang, 'tagline')}</span>
          </button>
        </div>
        <div class="gh-header-actions">
          <a class="gh-iconbtn gh-hub" href="../hub.html" aria-label="Study hub" title="Study hub">${icon('home', 16)}</a>
          <button class="gh-langbtn" id="gh-lang" aria-label="Language">${t(lang, 'langToggle')}</button>
          <button class="gh-iconbtn" id="gh-theme" aria-label="${t(lang, 'themeToggle')}">
            <span class="icon-moon">${icon('moon', 16)}</span>
            <span class="icon-sun">${icon('sun', 16)}</span>
          </button>
        </div>
      </div>
      ${nav}
    </div>`;

  headerEl.querySelector('#gh-logo').addEventListener('click', () => go({ name: 'home' }));
  headerEl.querySelector('#gh-back')?.addEventListener('click', () => {
    if (state.view.name === 'course') go({ name: 'home' });
    else if (course) go({ name: 'course', courseId: course.id });
  });
  headerEl.querySelector('#gh-lang').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'de' : 'en';
    saveLang(state.lang);
    document.documentElement.lang = state.lang;
    render();
  });
  headerEl.querySelector('#gh-theme').addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    try {
      window.localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch { /* ignore */ }
  });
  headerEl.querySelectorAll('[data-nav]').forEach((b) => {
    b.addEventListener('click', () => {
      const item = navItemsFor(course).find((it) => it.key === b.dataset.nav);
      if (item) go(item.view);
    });
  });
}

function navItemsFor(course, withLabels = false) {
  const lang = state.lang;
  const allUnits = course.units.map((u) => u.id);
  const items = [
    { key: 'course', label: t(lang, 'navOverview'), ic: 'home', view: { name: 'course', courseId: course.id } },
    { key: 'table', label: t(lang, 'navTable'), ic: 'table', view: { name: 'table', courseId: course.id } },
    { key: 'flashcards', label: t(lang, 'navFlashcards'), ic: 'layers', view: { name: 'flashcards', courseId: course.id, unitIds: allUnits } },
    { key: 'practice', label: t(lang, 'navPractice'), ic: 'target', view: { name: 'practice', courseId: course.id, unitIds: allUnits } },
    { key: 'quiz', label: t(lang, 'navQuiz'), ic: 'file-question', view: { name: 'quiz', courseId: course.id, unitIds: allUnits } },
    { key: 'errors', label: t(lang, 'navErrors'), ic: 'circle-alert', view: { name: 'errors', courseId: course.id } },
    ...(course.source?.pdf
      ? [{ key: 'book', label: t(lang, 'navBook'), ic: 'book-open', view: { name: 'book', courseId: course.id } }]
      : []),
    { key: 'stats', label: t(lang, 'navStats'), ic: 'chart', view: { name: 'stats', courseId: course.id } },
  ];
  return withLabels ? items : items.map(({ key, view }) => ({ key, view }));
}

function renderSkeleton() {
  mainEl.innerHTML = `
    <div class="gh-shell skeleton" aria-busy="true">
      <div class="sk sk--title"></div>
      <div class="sk sk--sub"></div>
      <div class="sk sk--card"></div>
    </div>`;
}

function renderMain() {
  const course = activeCourse();
  const viewName = state.view.name;
  const mod = VIEWS[viewName] ?? VIEWS.home;

  const ctx = {
    state,
    view: state.view,
    course,
    progress: course ? getProgress(course.id) : null,
    go,
    refresh,
    getProgress,
    answer: (entryId, correct) => course && updateProgress(course.id, (cur) => recordAnswer(course.id, cur, entryId, correct)),
    known: (entryId, isKnown) => course && updateProgress(course.id, (cur) => setKnown(course.id, cur, entryId, isKnown)),
    quizDone: (score, total) => course && updateProgress(course.id, (cur) => recordQuiz(course.id, cur, score, total)),
  };

  mod.mount(mainEl, ctx);
}

function render() {
  renderHeader();
  footerNote.textContent = t(state.lang, 'footerNote');
  if (state.courses === null) {
    renderSkeleton();
    return;
  }
  if (state.loadError) {
    mainEl.innerHTML = `
      <div class="gh-shell view-pad">
        <p class="muted" style="padding-block:64px">${t(state.lang, 'noCourses')}</p>
      </div>`;
    return;
  }
  renderMain();
}

// ---- audio: one capture-phase delegate for every speaker button ----
// (capture + stopPropagation so buttons inside the flashcard do not flip it)

document.addEventListener(
  'click',
  (ev) => {
    const btn = ev.target.closest('[data-speak]');
    if (!btn) return;
    ev.stopPropagation();
    ev.preventDefault();
    speak(btn.dataset.speak);
  },
  true,
);

// ---- boot ----

// deep link: index.html#course=<id>&view=<view> (bookmarks, hub palette)
function applyHashView(courses) {
  try {
    const p = new URLSearchParams(location.hash.slice(1));
    const cid = p.get('course');
    if (!cid) return;
    const course = courses.find((c) => c.id === cid);
    if (!course) return;
    const v = p.get('view');
    if (v && VIEWS[v] && v !== 'home') {
      const withUnits = ['flashcards', 'practice', 'quiz'].includes(v);
      state.view = withUnits
        ? { name: v, courseId: course.id, unitIds: course.units.map((u) => u.id) }
        : { name: v, courseId: course.id };
    } else {
      state.view = { name: 'course', courseId: course.id };
    }
  } catch (err) { /* bad hash: fall through to home */ }
}

state.lang = loadLang();
document.documentElement.lang = state.lang;
render();

loadAllCourses()
  .then((courses) => {
    state.courses = courses;
    applyHashView(courses);
    render();
  })
  .catch((err) => {
    console.error(err);
    state.loadError = String(err);
    state.courses = [];
    render();
  });
