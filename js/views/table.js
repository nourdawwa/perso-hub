// The reference table: all units + filters, or the study view for one unit.
// This is the course's bright element — the book's list, rebuilt. One view
// renders all three course kinds; only the marks and filter chips differ.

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
  entryPlural,
  entrySeparable,
  entryTerm,
  isGapfillEntry,
  isGrammarEntry,
  isNounEntry,
  isPrepEntry,
  isVocabEntry,
  isVerbEntry,
  isVerbPrepEntry,
  unitEntries,
} from '../entries.js';
import { caseMarks, genderMark, kindChip, legendRow, sepMark, speakBtn, escapeHtml } from '../markers.js';

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;

  const state = { query: '', primary: 'all', status: 'all' };
  const unit = ctx.view.unitId ? course.units.find((u) => u.id === ctx.view.unitId) : null;
  const entries = unitEntries(course, unit?.id);
  const countLabel =course.type === 'verbpreplist' ? t(lang, 'patternsLabel') : course.type === 'bookcourse' ? t(lang, 'itemsLabel') : course.type === 'verblist' ? t(lang, 'verbsLabel') : course.type === 'preplist' ? t(lang, 'prepsLabel') : t(lang, 'nounsLabel');

  el.innerHTML = `
    <div class="gh-shell view-pad">
      <header class="gh-rise">
        <div class="table-head">
          <div>
            ${unit
              ? `<div class="meta-line">${t(lang, 'unitLabel')} ${course.units.findIndex((u) => u.id === unit.id) + 1} / ${course.units.length}</div>
                 <h1 class="table-title" style="margin-top:4px">${escapeHtml(unit.title[lang])}</h1>
                 <p class="table-sub gh-nums">${entries.length} ${t(lang, 'entriesInUnit')}</p>`
              : `<h1 class="table-title">${t(lang, 'navTable')}</h1>
                 <p class="table-sub gh-nums">${course.entries.length} ${countLabel} · ${course.units.length} ${t(lang, 'unitsLabel')}</p>`}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn--primary btn--sm" id="gh-tbl-practice">${icon('target', 14)} ${unit ? t(lang, 'practiceUnit') : t(lang, 'startPractice')}</button>
            <button class="btn btn--outline btn--sm" id="gh-tbl-flash">${icon('layers', 14)} ${t(lang, 'flashcardsUnit')}</button>
            ${unit ? '' : `<button class="btn btn--outline btn--sm" id="gh-tbl-back">${icon('arrow-left', 14)} ${t(lang, 'backToCoursePage')}</button>`}
          </div>
        </div>
        <div class="table-legend">${legendRow(lang, course.type)}</div>
      </header>

      <div class="filters-row">
        <div class="search-box">
          <span class="search-icon">${icon('search', 15)}</span>
          <input class="gh-input" id="gh-tbl-search" type="search" placeholder="${t(lang, 'searchPh')}" autocomplete="off" />
        </div>
        <div class="filter-group" role="group" aria-label="Case filter" id="gh-tbl-primary"></div>
        <div class="divider-v" aria-hidden="true"></div>
        <div class="filter-group" role="group" aria-label="Status filter" id="gh-tbl-status"></div>
      </div>

      <div class="list-card" id="gh-tbl-list"></div>

      ${unit
        ? `<div class="actions-row">
            <button class="btn btn--primary" id="gh-tbl-practice2">${t(lang, 'startPractice')} ${icon('arrow-right', 15)}</button>
            <button class="btn btn--outline" id="gh-tbl-flash2">${icon('layers', 15)} ${t(lang, 'flashcardsUnit')}</button>
            <button class="btn btn--outline" id="gh-tbl-back2">${t(lang, 'backToCoursePage')}</button>
          </div>`
        : ''}
    </div>
  `;

  // ---- filters ----
  const primaryFilters =
    course.type === 'nounlist'
      ? [
          { key: 'all', label: t(lang, 'filterAll') },
          { key: 'm', label: 'der', mark: () => genderMark('m', 'sm') },
          { key: 'f', label: 'die', mark: () => genderMark('f', 'sm') },
          { key: 'n', label: 'das', mark: () => genderMark('n', 'sm') },
        ]
      : course.type === 'bookcourse'
        ? [
            { key: 'all', label: t(lang, 'filterAll') },
            { key: 'vocab', label: t(lang, 'vocabLabel') },
            { key: 'grammar', label: t(lang, 'grammarLabel') },
            { key: 'drill', label: t(lang, 'drillsLabel') },
          ]
        : course.type === 'verbpreplist'
          ? [
              { key: 'all', label: t(lang, 'filterAll') },
              { key: 'D', label: 'Dativ', mark: () => caseMarks('D', 'sm') },
              { key: 'A', label: 'Akkusativ', mark: () => caseMarks('A', 'sm') },
            ]
          : [
              { key: 'all', label: t(lang, 'filterAll') },
              { key: 'D', label: 'Dativ', mark: () => caseMarks('D', 'sm') },
              { key: 'A', label: 'Akkusativ', mark: () => caseMarks('A', 'sm') },
              { key: 'DA', label: course.type === 'preplist' ? 'D + A' : 'D + A', mark: () => caseMarks('DA', 'sm') },
            ];
  const statusFilters = [
    { key: 'all', label: t(lang, 'filterAll') },
    { key: 'new', label: t(lang, 'filterNew') },
    { key: 'known', label: t(lang, 'filterKnown') },
    { key: 'wrong', label: t(lang, 'filterWrong') },
  ];

  const primaryBox = el.querySelector('#gh-tbl-primary');
  const statusBox = el.querySelector('#gh-tbl-status');
  const listBox = el.querySelector('#gh-tbl-list');

  function renderChips() {
    primaryBox.innerHTML = primaryFilters
      .map(
        (f) =>
          `<button class="chip ${state.primary === f.key ? 'is-active' : ''}" data-primary="${f.key}">${f.mark ? f.mark() : ''}${f.label}</button>`,
      )
      .join('');
    statusBox.innerHTML = statusFilters
      .map((f) => `<button class="chip ${state.status === f.key ? 'is-active' : ''}" data-status="${f.key}">${f.label}</button>`)
      .join('');
    primaryBox.querySelectorAll('[data-primary]').forEach((b) =>
      b.addEventListener('click', () => {
        state.primary = b.dataset.primary;
        renderChips();
        renderList();
      }),
    );
    statusBox.querySelectorAll('[data-status]').forEach((b) =>
      b.addEventListener('click', () => {
        state.status = b.dataset.status;
        renderChips();
        renderList();
      }),
    );
  }

  function filtered() {
    const q = state.query.trim().toLowerCase();
    return entries.filter((e) => {
      const c = entryCase(e);
      const g = entryGender(e);
      if (course.type === 'bookcourse') {
        if (state.primary === 'vocab' && !isVocabEntry(e)) return false;
        if (state.primary === 'grammar' && !isGrammarEntry(e)) return false;
        if (state.primary === 'drill' && !isGapfillEntry(e)) return false;
      } else if (course.type === 'nounlist') {
        if (state.primary !== 'all' && g !== state.primary) return false;
      } else if (state.primary !== 'all' && c !== state.primary) return false;
      if (state.status === 'known' && !p.known[e.id]) return false;
      if (state.status === 'wrong' && !p.errors[e.id]) return false;
      if (state.status === 'new' && p.answers[e.id]) return false;
      if (q) {
        const hay = `${entryTerm(e)} ${entryExample(e)} ${entryMeaning(e)} ${entryExampleEn(e)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderList() {
    const rows = filtered();
    if (rows.length === 0) {
      listBox.innerHTML = `<p class="list-empty">${t(lang, 'noResults')}</p>`;
      return;
    }
    listBox.innerHTML = `<ul>${rows.map((e) => rowHtml(e)).join('')}</ul>`;
    listBox.querySelectorAll('[data-page]').forEach((b) =>
      b.addEventListener('click', () => ctx.go({ name: 'book', courseId: course.id, page: Number(b.dataset.page) })),
    );
  }

  function rowHtml(e) {
    const isKnown = Boolean(p.known[e.id]);
    const isWrong = Boolean(p.errors[e.id]);
    const page = entryPage(e);
    const hasBook = Boolean(course.source?.pdf);

    let marks;
    if (isVerbEntry(e)) marks = `${entrySeparable(e) ? sepMark() : '<span style="width:14px"></span>'}${caseMarks(e.case)}`;
    else if (isPrepEntry(e)) marks = caseMarks(entryCase(e));
    else if (entryGender(e)) marks = genderMark(entryGender(e));
    else marks = '<span style="width:14px"></span>';

    let termLine;
    if (isNounEntry(e)) {
      const art = articleOf(e.gender);
      termLine = `<span class="row-term ${isWrong ? 'is-wrong' : ''}" style="color:var(--${e.gender === 'm' ? 'masc' : e.gender === 'f' ? 'fem' : 'neut'})">${art}</span>
        <span class="row-term ${isWrong ? 'is-wrong' : ''}">${escapeHtml(entryTerm(e))}</span>`;
    } else if (isVerbPrepEntry(e)) {
      termLine = `<span class="row-term ${isWrong ? 'is-wrong' : ''}">${escapeHtml(e.verb)} <span style="color:var(--${e.case === 'D' ? 'dativ' : 'akkusativ'})">${escapeHtml(e.preposition)}</span></span>`;
    } else {
      termLine = `<span class="row-term ${isWrong ? 'is-wrong' : ''}">${escapeHtml(entryTerm(e))}</span>`;
    }
    const tagChipHtml = kindChip(e, lang);

    const plural =
      isNounEntry(e) && entryPlural(e) && entryPlural(e) !== '-'
        ? `<span class="mono" style="font-size:12px;color:var(--muted-foreground)">${t(lang, 'pluralLabel')}: die ${escapeHtml(entryPlural(e))}</span>`
        : '';

    const ex2 =
      isPrepEntry(e) && e.example2
        ? `<p class="row-example">${escapeHtml(e.example2)}${e.example2En ? ` <span style="color:var(--muted-foreground)">— ${escapeHtml(e.example2En)}</span>` : ''}</p>`
        : '';

    return `
      <li class="row">
        <div class="row-marks">${marks}</div>
        <div class="row-body">
          <div class="row-term-line">
            ${termLine}
            ${tagChipHtml}
            ${entryMeaning(e) ? `<span class="row-meaning">${escapeHtml(entryMeaning(e))}</span>` : ''}
            ${plural}
            ${isKnown ? `<span class="row-known">${t(lang, 'filterKnown').toLowerCase()}</span>` : ''}
          </div>
          ${entryExample(e) ? `<p class="row-example">${escapeHtml(entryExample(e))}</p>` : ''}
          ${ex2}
          ${entryExampleEn(e) ? `<p class="row-example-en">${escapeHtml(entryExampleEn(e))}</p>` : ''}
        </div>
        <div class="row-actions">
          ${speakBtn(entryTerm(e), t(lang, 'listen'))}
          ${page && hasBook ? `<button class="pagebtn gh-nums" data-page="${page}" title="${t(lang, 'goToPage')}">${t(lang, 'pageShort')} ${page}</button>` : ''}
        </div>
      </li>`;
  }

  el.querySelector('#gh-tbl-search').addEventListener('input', (ev) => {
    state.query = ev.target.value;
    renderList();
  });

  const unitIds = unit ? [unit.id] : course.units.map((u) => u.id);
  const nav = (name) => ctx.go({ name, courseId: course.id, unitIds });
  const onPractice = () => nav('practice');
  const onFlash = () => nav('flashcards');
  const onBack = () => ctx.go({ name: 'course', courseId: course.id });
  el.querySelector('#gh-tbl-practice').addEventListener('click', onPractice);
  el.querySelector('#gh-tbl-flash').addEventListener('click', onFlash);
  el.querySelector('#gh-tbl-back')?.addEventListener('click', onBack);
  el.querySelector('#gh-tbl-practice2')?.addEventListener('click', onPractice);
  el.querySelector('#gh-tbl-flash2')?.addEventListener('click', onFlash);
  el.querySelector('#gh-tbl-back2')?.addEventListener('click', onBack);

  renderChips();
  renderList();
}
