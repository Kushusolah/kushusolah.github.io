// UI string translations. Strings live in content/translations/{ms,en}.json.
import { loadJSON } from './content.js';
import { getPrefs } from './store.js';

const dicts = {};

export async function loadStrings() {
  const [ms, en] = await Promise.all([
    loadJSON('translations/ms.json'),
    loadJSON('translations/en.json'),
  ]);
  dicts.ms = ms;
  dicts.en = en;
}

export function lang() { return getPrefs().lang === 'en' ? 'en' : 'ms'; }
export function otherLang() { return lang() === 'en' ? 'ms' : 'en'; }

function lookup(dict, key) {
  return key.split('.').reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), dict);
}

// t('nav.home') -> string in the current language, with {name} interpolation.
export function t(key, vars) {
  let s = lookup(dicts[lang()], key);
  if (s === undefined) s = lookup(dicts.ms, key);
  if (s === undefined) return key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// L({ms, en}) -> localised content value. Arabic is never passed through here.
export function L(obj, which) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  const l = which || lang();
  return obj[l] ?? obj.ms ?? obj.en ?? '';
}

export function applyStaticStrings(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.documentElement.lang = lang();
}
