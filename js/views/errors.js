// Error log: every wrong answer, with its spaced-repetition due date.
// Cleared after two consecutive correct answers.

import { t } from '../i18n.js';
import { icon } from '../icons.js';
import {
  articleOf,
  entryCase,
  entryExample,
  entryExampleEn,
  entryGender,
  entryMeaning,
  entryPage,
  entryTerm,
  isNounEntry,
  isVerbEntry,
} from '../entries.js';
import { caseChip, genderChip, kindChip, sepMark, speakBtn, escapeHtml } from '../markers.js';

const DAY_MS = 86_400_000;

function dueLabel(lang, dueAt) {
  const diff = dueAt - Date.now();
  if (diff <= 0) return t(lang, 'dueNow');
  const days = Math.ceil(diff / DAY_MS);
  if (days <= 1) return t(lang, 'dueTomorrow');
  return t(lang, 'dueInDays', { n: days });
}

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;
  const hasBook = Boolean(course.source?.pdf);

  const byId = new Map(course.entries.map((e) => [e.id, e]));
  const rows = Object.entries(p.errors)
    .map(([id, err]) => ({ entry: byId.get(id), err }))
    .filter((r) => r.entry)
    .sort((a, b) => a.err.dueAt - b.err.dueAt);

  const dueIds = rows.filter((r) => r.err.dueAt <= Date.now()).map((r) => r.entry.id);
  const drillPool = dueIds.length > 0 ? dueIds : rows.map((r) => r.entry.id);

  el.innerHTML = `
    <div class="gh-shell view-pad view-pad--mid">
      <h1 class="gh-rise" style="font-family:var(--font-serif);font-size:30px;font-weight:500">${t(lang, 'errorsHeading')}</h1>
      <p class="setup-sub" style="line-height:1.6">${t(lang, 'errorsIntro')}</p>

      ${rows.length === 0 ? `
        <div class="empty-note">${t(lang, 'errorsEmpty')}</div>` : `
        <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
          <button class="btn btn--primary btn--sm" id="gh-er-drill">${icon('target', 15)} ${dueIds.length > 0 ? t(lang, 'drillDue') : t(lang, 'drillAll')}</button>
          <span class="muted gh-nums" style="font-size:13px">${dueIds.length} ${t(lang, 'dueNow').toLowerCase()} · ${rows.length} ${t(lang, 'errorsLabel')}</span>
        </div>
        <ul class="list-card">
          ${rows
            .map(({ entry, err }) => {
              const due = err.dueAt <= Date.now();
              const chip = isNounEntry(entry)
                ? genderChip(entry.gender)
                : entryCase(entry) != null
                  ? caseChip(entryCase(entry), course.type)
                  : kindChip(entry, lang);
              const marks = isVerbEntry(entry) && entry.separable ? sepMark() : '';
              const page = entryPage(entry);
              const term = isNounEntry(entry) ? `${articleOf(entry.gender)} ${entryTerm(entry)}` : entryTerm(entry);
              return `
              <li class="row err-row">
                <div class="row-body">
                  <div class="row-term-line">
                    <span class="fb-term-row">${marks}<span class="row-term">${escapeHtml(term)}</span></span>
                    ${chip}
                    <span class="row-meaning">${escapeHtml(entryMeaning(entry))}</span>
                  </div>
                  ${entryExample(entry) ? `<p class="row-example">${escapeHtml(entryExample(entry))}</p>` : ''}
                  ${entryExampleEn(entry) ? `<p class="row-example-en">${escapeHtml(entryExampleEn(entry))}</p>` : ''}
                </div>
                <div class="err-side">
                  <span class="due-chip ${due ? 'is-due' : ''}">${dueLabel(lang, err.dueAt)}</span>
                  <span class="err-misses gh-nums">${err.misses} ${t(lang, 'missesLabel')}</span>
                  <div style="display:flex;gap:4px;justify-content:flex-end;margin-top:6px">
                    ${speakBtn(entryTerm(entry), t(lang, 'listen'))}
                    ${page && hasBook ? `<button class="pagebtn gh-nums" data-page="${page}">${t(lang, 'pageShort')} ${page}</button>` : ''}
                  </div>
                </div>
              </li>`;
            })
            .join('')}
        </ul>`}
    </div>`;

  el.querySelector('#gh-er-drill')?.addEventListener('click', () =>
    ctx.go({ name: 'practice', courseId: course.id, unitIds: drillPool, errorDrill: true }),
  );
  el.querySelectorAll('[data-page]').forEach((b) =>
    b.addEventListener('click', () => ctx.go({ name: 'book', courseId: course.id, page: Number(b.dataset.page) })),
  );
}
