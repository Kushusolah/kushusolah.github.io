import { t, L } from '../i18n.js';
import { esc, setTitle, arInline, statusBadge, references, paragraphs } from '../ui.js';
import { getProgress } from '../store.js';
import { loadSurahIndex, loadOccasions } from '../content.js';

export async function juzView(el) {
  setTitle(t('juz.title'));
  const idx = await loadSurahIndex();
  const prog = getProgress();
  const available = idx.surahs.filter((s) => s.file);
  const planned = idx.surahs.filter((s) => !s.file);

  const row = (s) => `
    <li><a href="#/juz-amma/${esc(s.slug)}">
      <span class="num-badge ayah-no" aria-hidden="true">${esc(s.number)}</span>
      <span><span class="t">${esc(L(s.name))}${prog.surahs[s.slug] ? ' <span aria-hidden="true">✓</span>' : ''}</span>
      <span class="s">${esc(L(s.meaning))} · ${esc(t('juz.ayahs', { n: s.ayah_count }))}</span></span>
      ${arInline(s.name_ar)}
    </a></li>`;

  el.innerHTML = `
    <p class="eyebrow">${esc(t('juz.eyebrow'))}</p>
    <h1>${esc(t('juz.title'))}</h1>
    <p class="lede">${esc(t('juz.intro'))}</p>
    <p><a class="btn ghost" href="#/juz-amma/occasions">${esc(t('juz.occasionsLink'))}</a></p>
    <h2>${esc(t('juz.available'))}</h2>
    <ul class="link-list">${available.map(row).join('')}</ul>
    ${planned.length ? `
      <h2>${esc(t('juz.planned'))}</h2>
      <p class="muted small">${esc(t('juz.plannedNote'))}</p>
      <p class="muted">${planned.map((s) => `${esc(L(s.name))} (${esc(s.number)})`).join(' · ')}</p>` : ''}
  `;
}

export async function occasionsView(el) {
  setTitle(t('occ.title'));
  const [occ, idx] = await Promise.all([loadOccasions(), loadSurahIndex()]);
  const bySlug = Object.fromEntries(idx.surahs.map((s) => [s.slug, s]));

  el.innerHTML = `
    <p class="crumb"><a href="#/juz-amma">← ${esc(t('juz.title'))}</a></p>
    <h1>${esc(t('occ.title'))}</h1>
    <p class="lede">${esc(t('occ.intro'))}</p>
    <div class="notice">${paragraphs(occ.notice)}</div>
    ${occ.entries.map((e) => `
      <article class="card">
        <div class="card-label"><h2>${esc(L(e.title))}</h2>${statusBadge(e.verification_status)}</div>
        <p><strong>${esc(t('occ.occasion'))}:</strong> ${esc(L(e.occasion))}</p>
        <p><strong>${esc(t('occ.pattern'))}:</strong> ${esc(t(`occ.patterns.${e.pattern}`))}</p>
        ${paragraphs(e.establishes)}
        ${references(e.references)}
        <p class="small">${e.surahs.map((s) => bySlug[s] && bySlug[s].file
          ? `<a href="#/juz-amma/${esc(s)}">${esc(L(bySlug[s].name))} →</a>`
          : `<span class="muted">${esc(bySlug[s] ? L(bySlug[s].name) : s)}</span>`).join(' · ')}</p>
      </article>`).join('')}
  `;
}
