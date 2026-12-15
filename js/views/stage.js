import { t, L } from '../i18n.js';
import {
  esc, setTitle, tag, statusBadge, arabic, words, translation, paragraphs,
  references, details, reflectionBlock,
} from '../ui.js';
import { markVisited } from '../store.js';
import { loadSequence, loadStage } from '../content.js';
import { ayahList } from './shared.js';

const selectedVariant = new Map(); // stage slug -> index, kept for the session

function recitationCard(r) {
  return `
    <article class="card" aria-labelledby="rec-${esc(r.id)}">
      <div class="card-label">
        <h2 id="rec-${esc(r.id)}">${esc(L(r.label))}</h2>
        ${statusBadge(r.verification_status)}
      </div>
      ${r.practice ? `<div>${tag(r.practice)}</div>` : ''}
      ${arabic(r.arabic)}
      ${r.repeat ? `<p class="repeat">${esc(L(r.repeat))}</p>` : ''}

      ${r.words && r.words.length ? `<h3 class="section-title">${esc(t('stage.wordByWord'))}</h3>${words(r.words)}` : ''}

      <h3 class="section-title">${esc(t('stage.fullMeaning'))}</h3>
      ${translation(r.translation)}

      ${details(t('stage.understanding'), paragraphs(r.explanation), { open: true, kind: t('kind.explanation') })}
      ${details(t('stage.references'), references(r.references), { open: true })}
      ${r.notes ? `<p class="note">${esc(L(r.notes))}</p>` : ''}
    </article>`;
}

export async function stageView(el, slug) {
  const seq = await loadSequence();
  const idx = seq.stages.findIndex((s) => s.slug === slug);
  if (idx < 0) throw new Error(t('error.notFound'));
  const meta = seq.stages[idx];
  const data = meta.file ? await loadStage(meta.file) : null;
  const prev = seq.stages[idx - 1];
  const next = seq.stages[idx + 1];

  setTitle(L(meta.title));
  markVisited('stage', slug, `#/solat/${slug}`);

  const recs = (data && data.recitations) || [];
  let current = Math.min(selectedVariant.get(slug) || 0, Math.max(recs.length - 1, 0));

  const variantTabs = recs.length > 1 ? `
    <p class="small muted" style="margin:1.25rem 0 0">${esc(t('stage.variationsHint', { n: recs.length }))}</p>
    <div class="variants" role="tablist" aria-label="${esc(t('stage.variations'))}">
      ${recs.map((r, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="rec-panel" aria-selected="${i === current}" tabindex="${i === current ? 0 : -1}" data-i="${i}">${esc(L(r.short || r.label))}</button>`).join('')}
    </div>` : '';

  el.innerHTML = `
    <p class="crumb"><a href="#/solat">← ${esc(t('solat.title'))}</a> · ${esc(t('stage.of', { n: meta.order, total: seq.stages.length }))}</p>
    <header class="stage-head">
      <p class="eyebrow">${esc(t('stage.eyebrow', { n: meta.order }))}</p>
      <h1>${esc(L(meta.title))}</h1>
      <div class="tags">${(meta.classification || []).map((c) => tag(c.key)).join('')} ${data ? statusBadge(data.verification_status) : ''}</div>
    </header>

    ${meta.classification && meta.classification.some((c) => c.what) ? `
      <ul class="classif">${meta.classification.map((c) => `<li>${tag(c.key)}<span>${esc(L(c.what))}</span></li>`).join('')}</ul>` : ''}

    ${data && data.movement ? `<h2 class="section-title">${esc(t('stage.movement'))}</h2>${paragraphs(data.movement)}` : ''}
    ${data && data.movement_references ? details(t('stage.references'), references(data.movement_references)) : ''}

    ${variantTabs}
    <div id="rec-panel" role="${recs.length > 1 ? 'tabpanel' : 'region'}" aria-live="polite">
      ${recs.length ? recitationCard(recs[current], slug) : ''}
    </div>

    ${data && data.ayahs ? `
      <section class="card">
        <div class="card-label"><h2>${esc(L(data.ayahs_title) || t('surah.text'))}</h2>${statusBadge(data.verification_status)}</div>
        ${ayahList(data.ayahs)}
        ${data.ayahs_source ? `<p class="note">${esc(L(data.ayahs_source))}</p>` : ''}
      </section>` : ''}

    ${data && data.explanation ? details(t('stage.understanding'), paragraphs(data.explanation), { open: true, kind: t('kind.explanation') }) : ''}
    ${data && data.references ? details(t('stage.references'), references(data.references), { open: true }) : ''}

    ${data ? reflectionBlock(data.reflection, data.reflection_references) : `<p class="notice">${esc(t('stage.comingSoon'))}</p>`}

    ${data && data.notes ? `<div class="notice">${paragraphs(data.notes)}</div>` : ''}

    ${data && data.see_also ? `<h2 class="section-title">${esc(t('stage.seeAlso'))}</h2>
      <ul class="link-list">${data.see_also.map((s) => `<li><a href="${esc(s.route)}"><span class="t">${esc(L(s.label))}</span><span class="meta">→</span></a></li>`).join('')}</ul>` : ''}

    <nav class="pager" aria-label="${esc(t('stage.pager'))}">
      ${prev ? `<a class="prev" href="#/solat/${esc(prev.slug)}"><small>← ${esc(t('stage.prev'))}</small><span>${esc(L(prev.title))}</span></a>` : '<span></span>'}
      ${next ? `<a class="next" href="#/solat/${esc(next.slug)}"><small>${esc(t('stage.next'))} →</small><span>${esc(L(next.title))}</span></a>` : ''}
    </nav>
  `;

  if (recs.length > 1) {
    const tablist = el.querySelector('.variants');
    const panel = el.querySelector('#rec-panel');
    const select = (i, focus) => {
      current = i;
      selectedVariant.set(slug, i);
      tablist.querySelectorAll('button').forEach((b, j) => {
        b.setAttribute('aria-selected', String(j === i));
        b.tabIndex = j === i ? 0 : -1;
        if (j === i && focus) b.focus();
      });
      panel.setAttribute('aria-labelledby', `tab-${i}`);
      panel.innerHTML = recitationCard(recs[i], slug);
    };
    panel.setAttribute('aria-labelledby', `tab-${current}`);
    tablist.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b) select(Number(b.dataset.i), false);
    });
    tablist.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      else if (e.key === 'End') { e.preventDefault(); select(recs.length - 1, true); }
      else if (dir) { e.preventDefault(); select((current + dir + recs.length) % recs.length, true); }
    });
  }
}
