import { t, L } from '../i18n.js';
import { esc, setTitle, tag, paragraphs } from '../ui.js';
import { getProgress } from '../store.js';
import { loadSequence, loadStage } from '../content.js';

export async function solatView(el) {
  setTitle(t('solat.title'));
  const seq = await loadSequence();
  const prog = getProgress();

  el.innerHTML = `
    <p class="eyebrow">${esc(t('solat.eyebrow'))}</p>
    <h1>${esc(t('solat.title'))}</h1>
    <p class="lede">${esc(t('solat.intro'))}</p>
    <div class="notice">${paragraphs(seq.madhhab_note)}</div>
    <ol class="seq">
      ${seq.stages.map((s) => `
        <li class="${prog.stages[s.slug] ? 'done' : ''}">
          <a href="#/solat/${esc(s.slug)}">
            <span class="num" aria-hidden="true">${esc(s.order)}</span>
            <span>
              <span class="t">${esc(L(s.title))}</span>
              <span class="tags">${(s.classification || []).map((c) => tag(c.key)).join('')}</span>
            </span>
            <span class="muted small">${prog.stages[s.slug] ? `<span aria-hidden="true">✓</span><span class="visually-hidden">${esc(t('solat.visited'))}</span>` : ''}</span>
          </a>
        </li>`).join('')}
    </ol>
    <h2>${esc(t('solat.legendTitle'))}</h2>
    <ul class="classif">
      <li>${tag('rukun')}<span>${esc(t('class.rukun_help'))}</span></li>
      <li>${tag('sunnah_abad')}<span>${esc(t('class.sunnah_abad_help'))}</span></li>
      <li>${tag('sunnah_haiah')}<span>${esc(t('class.sunnah_haiah_help'))}</span></li>
      <li>${tag('outside')}<span>${esc(t('class.outside_help'))}</span></li>
    </ul>
  `;
}

// Stages that contain more than one authentic wording.
export async function variationsView(el) {
  setTitle(t('variations.title'));
  const seq = await loadSequence();
  const stages = await Promise.all(
    seq.stages.filter((s) => s.file).map(async (s) => ({ s, d: await loadStage(s.file) }))
  );
  const multi = stages.filter(({ d }) => (d.recitations || []).length > 1);

  el.innerHTML = `
    <p class="eyebrow">${esc(t('solat.eyebrow'))}</p>
    <h1>${esc(t('variations.title'))}</h1>
    <p class="lede">${esc(t('variations.intro'))}</p>
    <ul class="link-list">
      ${multi.map(({ s, d }) => `
        <li><a href="#/solat/${esc(s.slug)}">
          <span><span class="t">${esc(L(s.title))}</span>
          <span class="s">${esc(d.recitations.map((r) => L(r.label)).join(' · '))}</span></span>
          <span class="meta">${esc(t('variations.count', { n: d.recitations.length }))}</span>
        </a></li>`).join('')}
    </ul>
    <p class="notice">${esc(t('variations.notice'))}</p>
  `;
}
