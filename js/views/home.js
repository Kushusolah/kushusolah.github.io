import { t } from '../i18n.js';
import { esc, setTitle } from '../ui.js';
import { getProgress } from '../store.js';
import { loadSequence } from '../content.js';

export async function homeView(el) {
  setTitle('');
  const seq = await loadSequence();
  const prog = getProgress();
  const total = seq.stages.length;
  const seen = seq.stages.filter((s) => prog.stages[s.slug]).length;
  const last = prog.last;

  el.innerHTML = `
    <section class="hero">
      <p class="hero-ar" lang="ar" dir="rtl">خُشُوع</p>
      <h1>Kushū'</h1>
      <p class="tagline">${esc(t('app.tagline'))}</p>
      <p class="lede">${esc(t('home.intro'))}</p>
    </section>

    <a class="feature-main" href="#/solat">
      <p class="eyebrow" style="color:inherit;opacity:.8">${esc(t('home.mainEyebrow'))}</p>
      <h2>${esc(t('home.mainTitle'))}</h2>
      <p>${esc(t('home.mainBody', { n: total }))}</p>
      <span class="go">${esc(seen ? t('home.progress', { seen, total }) : t('home.start'))} →</span>
    </a>

    ${last ? `<p><a class="btn ghost" href="${esc(last)}">${esc(t('home.continue'))}</a></p>` : ''}

    <ul class="link-list">
      <li><a href="#/variations"><span><span class="t">${esc(t('home.variations'))}</span><span class="s">${esc(t('home.variationsSub'))}</span></span><span class="meta">→</span></a></li>
      <li><a href="#/solat/zikir-selepas-solat"><span><span class="t">${esc(t('home.adhkar'))}</span><span class="s">${esc(t('home.adhkarSub'))}</span></span><span class="meta">→</span></a></li>
      <li><a href="#/juz-amma"><span><span class="t">${esc(t('home.juz'))}</span><span class="s">${esc(t('home.juzSub'))}</span></span><span class="meta">→</span></a></li>
      <li><a href="#/learn"><span><span class="t">${esc(t('home.learn'))}</span><span class="s">${esc(t('home.learnSub'))}</span></span><span class="meta">→</span></a></li>
      <li><a href="#/about"><span><span class="t">${esc(t('home.about'))}</span><span class="s">${esc(t('home.aboutSub'))}</span></span><span class="meta">→</span></a></li>
    </ul>

    <p class="notice">${esc(t('home.notice'))}</p>
  `;
}
