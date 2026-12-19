// Preferences and learning progress, persisted in localStorage.
// No accounts, no tracking: everything stays on the device.

const PREFS_KEY = 'kushu.prefs';
const PROGRESS_KEY = 'kushu.progress';

const VALID_LANGS = new Set(['ms', 'en']);
const VALID_THEMES = new Set(['system', 'light', 'dark']);
const SAFE_ROUTE_RE = /^#\/[\w/-]*$/;
const SAFE_SLUG_RE = /^[\w-]+$/;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

const DEFAULT_PREFS = {
  lang: 'ms',
  theme: 'system',          // 'system' | 'light' | 'dark'
  arabicScale: 1,           // multiplier for Arabic font size (0.8 - 1.8)
  showBothLangs: false,     // show the other language's translation beneath
};

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function clampScale(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_PREFS.arabicScale;
  return Math.min(1.8, Math.max(0.8, Math.round(n * 10) / 10));
}

function sanitizePrefs(raw) {
  if (!isPlainObject(raw)) return { ...DEFAULT_PREFS };
  return {
    lang: VALID_LANGS.has(raw.lang) ? raw.lang : DEFAULT_PREFS.lang,
    theme: VALID_THEMES.has(raw.theme) ? raw.theme : DEFAULT_PREFS.theme,
    arabicScale: clampScale(raw.arabicScale),
    showBothLangs: typeof raw.showBothLangs === 'boolean' ? raw.showBothLangs : DEFAULT_PREFS.showBothLangs,
  };
}

function sanitizeSlugMap(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (SAFE_SLUG_RE.test(k) && typeof v === 'string' && DATE_KEY_RE.test(v)) {
      out[k] = v;
    }
  }
  return out;
}

function nonNegInt(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 ? n : 0;
}

function sanitizeDays(raw) {
  const out = {};
  if (!isPlainObject(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (DATE_KEY_RE.test(k)) {
      const n = nonNegInt(v);
      if (n > 0) out[k] = n;
    }
  }
  return out;
}

function sanitizeRoute(v) {
  return typeof v === 'string' && SAFE_ROUTE_RE.test(v) ? v : null;
}

function sanitizeProgress(raw) {
  if (!isPlainObject(raw)) {
    return { stages: {}, surahs: {}, quiz: { answered: 0, correct: 0, days: {} }, last: null };
  }
  const q = isPlainObject(raw.quiz) ? raw.quiz : {};
  const answered = nonNegInt(q.answered);
  const correct = Math.min(nonNegInt(q.correct), answered);
  return {
    stages: sanitizeSlugMap(raw.stages),
    surahs: sanitizeSlugMap(raw.surahs),
    quiz: {
      answered,
      correct,
      days: sanitizeDays(q.days),
    },
    last: sanitizeRoute(raw.last),
  };
}

function read(key, sanitize) {
  try {
    const raw = localStorage.getItem(key);
    return sanitize(raw ? JSON.parse(raw) : null);
  } catch {
    return sanitize(null);
  }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or disabled */ }
}

let prefs = read(PREFS_KEY, sanitizePrefs);
const listeners = new Set();

export function getPrefs() { return prefs; }

export function setPref(name, value) {
  if (!Object.hasOwn(DEFAULT_PREFS, name)) return;
  const next = sanitizePrefs({ ...prefs, [name]: value });
  prefs = next;
  write(PREFS_KEY, prefs);
  listeners.forEach((fn) => fn(name, prefs[name]));
}

export function onPrefChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ---- Progress ----
let progress = read(PROGRESS_KEY, sanitizeProgress);

export function getProgress() { return progress; }

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function markVisited(kind, slug, route) {
  if (typeof slug !== 'string' || !SAFE_SLUG_RE.test(slug)) return;
  const bucket = kind === 'surah' ? 'surahs' : 'stages';
  const safeLast = sanitizeRoute(route);
  progress = {
    ...progress,
    [bucket]: { ...progress[bucket], [slug]: progress[bucket][slug] || today() },
    last: safeLast || progress.last,
  };
  write(PROGRESS_KEY, progress);
}

export function recordAnswer(correct) {
  const q = progress.quiz;
  const d = today();
  progress = {
    ...progress,
    quiz: {
      answered: q.answered + 1,
      correct: q.correct + (correct ? 1 : 0),
      days: { ...q.days, [d]: (q.days[d] || 0) + 1 },
    },
  };
  write(PROGRESS_KEY, progress);
}

export function resetProgress() {
  progress = sanitizeProgress(null);
  write(PROGRESS_KEY, progress);
}
