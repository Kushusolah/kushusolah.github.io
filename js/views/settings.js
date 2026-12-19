import { t } from '../i18n.js';
import { esc, setTitle } from '../ui.js';
import { getPrefs, setPref } from '../store.js';
import { canPromptInstall, isIOS, isStandalone, promptInstall, onInstallChange } from '../pwa.js';

function seg(name, options, current) {
  return `<div class="seg" role="group" data-pref="${esc(name)}">${options
    .map(([v, label]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${String(v) === String(current)}">${esc(label)}</button>`)
    .join('')}</div>`;
}

export async function settingsView(el) {
  setTitle(t('settings.title'));
  const p = getPrefs();

  el.innerHTML = `
    <h1>${esc(t('settings.title'))}</h1>

    <div class="field">
      <span class="label" id="l-lang">${esc(t('settings.language'))}</span>
      ${seg('lang', [['ms', 'Bahasa Melayu'], ['en', 'English']], p.lang)}
    </div>

    <div class="field">
      <label for="ar-size">${esc(t('settings.arabicSize'))}</label>
      <input id="ar-size" type="range" min="0.8" max="1.8" step="0.1" value="${esc(p.arabicScale)}">
      <p class="preview-ar" lang="ar" dir="rtl">سُبْحَانَ رَبِّيَ الْعَظِيمِ</p>
    </div>

    <div class="field">
      <span class="label">${esc(t('settings.theme'))}</span>
      ${seg('theme', [['system', t('settings.themeSystem')], ['light', t('settings.themeLight')], ['dark', t('settings.themeDark')]], p.theme)}
    </div>

    <div class="field">
      <span class="label">${esc(t('settings.bothLangs'))}</span>
      <p class="muted small">${esc(t('settings.bothLangsHelp'))}</p>
      ${seg('showBothLangs', [['true', t('settings.on')], ['false', t('settings.off')]], p.showBothLangs)}
    </div>

    <div class="field">
      <span class="label">${esc(t('settings.install'))}</span>
      <p class="muted small" id="install-status"></p>
      <button type="button" class="btn" id="install-btn" hidden>${esc(t('settings.installBtn'))}</button>
    </div>

    <div class="field">
      <span class="label">${esc(t('settings.offline'))}</span>
      <p class="muted small" id="offline-status">${esc(t('settings.offlineChecking'))}</p>
      <button type="button" class="btn ghost" id="refresh-cache">${esc(t('settings.offlineRefresh'))}</button>
    </div>

    <p class="settings-about"><a href="#/about">${esc(t('home.about'))} →</a></p>
  `;

  el.querySelectorAll('.seg').forEach((g) => {
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      const name = g.dataset.pref;
      let v = b.dataset.v;
      if (v === 'true') v = true; else if (v === 'false') v = false;
      g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      setPref(name, v);
    });
  });

  el.querySelector('#ar-size').addEventListener('input', (e) => setPref('arabicScale', Number(e.target.value)));

  const installStatus = el.querySelector('#install-status');
  const installBtn = el.querySelector('#install-btn');
  const syncInstall = () => {
    if (isStandalone()) {
      installStatus.textContent = t('settings.installDone');
      installBtn.hidden = true;
    } else if (canPromptInstall()) {
      installStatus.textContent = t('settings.installReady');
      installBtn.hidden = false;
    } else if (isIOS()) {
      installStatus.textContent = t('settings.installIOS');
      installBtn.hidden = true;
    } else {
      installStatus.textContent = t('settings.installManual');
      installBtn.hidden = true;
    }
  };
  syncInstall();
  const offInstall = onInstallChange(() => {
    if (!el.isConnected) { offInstall(); return; }
    syncInstall();
  });
  installBtn.addEventListener('click', () => { promptInstall(); });

  const status = el.querySelector('#offline-status');
  const check = async () => {
    if (!('serviceWorker' in navigator) || !('caches' in window)) { status.textContent = t('settings.offlineUnsupported'); return; }
    const keys = await caches.keys();
    const mine = keys.filter((k) => k.startsWith('kushu-'));
    let n = 0;
    for (const k of mine) n += (await (await caches.open(k)).keys()).length;
    status.textContent = n ? t('settings.offlineReady', { n }) : t('settings.offlineNotYet');
  };
  check().catch(() => { status.textContent = t('settings.offlineUnsupported'); });

  el.querySelector('#refresh-cache').addEventListener('click', async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg && reg.active) {
      reg.active.postMessage({ type: 'refresh-cache' });
      status.textContent = t('settings.offlineRefreshing');
      setTimeout(() => check(), 2500);
    } else {
      status.textContent = t('settings.offlineNotYet');
    }
  });
}
