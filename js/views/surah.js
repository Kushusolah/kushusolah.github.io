import { t, L } from '../i18n.js';
import { esc, setTitle, statusBadge, references, details, paragraphs, reflectionBlock } from '../ui.js';
import { markVisited } from '../store.js';
import { loadSurahIndex, loadSurah } from '../content.js';
import { ayahList } from './shared.js';

let showWords = true;

export async function surahView(el, slug) {
  const idx = await loadSurahIndex();
  const available = idx.surahs.filter((s) => s.file);
  const i = available.findIndex((s) => s.slug === slug);
  const meta = idx.surahs.find((s) => s.slug === slug);
  if (!meta) throw new Error(t('error.notFound'));
  if (!meta.file) {
    setTitle(L(meta.name));
    el.innerHTML = `<p class="crumb"><a href="#/juz-amma">← ${esc(t('juz.title'))}</a></p>
      <h1>${esc(L(meta.name))}</h1><p class="notice">${esc(t('juz.plannedNote'))}</p>`;
    return;
  }
  const s = await loadSurah(meta.file);
  const prev = available[i - 1];
  const next = available[i + 1];
  setTitle(L(meta.name));
  markVisited('surah', slug, `#/juz-amma/${slug}`);

  const themes = s.themes ? `<ul class="themes">${(L(s.themes) || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

  el.innerHTML = `
    <p class="crumb"><a href="#/juz-amma">← ${esc(t('juz.title'))}</a></p>
    <header class="stage-head">
      <p class="eyebrow">${esc(t('surah.eyebrow', { n: s.number, ayahs: s.ayahs.length }))}</p>
      <h1>${esc(L(s.name))} <span lang="ar" dir="rtl" style="font-family:var(--font-ar);font-weight:400">${esc(s.name_ar)}</span></h1>
      <p class="muted">${esc(L(s.meaning))}</p>
      <div class="tags">${statusBadge(s.verification_status)}</div>
    </header>

    <div class="toggle-row">
      <label><input type="checkbox" id="toggle-words" ${showWords ? 'checked' : ''}> ${esc(t('surah.showWords'))}</label>
    </div>

    <section class="card" aria-label="${esc(t('surah.text'))}">
      ${s.number !== 9 && s.show_basmalah !== false ? `<p class="arabic" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>` : ''}
      <div id="ayahs">${ayahList(s.ayahs, { showWords })}</div>
      <p class="note">${esc(L(s.translation_source))}</p>
    </section>

    ${details(t('surah.understand'), paragraphs(s.summary) + (themes ? `<h3>${esc(t('surah.themes'))}</h3>${themes}` : ''), { open: true, kind: t('kind.explanation') })}
    ${s.context ? details(t('surah.context'), paragraphs(s.context), { kind: t('kind.context') }) : ''}
    ${s.hadith && s.hadith.length ? details(t('surah.hadith'), references(s.hadith), { open: true }) : ''}

    ${reflectionBlock(s.reflection)}

    <nav class="pager" aria-label="${esc(t('stage.pager'))}">
      ${prev ? `<a class="prev" href="#/juz-amma/${esc(prev.slug)}"><small>← ${esc(t('stage.prev'))}</small><span>${esc(L(prev.name))}</span></a>` : '<span></span>'}
      ${next ? `<a class="next" href="#/juz-amma/${esc(next.slug)}"><small>${esc(t('stage.next'))} →</small><span>${esc(L(next.name))}</span></a>` : ''}
    </nav>
  `;

  el.querySelector('#toggle-words').addEventListener('change', (e) => {
    showWords = e.target.checked;
    el.querySelector('#ayahs').innerHTML = ayahList(s.ayahs, { showWords });
  });
}
