// Kushū' — application entry: routing, language switching, service worker.
import { loadStrings, applyStaticStrings, t } from './i18n.js';
import { getPrefs, setPref, onPrefChange } from './store.js';
import { esc } from './ui.js';
import { initPwa } from './pwa.js';

import { homeView } from './views/home.js';
import { solatView, variationsView } from './views/solat.js';
import { stageView } from './views/stage.js';
import { juzView, occasionsView } from './views/juz.js';
import { surahView } from './views/surah.js';
import { learnView, quizView, matchView } from './views/learn.js';
import { settingsView } from './views/settings.js';
import { aboutView } from './views/about.js';

const routes = [
  [/^$/, homeView, 'home'],
  [/^solat$/, solatView, 'solat'],
  [/^solat\/([\w-]+)$/, stageView, 'solat'],
  [/^variations$/, variationsView, 'solat'],
  [/^juz-amma$/, juzView, 'juz-amma'],
  [/^juz-amma\/occasions$/, occasionsView, 'juz-amma'],
  [/^juz-amma\/([\w-]+)$/, surahView, 'juz-amma'],
  [/^learn$/, learnView, 'learn'],
  [/^learn\/quiz$/, quizView, 'learn'],
  [/^learn\/match$/, matchView, 'learn'],
  [/^settings$/, settingsView, 'settings'],
  [/^about$/, aboutView, 'settings'],
];

const app = document.getElementById('app');
let renderToken = 0;

function currentPath() {
  try {
    return decodeURIComponent(location.hash.replace(/^#\/?/, '')).replace(/\/+$/, '');
  } catch {
    return '__invalid__';
  }
}

async function render({ focus = true } = {}) {
  const path = currentPath();
  const token = ++renderToken;
  const match = routes.find(([re]) => re.test(path));
  const [re, view, nav] = match || [null, notFound, ''];
  const params = re ? path.match(re).slice(1) : [];

  document.querySelectorAll('.tabbar a').forEach((a) => {
    if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  try {
    const container = document.createElement('div');
    await view(container, ...params);
    if (token !== renderToken) return; // a newer navigation won
    // The container is kept, so listeners a view attached to it stay alive.
    app.replaceChildren(container);
  } catch (err) {
    console.error(err);
    if (token !== renderToken) return;
    app.innerHTML = `<h1>${esc(t('error.title'))}</h1><p class="error">${esc(t('error.load'))}</p><p class="muted small">${esc(err.message)}</p><p><a href="#/">${esc(t('nav.home'))}</a></p>`;
  }

  if (focus) {
    window.scrollTo(0, 0);
    const h1 = app.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }
}

function notFound(el) {
  el.innerHTML = `<h1>${esc(t('error.notFound'))}</h1><p><a href="#/">${esc(t('nav.home'))}</a></p>`;
}

function syncLangButtons() {
  const l = getPrefs().lang;
  document.querySelectorAll('.lang-switch button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === l));
  });
}

function applyTheme(theme) {
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

async function boot() {
  initPwa();
  await loadStrings();
  applyStaticStrings();
  syncLangButtons();
  applyTheme(getPrefs().theme);

  document.querySelector('.lang-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-lang]');
    if (b && (b.dataset.lang === 'ms' || b.dataset.lang === 'en') && b.dataset.lang !== getPrefs().lang) {
      setPref('lang', b.dataset.lang);
    }
  });

  onPrefChange((name, value) => {
    if (name === 'lang') {
      applyStaticStrings();
      syncLangButtons();
      render({ focus: false });
    } else if (name === 'theme') {
      applyTheme(value);
    } else if (name === 'arabicScale') {
      document.documentElement.style.setProperty('--ar-scale', value);
    } else if (name === 'showBothLangs') {
      render({ focus: false });
    }
  });

  window.addEventListener('hashchange', () => render());
  render({ focus: false });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch((err) => console.warn('SW registration failed', err));
  }
}

boot();
