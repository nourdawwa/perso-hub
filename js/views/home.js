// Home: hero on grid paper + the course catalog + progress backup.
// The specimen card is the quiet hero visual — real course material.

import { t } from '../i18n.js';
import { icon } from '../icons.js';
import {
  articleOf,
  courseStats,
  entryCase,
  entryExample,
  entryGender,
  entryTerm,
  isPrepEntry,
  isVerbEntry,
} from '../entries.js';
import { caseMarks, genderMark, legendRow, sepMark, speakBtn, escapeHtml } from '../markers.js';
import { downloadBackup, exportBackup, importBackup } from '../storage.js';

export function mount(el, ctx) {
  const { courses, lang } = ctx.state;
  const first = courses[0];

  el.innerHTML = `
    <section class="gh-hero gh-grid-bg" aria-label="${t(lang, 'heroTitle')}">
      <div class="gh-shell gh-hero-inner">
        <div class="gh-hero-copy gh-rise">
          <h1 class="gh-hero-title">${t(lang, 'heroTitle')}</h1>
          <p class="gh-hero-sub">${t(lang, 'heroSub')}</p>
          ${courses.length > 0 ? `
            <div style="margin-top:32px">
              <button class="btn btn--primary" data-open="${first.id}">
                ${t(lang, 'startCourse')} ${icon('arrow-right', 16)}
              </button>
            </div>` : ''}
        </div>
        ${courses.length > 0 ? specimen(first, lang) : ''}
      </div>
    </section>

    <div class="gh-shell" style="padding-bottom:64px">
      <section class="gh-section" aria-label="${t(lang, 'coursesHeading')}">
        <h2 class="gh-section-title">${t(lang, 'coursesHeading')}</h2>
        <div class="gh-courses-grid">
          ${courses.map((c, i) => courseCard(c, lang, ctx.getProgress(c.id), i)).join('')}
          <div class="addbook-card gh-rise" style="--d:${Math.min(courses.length, 5) * 50}ms">
            <span class="addbook-icon">${icon('plus', 18)}</span>
            <div>
              <p class="addbook-title">${t(lang, 'addBookTitle')}</p>
              <p class="addbook-body">${t(lang, 'addBookBody')}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="gh-card backup-card gh-rise" aria-label="${t(lang, 'backupTitle')}">
        <h2 class="gh-section-title">${t(lang, 'backupTitle')}</h2>
        <p class="addbook-body" style="margin-top:6px">${t(lang, 'backupIntro')}</p>
        <div class="backup-row">
          <button class="btn btn--outline btn--sm" id="gh-export">${icon('download', 15)} ${t(lang, 'exportBtn')}</button>
          <button class="btn btn--outline btn--sm" id="gh-import-btn">${icon('upload', 15)} ${t(lang, 'importBtn')}</button>
          <input type="file" id="gh-import-file" accept="application/json,.json" class="sr-only" />
          <span class="backup-status" id="gh-backup-status"></span>
        </div>
      </section>
    </div>
  `;

  el.querySelectorAll('[data-open]').forEach((b) => {
    b.addEventListener('click', () => ctx.go({ name: 'course', courseId: b.dataset.open }));
  });

  // backup
  const status = el.querySelector('#gh-backup-status');
  const setStatus = (msg, cls) => {
    status.textContent = msg;
    status.className = `backup-status ${cls ?? ''}`;
  };
  el.querySelector('#gh-export').addEventListener('click', () => {
    downloadBackup(exportBackup());
    setStatus(t(lang, 'exportDone'), 'is-good');
  });
  const fileInput = el.querySelector('#gh-import-file');
  el.querySelector('#gh-import-btn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const n = importBackup(JSON.parse(String(reader.result)));
        setStatus(`${t(lang, 'importDone')} — ${t(lang, 'importCount', { n })}`, 'is-good');
        ctx.refresh();
      } catch {
        setStatus(t(lang, 'importBad'), 'is-bad');
      }
    };
    reader.onerror = () => setStatus(t(lang, 'importBad'), 'is-bad');
    reader.readAsText(file);
    fileInput.value = '';
  });
}

/** A quiet specimen of how an entry reads — the course's own material. */
function specimen(course, lang) {
  let picks = [];
  if (course.type === 'verblist') {
    picks = ['helfen', 'zeigen', 'anrufen']
      .map((id) => course.entries.find((e) => e.id === id))
      .filter(Boolean);
  }
  if (picks.length === 0) picks = course.entries.slice(0, 3);
  if (picks.length === 0) return '';

  const rows = picks
    .map((e) => {
      const term = entryTerm(e);
      const marks = isVerbEntry(e)
        ? `${e.separable ? sepMark() : ''}${caseMarks(e.case)}`
        : isPrepEntry(e)
          ? caseMarks(entryCase(e))
          : entryGender(e)
            ? genderMark(entryGender(e))
            : '<span style="width:14px"></span>';
      const shown = isPrepEntry(e) || isVerbEntry(e) || !entryGender(e)
        ? term
        : `<span style="color:var(--${e.gender === 'm' ? 'masc' : e.gender === 'f' ? 'fem' : 'neut'})">${articleOf(e.gender)}</span> ${term}`;
      return `
        <li>
          <div class="gh-spec-row">${marks}<span class="gh-spec-term">${shown}</span>${speakBtn(entryTerm(e), t(lang, 'listen'))}</div>
          <p class="gh-spec-ex">${escapeHtml(entryExample(e))}</p>
        </li>`;
    })
    .join('');

  return `
    <div class="gh-specimen gh-rise" style="--d:80ms" aria-label="${t(lang, 'fromBook')}">
      <p class="mono" style="font-size:12px;color:var(--muted-foreground)">${t(lang, 'fromBook')}</p>
      <ul class="gh-spec-list">${rows}</ul>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border)">
        ${legendRow(lang, course.type)}
      </div>
    </div>
  `;
}

