// Preferences and learning progress, persisted in localStorage.
// No accounts, no tracking: everything stays on the device.

const PREFS_KEY = 'kushu.prefs';
const PROGRESS_KEY = 'kushu.progress';

const DEFAULT_PREFS = {
  lang: 'ms',
  theme: 'system',          // 'system' | 'light' | 'dark'
  arabicScale: 1,           // multiplier for Arabic font size
  showBothLangs: false,     // show the other language's translation beneath
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
  } catch {
    return { ...fallback };
  }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or disabled */ }
}

let prefs = read(PREFS_KEY, DEFAULT_PREFS);
const listeners = new Set();

export function getPrefs() { return prefs; }

export function setPref(name, value) {
  prefs = { ...prefs, [name]: value };
  write(PREFS_KEY, prefs);
  listeners.forEach((fn) => fn(name, value));
}

export function onPrefChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ---- Progress ----
const DEFAULT_PROGRESS = { stages: {}, surahs: {}, quiz: { answered: 0, correct: 0, days: {} }, last: null };

let progress = read(PROGRESS_KEY, DEFAULT_PROGRESS);

export function getProgress() { return progress; }

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function markVisited(kind, slug, route) {
  const bucket = kind === 'surah' ? 'surahs' : 'stages';
  progress = {
    ...progress,
    [bucket]: { ...progress[bucket], [slug]: progress[bucket][slug] || today() },
    last: route || progress.last,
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
  progress = { ...DEFAULT_PROGRESS, quiz: { answered: 0, correct: 0, days: {} } };
  write(PROGRESS_KEY, progress);
}
