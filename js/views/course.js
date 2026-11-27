// Course overview: header, study tools, and the unit list with per-unit progress.

import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { caseMarks, genderMark, legendRow, escapeHtml } from '../markers.js';
import { courseStats, entryCase, entryGender, unitEntries } from '../entries.js';
import { practicedShare } from '../storage.js';

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;
  const s = courseStats(course);

  const pct = Math.round(practicedShare(course, p) * 100);
  const knownCount = course.entries.filter((e) => p.known[e.id]).length;
  const errorCount = Object.keys(p.errors).length;
  const dueCount = Object.keys(p.errors).filter((id) => p.errors[id].dueAt <= Date.now()).length;
  const allUnits = course.units.map((u) => u.id);
  const bestScore = p.quizzes.length
    ? Math.max(...p.quizzes.map((q) => Math.round((q.score / q.total) * 100)))
    : null;

  const countLabel =course.type === 'verbpreplist' ? t(lang, 'patternsLabel') : course.type === 'bookcourse' ? t(lang, 'itemsLabel') : course.type === 'verblist' ? t(lang, 'verbsLabel') : course.type === 'preplist' ? t(lang, 'prepsLabel') : t(lang, 'nounsLabel');

  const tools = [
    { icon: 'table', label: t(lang, 'navTable'), desc: `${s.entries} ${countLabel}`, act: () => ctx.go({ name: 'table', courseId: course.id }) },
    { icon: 'layers', label: t(lang, 'navFlashcards'), desc: `${knownCount} ${t(lang, 'knownLabel')}`, act: () => ctx.go({ name: 'flashcards', courseId: course.id, unitIds: allUnits }) },
    { icon: 'target', label: t(lang, 'navPractice'), desc: `${pct}% ${t(lang, 'progressLabel')}`, act: () => ctx.go({ name: 'practice', courseId: course.id, unitIds: allUnits }) },
    { icon: 'file-question', label: t(lang, 'navQuiz'), desc: bestScore !== null ? `${t(lang, 'bestScore')}: ${bestScore}%` : t(lang, 'passAt'), act: () => ctx.go({ name: 'quiz', courseId: course.id, unitIds: allUnits }) },
    { icon: 'circle-alert', label: t(lang, 'navErrors'), desc: dueCount > 0 ? `${dueCount} ${t(lang, 'dueNow').toLowerCase()}` : `${errorCount} ${t(lang, 'errorsLabel')}`, act: () => ctx.go({ name: 'errors', courseId: course.id }) },
    ...(course.source.pdf
      ? [{ icon: 'book-open', label: t(lang, 'navBook'), desc: course.source.book, act: () => ctx.go({ name: 'book', courseId: course.id }) }]
      : []),
    { icon: 'chart', label: t(lang, 'navStats'), desc: `${p.quizzes.length} ${t(lang, 'quizzesTaken')}`, act: () => ctx.go({ name: 'stats', courseId: course.id }) },
  ];

  el.innerHTML = `
    <div class="gh-shell view-pad">
      <header class="gh-rise">
        <div class="meta-line">
          <span>${course.source.brand}</span><span aria-hidden="true">·</span>
          <span>${t(lang, 'levelLabel')} ${course.level}</span><span aria-hidden="true">·</span>
          <span class="gh-nums">${p.quizzes.length} ${t(lang, 'quizzesTaken')}</span>
        </div>
        <h1 class="course-title-lg">${escapeHtml(course.title[lang])}</h1>
        <p class="course-desc">${escapeHtml(course.description[lang])}</p>

        <div class="progress-block">
          <div class="progress-caption">
            <span class="gh-nums">${pct}% ${t(lang, 'progressLabel')}</span>
            <span class="gh-nums">${knownCount} ${t(lang, 'knownLabel')}</span>
          </div>
          <div class="gh-progress" style="margin-top:8px"><div class="gh-progress-fill" style="width:${pct}%"></div></div>
        </div>
      </header>

      <section class="gh-section" aria-label="${t(lang, 'quickActions')}">
        <h2 class="gh-section-title">${t(lang, 'quickActions')}</h2>
        <div class="tools-grid">
          ${tools
            .map(
              (tool, i) => `
            <button class="tool gh-rise" style="--d:${i * 40}ms" data-tool="${i}">
              <span class="tool-icon">${icon(tool.icon, 18)}</span>
              <span style="min-width:0">
                <span class="tool-label">${tool.label}</span>
                <span class="tool-desc">${escapeHtml(tool.desc)}</span>
              </span>
            </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="gh-section" aria-label="${t(lang, 'unitsHeading')}">
        <div class="units-head">
          <h2 class="gh-section-title">${t(lang, 'unitsHeading')}</h2>
          ${legendRow(lang, course.type)}
        </div>
        <ol class="units-grid">
          ${course.units
            .map((unit, i) => {
              const entries = unitEntries(course, unit.id);
              const hit = entries.filter((e) => p.answers[e.id]).length;
              const unitPct = entries.length ? Math.round((hit / entries.length) * 100) : 0;
              let counts = '';
              if (course.type === 'bookcourse') {
                const nVocab = entries.filter((e) => 'term' in e).length;
                const nGram = entries.filter((e) => 'rule' in e).length;
                const nDrill = entries.filter((e) => 'prompt' in e).length;
                counts = `
                  ${nVocab ? `<span class="gh-nums">${nVocab}</span> ${t(lang, 'vocabLabel')}` : ''}
                  ${nGram ? `<span class="gh-nums">${nGram}</span> ${t(lang, 'grammarLabel')}` : ''}
                  ${nDrill ? `<span class="gh-nums">${nDrill}</span> ${t(lang, 'drillsLabel')}` : ''}`;
              } else if (course.type === 'nounlist') {
                counts = `
                  ${genderMark('m', 'sm')}<span class="gh-nums">${entries.filter((e) => entryGender(e) === 'm').length}</span>
                  ${genderMark('f', 'sm')}<span class="gh-nums">${entries.filter((e) => entryGender(e) === 'f').length}</span>
                  ${genderMark('n', 'sm')}<span class="gh-nums">${entries.filter((e) => entryGender(e) === 'n').length}</span>`;
              } else if (course.type === 'verbpreplist') {
                counts = `
                  ${caseMarks('D', 'sm')}<span class="gh-nums">${entries.filter((e) => entryCase(e) === 'D').length}</span>
                  ${caseMarks('A', 'sm')}<span class="gh-nums">${entries.filter((e) => entryCase(e) === 'A').length}</span>`;
              } else {
                counts = `
                  ${caseMarks('D', 'sm')}<span class="gh-nums">${entries.filter((e) => entryCase(e) === 'D').length}</span>
                  ${caseMarks('DA', 'sm')}<span class="gh-nums">${entries.filter((e) => entryCase(e) === 'DA').length}</span>`;
              }
              return `
              <li>
                <button class="unit-card" data-unit="${unit.id}">
                  <div class="unit-head">
                    <div class="unit-name-row">
                      <span class="unit-num gh-nums">${String(i + 1).padStart(2, '0')}</span>
                      <span class="unit-title">${escapeHtml(unit.title[lang])}</span>
                    </div>
                    <span class="unit-pct gh-nums">${unitPct}%</span>
                  </div>
                  <div class="unit-stats">
                    <span class="gh-nums">${entries.length} ${countLabel}</span>
                    ${counts}
                  </div>
                  <div class="gh-progress gh-progress--thin" style="margin-top:12px"><div class="gh-progress-fill" style="width:${unitPct}%"></div></div>
                </button>
              </li>`;
            })
            .join('')}
        </ol>
        <div class="actions-row">
          <button class="btn btn--primary" id="gh-unit-practice">${t(lang, 'startPractice')} ${icon('arrow-right', 15)}</button>
          <button class="btn btn--outline" id="gh-unit-quiz">${t(lang, 'startQuiz')}</button>
        </div>
      </section>
    </div>
  `;

  el.querySelectorAll('[data-tool]').forEach((b) => {
    b.addEventListener('click', () => tools[Number(b.dataset.tool)].act());
  });
  el.querySelectorAll('[data-unit]').forEach((b) => {
    b.addEventListener('click', () => ctx.go({ name: 'table', courseId: course.id, unitId: b.dataset.unit }));
  });
  el.querySelector('#gh-unit-practice').addEventListener('click', () =>
    ctx.go({ name: 'practice', courseId: course.id, unitIds: allUnits }),
  );
  el.querySelector('#gh-unit-quiz').addEventListener('click', () =>
    ctx.go({ name: 'quiz', courseId: course.id, unitIds: allUnits }),
  );
}
