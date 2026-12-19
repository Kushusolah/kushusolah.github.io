// Renderers shared by Solat stages and Surah pages.
import { t, L } from '../i18n.js';
import { esc, words, translation } from '../ui.js';

export function ayahList(ayahs, { showWords = true } = {}) {
  return ayahs.map((a) => `
    <div class="ayah" id="ayah-${esc(a.n)}">
      <p class="arabic block" lang="ar" dir="rtl">${esc(a.arabic)} <span class="ayah-no" dir="ltr" aria-label="${esc(t('surah.ayah'))} ${esc(a.n)}">${esc(a.n)}</span></p>
      ${showWords ? words(a.words) : ''}
      ${translation(a.translation, 'tr')}
      ${a.note ? `<p class="note">${esc(L(a.note))}</p>` : ''}
    </div>`).join('');
}
