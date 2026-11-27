// The signature: the book's own legend, carried through every screen.
// A filled amber dot = Dativ, a small teal arrowhead = Akkusativ,
// scissors = separable verb. Nouns use the classroom convention:
// slate = der, red = die, green = das.

import { icon, akkArrow } from './icons.js';
import { articleOf } from './entries.js';
import { t } from './i18n.js';

export function dativDot(size = '') {
  return `<span class="mark-dot ${size === 'sm' ? 'mark-dot--sm' : ''}" aria-hidden="true"></span>`;
}

export function caseMarks(pattern, size = 'md') {
  const sm = size === 'sm';
  const dot = sm ? dativDot('sm') : dativDot();
  const arrow = akkArrow(sm ? 11 : 13);
  let inner = '';
  if (pattern === 'D' || pattern === 'DA') inner += dot;
  if (pattern === 'A' || pattern === 'DA') inner += arrow;
  return `<span class="case-marks" aria-hidden="true">${inner}</span>`;
}

export function genderMark(g, size = 'md') {
  return `<span class="mark-sq mark-sq--${g} ${size === 'sm' ? 'mark-sq--sm' : ''}" aria-hidden="true"></span>`;
}

export function sepMark() {
  return `<span class="scissors-mark">${icon('scissors', 14)}</span>`;
}

/** Text chip used in exercises, feedback and lists. */
export function caseChip(pattern, courseType) {
  const isD = pattern === 'D' || pattern === 'DA';
  const isA = pattern === 'A' || pattern === 'DA';
  const label =
    pattern === 'D' ? 'Dativ' : pattern === 'A' ? 'Akkusativ' : courseType === 'preplist' ? 'Dativ oder Akkusativ' : 'Dativ + Akkusativ';
  const marks = (isD ? dativDot('sm') : '') + (isA ? akkArrow(11) : '');
  return `<span class="casechip">${marks}${label}</span>`;
}

export function genderChip(g) {
  return `<span class="genderchip genderchip--${g}">${articleOf(g)} · ${g === 'm' ? 'maskulin' : g === 'f' ? 'feminin' : 'neutrum'}</span>`;
}

/** A small chip for bookcourse entries: unit tag + kind. */
export function kindChip(e, lang) {
  const tag = escapeHtml(e.tag || '');
  if ('prompt' in e) return `<span class="casechip">${tag} · ${t(lang, 'drillsLabel')}</span>`;
  if ('rule' in e) return `<span class="casechip">${tag} · ${t(lang, 'grammarLabel')}</span>`;
  if ('term' in e) return `<span class="casechip">${tag}</span>`;
  return '';
}

/** The legend row, matching the course type. */
export function legendRow(lang, courseType) {
  if (courseType === 'bookcourse') {
    return `<div class="legend-row">
      <span>${t(lang, 'vocabLabel')} A–J</span>
      <span>${t(lang, 'grammarLabel')} K–Q</span>
      <span>${t(lang, 'drillsLabel')}</span>
    </div>`;
  }
  if (courseType === 'nounlist') {
    return `<div class="legend-row">
      <span>${genderMark('m')} der — maskulin</span>
      <span>${genderMark('f')} die — feminin</span>
      <span>${genderMark('n')} das — neutral</span>
    </div>`;
  }
  const sepLabel = courseType === 'preplist' ? t(lang, 'legendWechsel') : t(lang, 'legendSep');
  return `<div class="legend-row">
    <span>${dativDot()} Dativ</span>
    <span>${akkArrow(13)} Akkusativ</span>
    <span>${icon('scissors', 14)} ${sepLabel}</span>
  </div>`;
}

/** Small speaker button; `text` is spoken on click (delegated in app.js). */
export function speakBtn(text, label) {
  return `<button type="button" class="speak-btn" data-speak="${escapeAttr(text)}" title="${label}" aria-label="${label}">${icon('volume', 15)}</button>`;
}

export function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
