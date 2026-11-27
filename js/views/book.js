// Book viewer: the course's source PDF with page navigation. Entry page
// buttons deep-link to the exact page.

import { assetUrl } from '../courses.js';
import { t } from '../i18n.js';
import { icon } from '../icons.js';

export function mount(el, ctx) {
  const course = ctx.course;
  const { lang } = ctx.state;

  if (!course.source?.pdf) {
    el.innerHTML = `<div class="gh-shell view-pad"><p class="muted" style="padding-block:64px">${t(lang, 'noResults')}</p></div>`;
    return;
  }

  const pages = course.source.pdfPages ?? 1;
  const startPage = Math.min(Math.max(ctx.view.page ?? 1, 1), pages);
  let page = startPage;

  el.innerHTML = `
    <div class="gh-shell view-pad">
      <div class="book-head gh-rise">
        <div>
          <h1 style="font-family:var(--font-serif);font-size:30px;font-weight:500">${t(lang, 'bookHeading')}</h1>
          <p class="table-sub">${course.source.book} · ${course.source.brand} · ${pages} ${t(lang, 'pageLabel').toLowerCase()}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
          <div style="display:flex;gap:6px;align-items:center">
            <input class="gh-input page-input" id="gh-bk-page" type="text" inputmode="numeric"
              aria-label="${t(lang, 'pageLabel')}" value="${page}" />
            <button class="btn btn--primary btn--sm" id="gh-bk-go">${t(lang, 'goToPage')} ${icon('arrow-right', 14)}</button>
          </div>
          <a class="btn btn--outline btn--sm" href="${assetUrl(course.source.pdf)}" target="_blank" rel="noreferrer">
            ${icon('external-link', 14)} ${t(lang, 'openPdfTab')}
          </a>
        </div>
      </div>

      <div class="book-iframe-card">
        <iframe id="gh-bk-frame" src="${assetUrl(course.source.pdf)}#page=${page}"
          title="${course.source.book} — ${t(lang, 'pageLabel')} ${page}"></iframe>
      </div>
    </div>`;

  const input = el.querySelector('#gh-bk-page');
  const frame = el.querySelector('#gh-bk-frame');

  const go = (raw) => {
    const n = parseInt(String(raw), 10);
    if (Number.isNaN(n)) return;
    page = Math.min(Math.max(n, 1), pages);
    input.value = String(page);
    frame.src = `${assetUrl(course.source.pdf)}#page=${page}`;
  };

  el.querySelector('#gh-bk-go').addEventListener('click', () => go(input.value));
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') go(input.value);
  });
}