function courseCard(course, lang, progress, index) {
  const s = courseStats(course);
  const pct = Math.round(
    (course.entries.filter((e) => progress.answers[e.id]).length / Math.max(1, course.entries.length)) * 100,
  );
  const known = course.entries.filter((e) => progress.known[e.id]).length;
  const errors = Object.keys(progress.errors).length;
  const started = pct > 0;

  let statChips = '';
  if (course.type === 'verblist') {
    statChips = `
      <span class="gh-nums"><b>${s.entries}</b> ${t(lang, 'verbsLabel')}</span>
      <span class="gh-nums"><b>${s.units}</b> ${t(lang, 'unitsLabel')}</span>
      <span class="gh-nums">${caseMarks('D', 'sm')}<b>${s.dative}</b> ${t(lang, 'dativeOnly')}</span>
      <span class="gh-nums">${caseMarks('DA', 'sm')}<b>${s.both}</b> ${t(lang, 'bothCases')}</span>`;
  } else if (course.type === 'preplist') {
    statChips = `
      <span class="gh-nums"><b>${s.entries}</b> ${t(lang, 'prepsLabel')}</span>
      <span class="gh-nums"><b>${s.units}</b> ${t(lang, 'unitsLabel')}</span>
      <span class="gh-nums">${caseMarks('DA', 'sm')}<b>${s.both}</b> ${t(lang, 'wechselLabel')}</span>`;
  } else if (course.type === 'verbpreplist') {
    statChips = `
      <span class="gh-nums"><b>${s.entries}</b> ${t(lang, 'patternsLabel')}</span>
      <span class="gh-nums"><b>${s.units}</b> ${t(lang, 'unitsLabel')}</span>
      <span class="gh-nums">${caseMarks('D', 'sm')}<b>${s.dative}</b> Dativ</span>
      <span class="gh-nums">${caseMarks('A', 'sm')}<b>${s.accusative}</b> Akkusativ</span>`;
  } else if (course.type === 'bookcourse') {
    statChips = `
      <span class="gh-nums"><b>${s.entries}</b> ${t(lang, 'itemsLabel')}</span>
      <span class="gh-nums"><b>${s.units}</b> ${t(lang, 'unitsLabel')}</span>
      <span class="gh-nums"><b>${s.masc + s.fem + s.neut}</b> ${t(lang, 'vocabLabel')}</span>
      <span class="gh-nums"><b>${course.entries.filter((e) => 'prompt' in e).length}</b> ${t(lang, 'drillsLabel')}</span>`;
  } else {
    statChips = `
      <span class="gh-nums"><b>${s.entries}</b> ${t(lang, 'nounsLabel')}</span>
      <span class="gh-nums"><b>${s.units}</b> ${t(lang, 'unitsLabel')}</span>
      <span class="gh-nums">${genderMark('m', 'sm')}<b>${s.masc}</b> der</span>
      <span class="gh-nums">${genderMark('f', 'sm')}<b>${s.fem}</b> die</span>
      <span class="gh-nums">${genderMark('n', 'sm')}<b>${s.neut}</b> das</span>`;
  }

  return `
    <article class="course-card gh-rise" style="--d:${Math.min(index, 5) * 50}ms">
      <div>
        <div class="course-meta"><span>${course.source.brand}</span><span aria-hidden="true">·</span><span>${course.level}</span></div>
        <h3 class="course-title">${escapeHtml(course.title[lang])}</h3>
        <p class="course-subtitle">${escapeHtml(course.subtitle[lang])}</p>
      </div>
      <div class="course-stats">${statChips}</div>
      <div style="margin-top:auto">
        <div class="course-progress-row">
          <span class="gh-nums">${pct}% ${t(lang, 'progressLabel')}</span>
          <span class="gh-nums">${known} ${t(lang, 'knownLabel')}${errors > 0 ? ` · ${errors} ${t(lang, 'errorsLabel')}` : ''}</span>
        </div>
        <div class="gh-progress"><div class="gh-progress-fill" style="width:${pct}%"></div></div>
        <button class="btn btn--primary" data-open="${course.id}">
          ${started ? t(lang, 'continueCourse') : t(lang, 'startCourse')} ${icon('arrow-right', 15)}
        </button>
      </div>
    </article>
  `;
}
