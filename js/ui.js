// Small rendering helpers shared by all views.
import { t, L, lang, otherLang } from './i18n.js';
import { getPrefs } from './store.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Allow only internal hash routes (blocks javascript:, data:, external URLs).
export function safeRoute(route, fallback = '#/') {
  return typeof route === 'string' && /^#\/[\w/-]*$/.test(route) ? route : fallback;
}

// Arabic text is always rendered with lang="ar" dir="rtl" and never translated.
export function arabic(text, cls = 'arabic') {
  return `<p class="${esc(cls)}" lang="ar" dir="rtl">${esc(text)}</p>`;
}

export function arInline(text, cls = 'ar-inline') {
  return `<span class="${esc(cls)}" lang="ar" dir="rtl">${esc(text)}</span>`;
}

export function statusBadge(status) {
  const s = status || 'pending';
  return `<span class="vstatus ${esc(s)}" title="${esc(t('status.help'))}">${esc(t(`status.${s}`))}</span>`;
}

export function tag(key, extra) {
  return `<span class="tag ${esc(key)}">${esc(t(`class.${key}`))}${extra ? ' · ' + esc(extra) : ''}</span>`;
}

export function words(list) {
  if (!list || !list.length) return '';
  return `<ul class="words" aria-label="${esc(t('stage.wordByWord'))}">${list
    .map((w) => `<li><span class="w-ar" lang="ar" dir="rtl">${esc(w.ar)}</span><span class="w-tr">${esc(L(w))}</span></li>`)
    .join('')}</ul>`;
}

// Main translation, optionally with the other language underneath.
export function translation(obj, cls = 'meaning') {
  const prefs = getPrefs();
  let out = `<p class="${esc(cls)}" lang="${esc(lang())}">${esc(L(obj))}</p>`;
  if (prefs.showBothLangs && obj && Object.hasOwn(obj, otherLang()) && obj[otherLang()]) {
    out += `<p class="tr-alt muted" lang="${esc(otherLang())}">${esc(obj[otherLang()])}</p>`;
  }
  return out;
}

export function paragraphs(obj) {
  const text = L(obj);
  if (!text) return '';
  return text.split(/\n\n+/).map((p) => `<p>${esc(p)}</p>`).join('');
}

export function reference(ref) {
  const parts = [];
  if (ref.kind === 'quran') {
    parts.push(`<span class="src">${esc(t('ref.quran'))} — ${esc(L(ref.source))} (${esc(ref.surah)}:${esc(ref.ayah)})</span>`);
  } else if (ref.kind === 'adhkar') {
    const ch = ref.chapter ? ` — ${esc(L(ref.chapter))}` : '';
    parts.push(`<span class="src">${esc(L(ref.source))}</span>${ch}`);
  } else {
    const num = ref.number ? `${t('ref.no')} ${ref.number}` : t('ref.numberPending');
    parts.push(`<span class="src">${esc(L(ref.source))}</span>, ${esc(num)}`);
  }
  if (ref.text_ar) parts.push(`<span class="ref-ar" lang="ar" dir="rtl">${esc(ref.text_ar)}</span>`);
  if (ref.summary) parts.push(`<div>${esc(L(ref.summary))}</div>`);
  const meta = [];
  if (ref.narrator) meta.push(`${t('ref.narrator')}: ${L(ref.narrator)}`);
  if (ref.grading) meta.push(`${t('ref.grading')}: ${L(ref.grading)}${ref.grader ? ` (${L(ref.grader)})` : ''}`);
  if (meta.length) parts.push(`<div class="muted small">${esc(meta.join(' · '))}</div>`);
  if (ref.note) parts.push(`<div class="note">${esc(L(ref.note))}</div>`);
  parts.push(`<div>${statusBadge(ref.status)}</div>`);
  return `<li>${parts.join('')}</li>`;
}

export function references(list) {
  if (!list || !list.length) return '';
  return `<ul class="refs">${list.map(reference).join('')}</ul>`;
}

export function details(title, body, { open = false, kind = '' } = {}) {
  if (!body) return '';
  return `<details class="more"${open ? ' open' : ''}><summary><span>${esc(title)}${kind ? `<span class="kind">${esc(kind)}</span>` : ''}</span></summary>${body}</details>`;
}

export function reflectionBlock(obj, refs) {
  if (!obj) return '';
  return `<section class="reflection" aria-labelledby="refl-h">
    <h2 class="section-title" id="refl-h">${esc(t('stage.reflection'))}</h2>
    ${paragraphs(obj)}
    ${refs && refs.length ? references(refs) : ''}
    <p class="disclaimer">${esc(t('stage.reflectionDisclaimer'))}</p>
  </section>`;
}

export function setTitle(text) {
  document.title = text ? `${text} — Kushū'` : `Kushū' — ${t('app.tagline')}`;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
