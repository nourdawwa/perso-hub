// Flashcards: flip cards with a know-it marking system. The flip is one of
// the two rich moments of the course; everything around it stays quiet.
// Noun fronts show the bare noun — the article is what you must recall.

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
import { caseChip, caseMarks, genderChip, genderMark, kindChip, sepMark, speakBtn, escapeHtml } from '../markers.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;
  const p = ctx.progress;

  const initialDeck = shuffle(poolForUnits(course, ctx.view.unitIds));
  const local = { deck: [...initialDeck], pos: 0, flipped: false, knownThisRun: 0 };

  const start = () => {
    local.deck = shuffle(initialDeck);
    local.pos = 0;
    local.flipped = false;
    local.knownThisRun = 0;
    render();
  };

  const finish = () => ctx.go({ name: 'course', courseId: course.id });

  function render() {
    if (initialDeck.length === 0) {
      el.innerHTML = `<div class="gh-shell view-pad"><p class="muted" style="padding-block:64px">${t(lang, 'noResults')}</p></div>`;
      return;
    }
    if (local.pos >= local.deck.length) return renderSummary();
    renderCard();
  }

  function renderSummary() {
    el.innerHTML = `
      <div class="gh-shell view-pad summary-screen gh-rise" style="padding-top:48px;max-width:576px">
        <h1>${t(lang, 'deckDone')}</h1>
        <p class="setup-sub gh-nums">${local.knownThisRun} ${t(lang, 'knownCount')}</p>
        <div class="actions-row">
          <button class="btn btn--primary" id="gh-fc-again">${icon('rotate-ccw', 15)} ${t(lang, 'again')}</button>
          <button class="btn btn--outline" id="gh-fc-home">${t(lang, 'backToCoursePage')}</button>
        </div>
      </div>`;
    el.querySelector('#gh-fc-again').addEventListener('click', start);
    el.querySelector('#gh-fc-home').addEventListener('click', finish);
  }

  function renderCard() {
    const card = local.deck[local.pos];
    const isKnown = Boolean(p.known[card.id]);
    const page = entryPage(card);
    const hasBook = Boolean(course.source?.pdf);

    let frontMarks;
    if (isVerbEntry(card)) frontMarks = `${card.separable ? sepMark() : ''}${caseMarks(card.case)}`;
    else if (isPrepEntry(card)) frontMarks = caseMarks(entryCase(card));
    else if (entryGender(card)) frontMarks = genderMark(entryGender(card));
    else frontMarks = kindChip(card, lang);

    // Verb-pattern fronts show the bare verb — the preposition is what you recall.
    // Drill fronts show the book sentence with the gap.
    const frontTerm = isVerbPrepEntry(card)
      ? escapeHtml(card.verb)
      : isGapfillEntry(card)
        ? `<span class="fc-drill-prompt">${escapeHtml(card.prompt).replaceAll('___', '␣␣␣␣␣')}</span>`
        : escapeHtml(entryTerm(card));

    let backHead;
    if (isNounEntry(card)) {
      const art = articleOf(card.gender);
      backHead = `<span class="fc-back-verb" style="color:var(--${card.gender === 'm' ? 'masc' : card.gender === 'f' ? 'fem' : 'neut'})">${art}</span>
        <span class="fc-back-verb">${escapeHtml(entryTerm(card))}</span>`;
    } else {
      backHead = `<span class="fc-back-verb">${escapeHtml(entryTerm(card))}</span>`;
    }

    const backChip = isNounEntry(card)
      ? genderChip(card.gender)
      : entryCase(card) != null
        ? caseChip(entryCase(card), course.type)
        : kindChip(card, lang);
    const plural =
      isNounEntry(card) && entryPlural(card) && entryPlural(card) !== '-'
        ? `<span class="mono" style="font-size:12px;color:var(--muted-foreground)">${t(lang, 'pluralLabel')}: die ${escapeHtml(entryPlural(card))}</span>`
        : '';
    const ex2 =
      isPrepEntry(card) && card.example2
        ? `<p class="fc-back-ex">${escapeHtml(card.example2)}${card.example2En ? ` <span style="color:var(--muted-foreground);font-size:14px">— ${escapeHtml(card.example2En)}</span>` : ''}</p>`
        : '';

    el.innerHTML = `
      <div class="gh-shell view-pad" style="max-width:672px">
        <div class="fc-meta-row">
          <span class="gh-nums">${Math.min(local.pos + 1, local.deck.length)} ${t(lang, 'questionOf')} ${local.deck.length}</span>
          <span class="gh-nums">${local.knownThisRun} ${t(lang, 'knownCount')}</span>
        </div>

        <div class="fc-stage">
          <div class="fc-card ${local.flipped ? 'is-flipped' : ''}" id="gh-fc-card" role="button" tabindex="0" aria-label="${t(lang, 'flipHint')}">
            <div class="fc-face" aria-hidden="${local.flipped}">
              <div class="fc-top">
                <div class="fc-top-left">${frontMarks}</div>
                ${isKnown ? `<span style="color:var(--good);display:inline-flex">${icon('check', 16, 2)}</span>` : ''}
              </div>
              <div class="fc-mid">
                <span class="fc-term">${frontTerm}</span>
              </div>
              <div style="display:flex;justify-content:center">
                ${speakBtn(isVerbPrepEntry(card) ? card.verb : entryTerm(card), t(lang, 'listen'))}
                <span class="fc-hint">${t(lang, 'flipHint')}</span>
              </div>
            </div>
            <div class="fc-face fc-face--back" aria-hidden="${!local.flipped}">
              <div class="fc-back-head">
                <span class="fc-top-left">${isVerbEntry(card) && card.separable ? sepMark() : ''}${backHead}</span>
                ${backChip}
                ${entryMeaning(card) ? `<span style="font-size:14px;color:var(--muted-foreground)">${escapeHtml(entryMeaning(card))}</span>` : ''}
                ${isGrammarEntry(card) && card.pattern ? `<span class="mono" style="font-size:12px;color:var(--muted-foreground)">${escapeHtml(card.pattern)}</span>` : ''}
                ${plural}
              </div>
              <div class="fc-back-body">
                ${entryExample(card) ? `<p class="fc-back-ex">${escapeHtml(entryExample(card))}</p>` : ''}
                ${ex2}
                ${entryExampleEn(card) ? `<p class="fc-back-ex-en">${escapeHtml(entryExampleEn(card))}</p>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                ${page && hasBook ? `<button class="pagebtn gh-nums" data-page="${page}">${t(lang, 'pageShort')} ${page}</button>` : ''}
                ${speakBtn(entryExample(card), t(lang, 'listen'))}
              </div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="btn btn--outline" id="gh-fc-again-card">${icon('rotate-ccw', 15)} ${t(lang, 'cardAgain')}</button>
          <button class="btn btn--primary" id="gh-fc-know">${icon('check', 15)} ${t(lang, 'knowIt')}</button>
        </div>

        ${local.flipped ? '' : `<button class="fc-reveal" id="gh-fc-reveal">${t(lang, 'showCard')} ${icon('arrow-right', 14)}</button>`}
      </div>`;

    // flip without re-rendering: the CSS 3D transition needs the same element
    const flipTo = (v) => {
      local.flipped = v;
      const cardEl = el.querySelector('#gh-fc-card');
      if (!cardEl) return render();
      cardEl.classList.toggle('is-flipped', v);
      cardEl.querySelector('.fc-face').setAttribute('aria-hidden', String(v));
      cardEl.querySelector('.fc-face--back').setAttribute('aria-hidden', String(!v));
      const reveal = el.querySelector('#gh-fc-reveal');
      if (v && reveal) reveal.remove();
    };

    const cardEl = el.querySelector('#gh-fc-card');
    cardEl.addEventListener('click', () => flipTo(!local.flipped));
    cardEl.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        flipTo(!local.flipped);
      }
    });
    el.querySelector('#gh-fc-reveal')?.addEventListener('click', () => flipTo(true));

    const mark = (known) => {
      if (known) {
        ctx.known(card.id, true);
        local.knownThisRun += 1;
        local.pos += 1;
        local.flipped = false;
      } else {
        // "again": card goes to the back of the deck
        local.deck = [...local.deck, card];
        local.pos += 1;
        local.flipped = false;
      }
      render();
    };
    el.querySelector('#gh-fc-again-card').addEventListener('click', () => mark(false));
    el.querySelector('#gh-fc-know').addEventListener('click', () => mark(true));

    el.querySelector('[data-page]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ctx.go({ name: 'book', courseId: course.id, page: Number(ev.currentTarget.dataset.page) });
    });
  }

  render();
}
