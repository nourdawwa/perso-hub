// Stats: quiz history chart, totals, and per-unit mastery. All bars are
// drawn with plain CSS — quiet colors, one accent (the pass line).

import { t } from '../i18n.js';
import { icon } from '../icons.js';
import { unitEntries } from '../entries.js';
import { escapeHtml } from '../markers.js';
import { clearProgress } from '../storage.js';

const DAY_MS = 86_400_000;

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;

  const totalAnswers = Object.values(p.answers).reduce((acc, a) => acc + a.correct + a.wrong, 0);
  const totalCorrect = Object.values(p.answers).reduce((acc, a) => acc + a.correct, 0);
  const knownCount = course.entries.filter((e) => p.known[e.id]).length;
  const errorCount = Object.keys(p.errors).length;
  const dueCount = Object.keys(p.errors).filter((id) => p.errors[id].dueAt <= Date.now()).length;
  const practicedPct = Math.round(
    (course.entries.filter((e) => p.answers[e.id]).length / Math.max(1, course.entries.length)) * 100,
  );
  const bestScore = p.quizzes.length
    ? Math.max(...p.quizzes.map((q) => Math.round((q.score / q.total) * 100)))
    : null;
  const countLabel =
    course.type === 'verbpreplist' ? t(lang, 'patternsLabel') : course.type === 'bookcourse' ? t(lang, 'itemsLabel') : course.type === 'verblist' ? t(lang, 'verbsLabel') : course.type === 'preplist' ? t(lang, 'prepsLabel') : t(lang, 'nounsLabel');
  const lastQuiz = p.quizzes.length ? p.quizzes[p.quizzes.length - 1] : null;

  const quizzes = p.quizzes.slice(-12);
  const chart =
    quizzes.length > 0
      ? `<div class="chart">
           <div class="chart-passline" title="${t(lang, 'passAt')}"></div>
           ${quizzes
             .map((q) => {
               const pct = Math.round((q.score / Math.max(1, q.total)) * 100);
               return `<div class="chart-col"><div class="chart-bar ${pct >= 80 ? 'is-pass' : ''}" style="height:${Math.max(2, pct)}%" title="${q.score}/${q.total}"></div></div>`;
             })
             .join('')}
         </div>
         <div class="chart-caption">
           ${quizzes.map((q) => `<span class="chart-col-cap">${Math.round((q.score / Math.max(1, q.total)) * 100)}%</span>`).join('')}
         </div>`
      : `<p class="muted" style="font-size:14px;margin-top:16px">${t(lang, 'noQuizzes')}</p>`;

  el.innerHTML = `
    <div class="gh-shell view-pad view-pad--mid">
      <header class="gh-rise">
        <h1 style="font-family:var(--font-serif);font-size:30px;font-weight:500">${t(lang, 'navStats')}</h1>
        <p class="table-sub">${escapeHtml(course.title[lang])}</p>
      </header>

      <section style="margin-top:32px" aria-label="${t(lang, 'inNumbers')}">
        <h2 class="gh-section-title">${t(lang, 'inNumbers')}</h2>
        <div class="stats-grid">
          <div class="gh-card stat"><div class="stat-label">${t(lang, 'progressLabel')}</div><div class="stat-figure gh-nums">${practicedPct}%</div><div class="stat-sub">${course.entries.length} ${countLabel}</div></div>
          <div class="gh-card stat"><div class="stat-label">${t(lang, 'knownLabel')}</div><div class="stat-figure gh-nums">${knownCount}</div><div class="stat-sub">${t(lang, 'answersLabel')}: ${totalAnswers}</div></div>
          <div class="gh-card stat"><div class="stat-label">${t(lang, 'correctLabel')}</div><div class="stat-figure gh-nums" style="color:var(--good)">${totalCorrect}</div><div class="stat-sub">${t(lang, 'wrongLabel')}: ${totalAnswers - totalCorrect}</div></div>
          <div class="gh-card stat"><div class="stat-label">${t(lang, 'errorsLabel')}</div><div class="stat-figure gh-nums" style="color:var(--bad)">${errorCount}</div><div class="stat-sub">${dueCount} ${t(lang, 'dueNow').toLowerCase()}</div></div>
        </div>
      </section>

      <section class="gh-card chart-card" aria-label="${t(lang, 'quizHistory')}">
        <h2 class="chart-title">${t(lang, 'quizHistory')}</h2>
        ${chart}
      </section>

      <section style="margin-top:32px" aria-label="${t(lang, 'unitMastery')}">
        <h2 class="gh-section-title">${t(lang, 'unitMastery')}</h2>
        <div class="mastery-list">
          ${course.units
            .map((unit, i) => {
              const entries = unitEntries(course, unit.id);
              const hit = entries.filter((e) => p.answers[e.id]).length;
              const pct = entries.length ? Math.round((hit / entries.length) * 100) : 0;
              return `
              <div class="mastery-row">
                <span class="mastery-label">${escapeHtml(unit.title[lang])}</span>
                <div class="gh-progress gh-progress--thin"><div class="gh-progress-fill" style="width:${pct}%"></div></div>
                <span class="mastery-pct gh-nums">${pct}%</span>
              </div>`;
            })
            .join('')}
        </div>
      </section>

      ${lastQuiz ? `<p class="muted gh-nums" style="font-size:13px;margin-top:24px">${t(lang, 'lastQuiz')}: ${lastQuiz.score}/${lastQuiz.total} · ${new Date(lastQuiz.at).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB')}</p>` : ''}

      <div style="margin-top:32px">
        <button class="btn btn--danger" id="gh-st-reset">${icon('trash', 14)} ${t(lang, 'resetProgress')}</button>
      </div>
    </div>`;

  el.querySelector('#gh-st-reset').addEventListener('click', () => {
    if (window.confirm(t(lang, 'resetConfirm'))) {
      clearProgress(course.id);
      ctx.refresh();
    }
  });
}
