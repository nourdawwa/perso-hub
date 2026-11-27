// Quiz: graded round, no feedback until the end — the supervised-exam feel.
// Wrong answers feed the same error log. Typed questions store the raw
// string and are graded at submit, next to the multiple-choice answers.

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

const PASS_AT = 0.8;
const UMLAUTS = ['ä', 'ö', 'ü', 'ß'];

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;

  const pool = poolForUnits(course, ctx.view.unitIds);
  const local = { session: null, index: 0, picked: [], submitted: false };

  const sizes = [...new Set([10, 20, Math.min(30, pool.length)].filter((n) => n > 0))];

  const start = (count) => {
    const due = new Set(dueErrorIds(p));
    const practiced = new Set(Object.keys(p.answers));
    local.session = buildSession(pool, count, due, practiced, course.type);
    local.index = 0;
    local.picked = new Array(count).fill(null);
    local.submitted = false;
    render();
  };

  const finish = () => ctx.go({ name: 'course', courseId: course.id });

  /** Grade one exercise against the stored answer (index or typed string). */
  function isRight(ex, ans) {
    if (ans === null || ans === undefined) return false;
    if (ex.kind === 'typing') return checkTyped(String(ans), ex.answer);
    return ans === ex.answerIndex;
  }

  function render() {
    if (pool.length === 0) {
      el.innerHTML = `<div class="gh-shell view-pad"><p class="muted" style="padding-block:64px">${t(lang, 'noResults')}</p></div>`;
      return;
    }
    if (!local.session) return renderSetup();
    if (local.submitted) return renderResult();
    renderQuestion();
  }

  function renderSetup() {
    const countLabel =
      course.type === 'verbpreplist' ? t(lang, 'patternsLabel') : course.type === 'bookcourse' ? t(lang, 'itemsLabel') : course.type === 'verblist' ? t(lang, 'verbsLabel') : course.type === 'preplist' ? t(lang, 'prepsLabel') : t(lang, 'nounsLabel');
    el.innerHTML = `
      <div class="gh-shell view-pad view-pad--narrow gh-rise">
        <h1 style="font-family:var(--font-serif);font-size:30px;font-weight:500">${t(lang, 'quizHeading')}</h1>
        <p class="setup-sub">${t(lang, 'passAt')} · ${pool.length} ${countLabel}</p>
        <p class="setup-label">${t(lang, 'questionsLabel')}</p>
        <div class="quiz-sizes">
          ${sizes.map((n) => `<button class="quiz-size-btn gh-nums" data-size="${n}">${n}</button>`).join('')}
        </div>
        <button class="btn btn--quiet" id="gh-qz-back" style="margin-top:32px">${t(lang, 'backToCoursePage')}</button>
      </div>`;
    el.querySelectorAll('[data-size]').forEach((b) => b.addEventListener('click', () => start(Number(b.dataset.size))));
    el.querySelector('#gh-qz-back').addEventListener('click', finish);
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
    const current = local.picked[local.index];
    const answeredNow = current !== null && current !== '';

    el.innerHTML = `
      <div class="gh-shell view-pad" style="max-width:672px">
        <div class="q-meta-row">
          <span class="gh-nums">${t(lang, 'questionLabel')} ${local.index + 1} ${t(lang, 'questionOf')} ${local.session.length}</span>
          <span class="gh-nums">${t(lang, 'answerWord')} ${local.picked.filter((a) => a !== null && a !== '').length} / ${local.session.length}</span>
        </div>
        <div class="gh-progress gh-progress--thin q-progress">
          <div class="gh-progress-fill" style="width:${((local.index + 1) / local.session.length) * 100}%"></div>
        </div>

        <div class="gh-rise" style="margin-top:32px">
          <p class="prompt-label">${promptLabel(ex)}</p>
          ${promptHtml(ex)}

          ${ex.kind === 'typing' ? `
            <div class="typing-box">
              <div class="typing-input-row">
                <input class="typing-input" id="gh-qz-type" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                  placeholder="…" value="${escapeHtml(typeof current === 'string' ? current : '')}" />
              </div>
              <div class="keycap-row">
                ${UMLAUTS.map((u) => `<button class="keycap" data-umlaut="${u}">${u}</button>`).join('')}
              </div>
            </div>` : `
            <div class="opts" role="group" aria-label="Options">
              ${ex.options
                .map((opt, i) => {
                  const selected = current === i;
                  const cls = `opt ${selected ? 'is-picked' : ''} ${ex.kind === 'case' || ex.kind === 'gender' ? 'opt--case' : ''}`;
                  return `<button class="${cls}" data-opt="${i}">${optionInner(ex, opt)}</button>`;
                })
                .join('')}
            </div>`}

          <div class="q-nav-row">
            <button class="btn btn--quiet btn--sm" id="gh-qz-prev" ${local.index === 0 ? 'disabled style="opacity:0.4"' : ''}>
              ${icon('arrow-left', 14)} ${t(lang, 'back')}
            </button>
            <button class="btn btn--primary btn--sm" id="gh-qz-next" ${answeredNow ? '' : 'disabled'}>
              ${local.index + 1 === local.session.length ? t(lang, 'submitQuiz') : t(lang, 'next')} ${icon('arrow-right', 14)}
            </button>
          </div>
        </div>
      </div>`;

    if (ex.kind === 'typing') {
      const input = el.querySelector('#gh-qz-type');
      input.addEventListener('input', () => {
        local.picked[local.index] = input.value;
        el.querySelector('#gh-qz-next').disabled = !input.value.trim();
      });
      el.querySelectorAll('[data-umlaut]').forEach((b) =>
        b.addEventListener('click', () => {
          const pos = input.selectionStart ?? input.value.length;
          input.value = input.value.slice(0, pos) + b.dataset.umlaut + input.value.slice(input.selectionEnd ?? pos);
          local.picked[local.index] = input.value;
          el.querySelector('#gh-qz-next').disabled = !input.value.trim();
          input.focus();
          input.setSelectionRange(pos + 1, pos + 1);
        }),
      );
      if (answeredNow) input.focus();
    } else {
      el.querySelectorAll('[data-opt]').forEach((b) =>
        b.addEventListener('click', () => {
          local.picked[local.index] = Number(b.dataset.opt);
          render();
        }),
      );
    }

    el.querySelector('#gh-qz-prev').addEventListener('click', () => {
      if (local.index > 0) { local.index -= 1; render(); }
    });
    el.querySelector('#gh-qz-next').addEventListener('click', () => {
      if (local.index + 1 < local.session.length) {
        local.index += 1;
        render();
      } else {
        // submit: record every answered question exactly once
        let right = 0;
        local.session.forEach((ex2, i) => {
          const ans = local.picked[i];
          if (ans !== null && ans !== '') {
            const ok = isRight(ex2, ans);
            if (ok) right++;
            ctx.answer(ex2.entry.id, ok);
          }
        });
        ctx.quizDone(right, local.session.length);
        local.submitted = true;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function renderResult() {
    const right = local.session.reduce((acc, ex, i) => acc + (isRight(ex, local.picked[i]) ? 1 : 0), 0);
    const pct = Math.round((right / local.session.length) * 100);
    const passed = pct / 100 >= PASS_AT;
    const wrongs = local.session.filter((ex, i) => !isRight(ex, local.picked[i]));
    const hasBook = Boolean(course.source?.pdf);

    el.innerHTML = `
      <div class="gh-shell view-pad gh-rise" style="max-width:672px;padding-top:40px">
        <h1 style="font-family:var(--font-serif);font-size:30px;font-weight:500">${t(lang, 'quizResult')}</h1>
        <div class="score-row">
          <span class="score-big score-big--xl gh-nums">${pct}%</span>
          <span class="pass-badge ${passed ? 'is-pass' : 'is-fail'}">${passed ? t(lang, 'passed') : t(lang, 'notPassed')}</span>
        </div>
        <p class="setup-sub gh-nums">${right} / ${local.session.length} · ${t(lang, 'passAt')}</p>

        ${wrongs.length > 0 ? `
          <section style="margin-top:32px">
            <h2 class="gh-section-title">${t(lang, 'reviewWrongs')}</h2>
            <ul class="review-list">
              ${wrongs
                .map((ex) => {
                  const i = local.session.indexOf(ex);
                  const e = ex.entry;
                  const chip = isNounEntry(e)
                    ? genderChip(e.gender)
                    : entryCase(e) != null
                      ? caseChip(entryCase(e), course.type)
                      : kindChip(e, lang);
                  const marks = isVerbEntry(e) && e.separable ? sepMark() : '';
                  const your = local.picked[i];
                  const yourText =
                    your === null || your === ''
                      ? '—'
                      : ex.kind === 'typing'
                        ? your
                        : ex.options[Number(your)];
                  const answerText = ex.kind === 'typing' ? ex.answer : ex.options[ex.answerIndex];
                  const page = entryPage(e);
                  return `
                  <li class="row err-row">
                    <div class="row-body">
                      <div class="row-term-line">
                        <span class="fb-term-row">${marks}<span class="row-term">${escapeHtml(isNounEntry(e) ? `${articleOf(e.gender)} ${entryTerm(e)}` : entryTerm(e))}</span></span>
                        ${chip}
                        <span class="row-meaning">${escapeHtml(entryMeaning(e))}</span>
                      </div>
                      <p class="review-answers">
                        ${t(lang, 'yourAnswer')}: <span class="is-bad">${escapeHtml(String(yourText))}</span> ·
                        ${t(lang, 'answerWord')}: <span class="is-good">${escapeHtml(String(answerText))}</span>
                      </p>
                      ${entryExample(e) ? `<p class="row-example">${escapeHtml(entryExample(e))}</p>` : ''}
                      ${entryExampleEn(e) ? `<p class="row-example-en">${escapeHtml(entryExampleEn(e))}</p>` : ''}
                      <div style="display:flex;gap:6px;margin-top:6px">
                        ${speakBtn(entryTerm(e), t(lang, 'listen'))}
                        ${page && hasBook ? `<button class="pagebtn gh-nums" data-page="${page}">${t(lang, 'pageShort')} ${page}</button>` : ''}
                      </div>
                    </div>
                  </li>`;
                })
                .join('')}
            </ul>
          </section>` : ''}

        <div class="actions-row">
          <button class="btn btn--primary" id="gh-qz-retry">${icon('rotate-ccw', 15)} ${t(lang, 'retryQuiz')}</button>
          ${wrongs.length > 0 ? `<button class="btn btn--outline" id="gh-qz-errors">${icon('circle-alert', 15)} ${t(lang, 'navErrors')}</button>` : ''}
          <button class="btn btn--quiet" id="gh-qz-home">${t(lang, 'backToCoursePage')}</button>
        </div>
      </div>`;

    el.querySelector('#gh-qz-retry').addEventListener('click', () => start(local.session.length));
    el.querySelector('#gh-qz-errors')?.addEventListener('click', () => ctx.go({ name: 'errors', courseId: course.id }));
    el.querySelector('#gh-qz-home').addEventListener('click', finish);
    el.querySelectorAll('[data-page]').forEach((b) =>
      b.addEventListener('click', () => ctx.go({ name: 'book', courseId: course.id, page: Number(b.dataset.page) })),
    );
  }

  render();
}
