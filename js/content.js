// Fetches JSON content files (kept separate from application code under /content).
// The service worker caches them for offline use.

const cache = new Map();

const SAFE_JSON_PATH_RE = /^[a-z0-9/_-]+\.json$/i;

export async function loadJSON(path) {
  if (typeof path !== 'string' || !SAFE_JSON_PATH_RE.test(path) || path.includes('..') || path.startsWith('/')) {
    throw new Error('Invalid content path');
  }
  if (cache.has(path)) return cache.get(path);
  const p = fetch(`content/${path}`)
    .then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return r.json();
    })
    .catch((err) => {
      cache.delete(path);
      throw err;
    });
  cache.set(path, p);
  return p;
}

export const loadSequence = () => loadJSON('solat/sequence.json');
export const loadStage = (file) => loadJSON(`solat/${file}`);
export const loadSurahIndex = () => loadJSON('quran/surah-index.json');
export const loadSurah = (file) => loadJSON(`quran/juz-amma/${file}`);
export const loadOccasions = () => loadJSON('hadith/surah-occasions.json');

// Load every published stage and surah (used by the quiz and progress screens).
export async function loadAll() {
  const [seq, idx] = await Promise.all([loadSequence(), loadSurahIndex()]);
  const stages = await Promise.all(
    seq.stages.filter((s) => s.file).map(async (s) => ({ meta: s, data: await loadStage(s.file) }))
  );
  const surahs = await Promise.all(
    idx.surahs.filter((s) => s.file).map(async (s) => ({ meta: s, data: await loadSurah(s.file) }))
  );
  return { seq, idx, stages, surahs };
}
