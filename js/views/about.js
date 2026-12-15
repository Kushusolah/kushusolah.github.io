import { t } from '../i18n.js';
import { esc, setTitle, statusBadge } from '../ui.js';

export async function aboutView(el) {
  setTitle(t('about.title'));
  const statuses = ['verified', 'pending', 'needs_review', 'disputed'];
  el.innerHTML = `
    <p class="crumb"><a href="#/settings">← ${esc(t('settings.title'))}</a></p>
    <h1>${esc(t('about.title'))}</h1>
    <p class="lede">${esc(t('about.intro'))}</p>

    <h2>${esc(t('about.sourcesTitle'))}</h2>
    <p>${esc(t('about.sources'))}</p>

    <h2>${esc(t('about.statusTitle'))}</h2>
    <ul class="classif">${statuses.map((s) => `<li>${statusBadge(s)}<span>${esc(t(`status.${s}_help`))}</span></li>`).join('')}</ul>

    <h2>${esc(t('about.layersTitle'))}</h2>
    <ul>
      <li><strong>${esc(t('kind.translation'))}</strong> — ${esc(t('about.layerTranslation'))}</li>
      <li><strong>${esc(t('kind.explanation'))}</strong> — ${esc(t('about.layerExplanation'))}</li>
      <li><strong>${esc(t('stage.reflection'))}</strong> — ${esc(t('about.layerReflection'))}</li>
    </ul>

    <h2>${esc(t('about.notFatwaTitle'))}</h2>
    <p>${esc(t('about.notFatwa'))}</p>

    <h2>${esc(t('about.privacyTitle'))}</h2>
    <p>${esc(t('about.privacy'))}</p>

    <h2>${esc(t('about.reportTitle'))}</h2>
    <p>${esc(t('about.report'))}</p>

    <p class="muted small">${esc(t('about.fonts'))}</p>
  `;
}
