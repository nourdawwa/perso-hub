// Practice: a stream of generated questions with instant feedback.
// Wrong answers enter the spaced-repetition error log (1/3/7 days).
// Kinds: case, gender, de-en, en-de, cloze (fill the blank), typing.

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
  isGapfillEntry,
  isGrammarEntry,
  isNounEntry,
  isPrepEntry,
  isVocabEntry,
  isVerbEntry,
  isVerbPrepEntry,
  poolForUnits,
} from '../entries.js';
import { buildSession, checkTyped } from '../exercises.js';
import { caseChip, caseMarks, genderChip, genderMark, kindChip, sepMark, speakBtn, escapeHtml } from '../markers.js';
import { dueErrorIds } from '../storage.js';

const SESSION_SIZE = 15;
const UMLAUTS = ['ä', 'ö', 'ü', 'ß'];

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;

  // For error drills, unitIds actually contains ENTRY ids (from the error
  // log), already picked as due-or-all by the errors view — no extra filter.
  const unitPool = ctx.view.errorDrill
    ? course.entries.filter((e) => ctx.view.unitIds.includes(e.id))
    : poolForUnits(course, ctx.view.unitIds);
  const dueIds = new Set(dueErrorIds(p));
  const pool = unitPool;
  const countLabel =
    course.type === 'verbpreplist' ? t(lang, 'patternsLabel') : course.type === 'bookcourse' ? t(lang, 'itemsLabel') : course.type === 'verblist' ? t(lang, 'verbsLabel') : course.type === 'preplist' ? t(lang, 'prepsLabel') : t(lang, 'nounsLabel');

  const local = { session: null, index: 0, picked: null, typed: '', score: { right: 0, total: 0 } };

  const start = () => {
    const practiced = new Set(Object.keys(p.answers));
    const size = Math.min(SESSION_SIZE, pool.length);
    local.session = buildSession(pool, size, dueIds, practiced, course.type);
    local.index = 0;
    local.picked = null;
    local.typed = '';
    local.score = { right: 0, total: 0 };
    render();
  };

  const finish = () => ctx.go({ name: 'course', courseId: course.id });

  function render() {
    if (pool.length === 0) {
      el.innerHTML = `<div class="gh-shell view-pad"><p class="muted" style="padding-block:64px">${t(lang, 'noResults')}</p></div>`;
      return;
    }
    if (!local.session) return renderSetup();
    if (local.index >= local.session.length) return renderSummary();
    renderQuestion();
  }

  function renderSetup() {
    const scopeUnits = course.units.filter((u) => ctx.view.unitIds.includes(u.id));
    el.innerHTML = `
      <div class="gh-shell view-pad view-pad--narrow gh-rise">
        <h1 style="font-family:var(--font-serif);font-size:30px;font-weight:500">
          ${ctx.view.errorDrill ? t(lang, 'drillAll') : t(lang, 'practiceHeading')}
        </h1>
        <p class="setup-sub gh-nums">
          ${pool.length} ${countLabel}${ctx.view.errorDrill ? '' : ` · ${scopeUnits.length} ${t(lang, 'unitsLabel').toLowerCase()}`} ·
          ${SESSION_SIZE} ${t(lang, 'questionsPer')}
        </p>
        <div class="actions-row" style="margin-top:32px">
          <button class="btn btn--primary" id="gh-pr-start">${t(lang, 'startPractice')} ${icon('arrow-right', 16)}</button>
          <button class="btn btn--outline" id="gh-pr-back">${t(lang, 'backToCoursePage')}</button>
        </div>
      </div>`;
    el.querySelector('#gh-pr-start').addEventListener('click', start);
    el.querySelector('#gh-pr-back').addEventListener('click', finish);
  }

  function renderSummary() {
    const pct = local.score.total ? Math.round((local.score.right / local.score.total) * 100) : 0;
    el.innerHTML = `
      <div class="gh-shell view-pad summary-screen gh-rise" style="padding-top:48px;max-width:576px">
        <h1>${t(lang, 'sessionDone')}</h1>
        <div class="score-row">
          <span class="score-big gh-nums">${pct}%</span>
          <span class="score-sub gh-nums">${local.score.right} / ${local.score.total}</span>
        </div>
        <div class="actions-row">
          <button class="btn btn--primary" id="gh-pr-again">${icon('rotate-ccw', 15)} ${t(lang, 'again')}</button>
          <button class="btn btn--outline" id="gh-pr-home">${t(lang, 'backToCoursePage')}</button>
        </div>
      </div>`;
    el.querySelector('#gh-pr-again').addEventListener('click', start);
    el.querySelector('#gh-pr-home').addEventListener('click', finish);
  }

  function promptLabel(ex) {
    switch (ex.kind) {
      case 'case': return t(lang, 'caseQuestion');
      case 'gender': return t(lang, 'genderQuestion');
      case 'de-en': return t(lang, 'meaningQuestion');
      case 'en-de': return t(lang, 'whichVerbQuestion');
      case 'cloze': return t(lang, 'fillBlank');
      case 'gapfill': return ex.entry.mode === 'odd' ? t(lang, 'oddQuestion') : t(lang, 'gapQuestion');
      case 'rule': return t(lang, 'ruleQuestion');
      case 'typing':
        if (isGapfillEntry(ex.entry)) return t(lang, 'typeMissing');
        if (isNounEntry(ex.entry)) return t(lang, 'typeNoun');
        if (isVocabEntry(ex.entry)) return t(lang, 'typeWord');
        if (isPrepEntry(ex.entry)) return t(lang, 'typePrep');
        if (isVerbPrepEntry(ex.entry)) return t(lang, 'typePattern');
        return t(lang, 'typeVerb');
      default: return '';
    }
  }

  /** The big serif prompt line for the question. */
  function promptHtml(ex) {
    const e = ex.entry;
    const clozeLine = () =>
      `<p class="cloze-sentence">${escapeHtml(ex.clozeSentence).replaceAll('%%BLANK%%', '<span class="cloze-blank" aria-hidden="true">&nbsp;</span>')}</p>`;
    if (ex.kind === 'cloze') {
      return clozeLine();
    }
    if (ex.kind === 'gapfill') {
      return `${clozeLine()}${e.hint ? `<p class="hint-line">${escapeHtml(e.hint)}</p>` : ''}`;
    }
    if (ex.kind === 'rule') {
      return `
        <p class="cloze-sentence">${escapeHtml(e.example)}</p>
        <p class="row-example-en" style="margin-top:8px">${escapeHtml(e.exampleEn)}</p>`;
    }
    if (ex.kind === 'typing') {
      if (isGapfillEntry(e)) {
        return `<p class="cloze-sentence">${escapeHtml(e.prompt).replaceAll('___', '<span class="cloze-blank" aria-hidden="true">&nbsp;</span>')}</p>
          ${e.hint ? `<p class="hint-line">${escapeHtml(e.hint)}</p>` : ''}`;
      }
      return `
        <div class="prompt-row"><span class="prompt-term">${escapeHtml(entryMeaning(e))}</span></div>
        ${entryExample(e) ? `<p class="row-example" style="margin-top:10px">${escapeHtml(entryExample(e))}</p>` : ''}`;
    }
    if (ex.kind === 'gender') {
      return `<div class="prompt-row">
        <span class="prompt-term">${escapeHtml(entryTerm(e))}</span>
        <span class="prompt-meaning">${escapeHtml(entryMeaning(e))}</span>
      </div>`;
    }
    if (ex.kind === 'en-de') {
      return `<div class="prompt-row"><span class="prompt-term">${escapeHtml(entryMeaning(e))}</span></div>`;
    }
    // case + de-en: the German word with its marks
    const marks = isVerbEntry(e)
      ? `${e.separable ? sepMark() : ''}${caseMarks(e.case)}`
      : isPrepEntry(e)
        ? caseMarks(entryCase(e))
        : genderMark(entryGender(e));
    return `<div class="prompt-row">
      <span style="display:inline-flex;align-items:center;gap:8px">${marks}<span class="prompt-term">${escapeHtml(entryTerm(e))}</span></span>
      <span class="prompt-meaning">${escapeHtml(entryMeaning(e))}</span>
    </div>`;
  }

  function optionInner(ex, opt) {
    if (ex.kind === 'case') {
      const pat = opt === 'Dativ' ? 'D' : opt === 'Akkusativ' ? 'A' : 'DA';
      return `<span class="opt-inner">${caseMarks(pat, 'sm')}<span>${escapeHtml(opt)}</span></span>`;
    }
    if (ex.kind === 'gender') {
      const g = opt === 'der' ? 'm' : opt === 'die' ? 'f' : 'n';
      return `<span class="opt-inner">${genderMark(g, 'sm')}<span style="color:var(--${g === 'm' ? 'masc' : g === 'f' ? 'fem' : 'neut'})">${opt}</span></span>`;
    }
    return `<span class="opt-inner">${escapeHtml(opt)}</span>`;
  }

  function renderQuestion() {
    const ex = local.session[local.index];
    const answered = local.picked !== null;
    const correct = answered && (ex.kind === 'typing' ? local.picked === 1 : local.picked === ex.answerIndex);

    el.innerHTML = `
      <div class="gh-shell view-pad" style="max-width:672px">
        <div class="q-meta-row">
          <span class="gh-nums">${local.index + 1} ${t(lang, 'questionOf')} ${local.session.length}</span>
          <span class="gh-nums">${local.score.right} ${t(lang, 'correct').toLowerCase()}</span>
        </div>
        <div class="gh-progress gh-progress--thin q-progress">
          <div class="gh-progress-fill" style="width:${((local.index + (answered ? 1 : 0)) / local.session.length) * 100}%"></div>
        </div>

        <div class="gh-rise" style="margin-top:32px" data-qwrap>
          <p class="prompt-label">${promptLabel(ex)}</p>
          ${promptHtml(ex)}

          ${ex.kind === 'typing' ? typingHtml(ex, answered) : `
            <div class="opts" role="group" aria-label="Options">
              ${ex.options
                .map((opt, i) => {
                  let cls = 'opt';
                  let mark = '';
                  if (answered) {
                    if (i === ex.answerIndex) { cls += ' is-correct'; mark = `<span class="opt-mark" style="color:var(--good)">${icon('check', 16, 2)}</span>`; }
                    else if (i === local.picked) { cls += ' is-wrong'; mark = `<span class="opt-mark" style="color:var(--bad)">${icon('x', 16, 2)}</span>`; }
                    else cls += ' is-dimmed';
                  }
                  if (ex.kind === 'case' || ex.kind === 'gender') cls += ' opt--case';
                  return `<button class="${cls}" data-opt="${i}" ${answered ? 'disabled' : ''}>${optionInner(ex, opt)}${mark}</button>`;
                })
                .join('')}
            </div>`}

          ${answered ? feedbackHtml(ex, correct) : ''}
        </div>
      </div>`;

    if (!answered) {
      if (ex.kind === 'typing') wireTyping(ex);
      else {
        el.querySelectorAll('[data-opt]').forEach((b) =>
          b.addEventListener('click', () => {
            const i = Number(b.dataset.opt);
            local.picked = i;
            const isCorrect = i === ex.answerIndex;
            ctx.answer(ex.entry.id, isCorrect);
            local.score = {
              right: local.score.right + (isCorrect ? 1 : 0),
              total: local.score.total + 1,
            };
            render();
            setTimeout(() => el.querySelector('[data-feedback]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
          }),
        );
      }
    } else {
      const next = el.querySelector('[data-next]');
      next?.addEventListener('click', () => {
        local.index += 1;
        local.picked = null;
        local.typed = '';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  function typingHtml(ex, answered) {
    return `
      <div class="typing-box">
        <div class="typing-input-row">
          <input
            class="typing-input ${answered ? (local.picked === 1 ? 'is-good' : 'is-bad') : ''}"
            id="gh-type-input"
            type="text"
            autocomplete="off" autocapitalize="off" spellcheck="false"
            placeholder="…"
            ${answered ? 'disabled' : ''}
            value="${escapeHtml(local.typed)}" />
          <button class="btn btn--primary" id="gh-type-check" ${answered ? 'disabled' : ''}>${t(lang, 'checkBtn')}</button>
        </div>
        <div class="keycap-row">
          ${UMLAUTS.map((u) => `<button class="keycap" data-umlaut="${u}" ${answered ? 'disabled' : ''}>${u}</button>`).join('')}
        </div>
      </div>`;
  }

  function wireTyping(ex) {
    const input = el.querySelector('#gh-type-input');
    const check = () => {
      const val = input.value;
      if (!val.trim()) return;
      local.typed = val;
      const isCorrect = checkTyped(val, ex.answer);
      local.picked = isCorrect ? 1 : 0; // 1 = correct slot
      ctx.answer(ex.entry.id, isCorrect);
      local.score = { right: local.score.right + (isCorrect ? 1 : 0), total: local.score.total + 1 };
      render();
      setTimeout(() => el.querySelector('[data-feedback]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    };
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); check(); }
    });
    input.addEventListener('input', () => { local.typed = input.value; });
    el.querySelector('#gh-type-check').addEventListener('click', check);
    el.querySelectorAll('[data-umlaut]').forEach((b) =>
      b.addEventListener('click', () => {
        const pos = input.selectionStart ?? input.value.length;
        input.value = input.value.slice(0, pos) + b.dataset.umlaut + input.value.slice(input.selectionEnd ?? pos);
        local.typed = input.value;
        input.focus();
        input.setSelectionRange(pos + 1, pos + 1);
      }),
    );
    input.focus();
  }

  function feedbackHtml(ex, correct) {
    const e = ex.entry;
    const page = entryPage(e);
    const hasBook = Boolean(course.source?.pdf);
    const chip = isNounEntry(e)
      ? genderChip(e.gender)
      : entryCase(e) != null
        ? caseChip(entryCase(e), course.type)
        : kindChip(e, lang);
    const marks = isVerbEntry(e) && e.separable ? sepMark() : '';
    const answerText = ex.kind === 'typing' ? ex.answer : ex.options[ex.answerIndex];
    const typedShown = ex.kind === 'typing' ? `<span style="color:var(--bad)">${escapeHtml(local.typed || '—')}</span>` : `<span style="color:var(--bad)">${escapeHtml(ex.options[local.picked] ?? '—')}</span>`;

    return `
      <div class="feedback gh-rise" data-feedback>
        <div class="fb-head">
          ${correct
            ? `<span class="fb-good">${icon('check', 15, 2)} ${t(lang, 'correct')}</span>`
            : `<span class="fb-bad">${icon('x', 15, 2)} ${t(lang, 'notRight')}</span>`}
          ${correct ? '' : `<span class="fb-answer">${t(lang, 'answerWord')}: <b>${escapeHtml(answerText)}</b>${ex.kind === 'typing' ? '' : ` · ${t(lang, 'yourAnswer').toLowerCase()}: ${typedShown}`}</span>`}
        </div>
        <div class="fb-body">
          <span class="fb-term-row">${marks}<span class="fb-term">${escapeHtml(isNounEntry(e) ? `${articleOf(e.gender)} ${entryTerm(e)}` : entryTerm(e))}</span>${entryExample(e) ? speakBtn(entryExample(e), t(lang, 'listen')) : ''}</span>
          ${chip}
          ${entryMeaning(e) ? `<span style="font-size:13px;color:var(--muted-foreground)">${escapeHtml(entryMeaning(e))}</span>` : ''}
          ${isGrammarEntry(e) && e.pattern ? `<span class="mono" style="font-size:12px;color:var(--muted-foreground)">${escapeHtml(e.pattern)}</span>` : ''}
        </div>
        ${entryExample(e) ? `<p class="fb-ex">${escapeHtml(entryExample(e))}</p>` : ''}
        ${entryExampleEn(e) ? `<p class="fb-ex-en">${escapeHtml(entryExampleEn(e))}</p>` : ''}
        <div class="fb-actions">
          ${page && hasBook ? `<button class="pagebtn gh-nums" data-goto-page="${page}">${t(lang, 'pageShort')} ${page}</button>` : ''}
          <button class="btn btn--primary btn--sm" data-next>
            ${local.index + 1 === local.session.length ? t(lang, 'finish') : t(lang, 'next')} ${icon('arrow-right', 14)}
          </button>
        </div>
      </div>`;
  }

  el.addEventListener('click', (ev) => {
    const pg = ev.target.closest('[data-goto-page]');
    if (pg) ctx.go({ name: 'book', courseId: course.id, page: Number(pg.dataset.gotoPage) });
  });

  render();
}
