import { t, L } from '../i18n.js';
import { esc, safeRoute, setTitle, arabic, words, shuffle } from '../ui.js';
import { getProgress, recordAnswer, resetProgress } from '../store.js';
import { loadAll } from '../content.js';

// Build quiz items from published content only. Each item keeps its group
// (stage or surah) so that authentic variations of the same stage are never
// offered as "wrong answers" for one another.
async function buildPool() {
  const all = await loadAll();
  const items = [];
  for (const { meta, data } of all.stages) {
    for (const r of data.recitations || []) {
      if (!r.translation || !r.arabic) continue;
      items.push({ group: `stage:${meta.slug}`, arabic: r.arabic, translation: r.translation, words: r.words, route: `#/solat/${meta.slug}`, source: meta.title });
    }
    for (const a of data.ayahs || []) {
      items.push({ group: `stage:${meta.slug}:${a.n}`, arabic: a.arabic, translation: a.translation, words: a.words, route: `#/solat/${meta.slug}`, source: meta.title });
    }
  }
  for (const { meta, data } of all.surahs) {
    for (const a of data.ayahs) {
      items.push({ group: `surah:${meta.slug}:${a.n}`, arabic: a.arabic, translation: a.translation, words: a.words, route: `#/juz-amma/${meta.slug}`, source: meta.name });
    }
  }
  return { items, all };
}

export async function learnView(el) {
  setTitle(t('learn.title'));
  const { all } = await buildPool();
  const p = getProgress();
  const stagesTotal = all.seq.stages.length;
  const stagesSeen = all.seq.stages.filter((s) => p.stages[s.slug]).length;
  const surahTotal = all.surahs.length;
  const surahSeen = all.surahs.filter(({ meta }) => p.surahs[meta.slug]).length;
  const acc = p.quiz.answered ? Math.round((p.quiz.correct / p.quiz.answered) * 100) : 0;
  const d = new Date();
  const todayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

  el.innerHTML = `
    <p class="eyebrow">${esc(t('learn.eyebrow'))}</p>
    <h1>${esc(t('learn.title'))}</h1>
    <p class="lede">${esc(t('learn.intro'))}</p>
    <div class="btn-row">
      <a class="btn" href="#/learn/quiz">${esc(t('learn.quiz'))}</a>
      <a class="btn ghost" href="#/learn/match">${esc(t('learn.match'))}</a>
    </div>

    <h2>${esc(t('learn.progress'))}</h2>
    <div class="stats">
      <div class="stat"><b>${esc(stagesSeen)}/${esc(stagesTotal)}</b><span>${esc(t('learn.stagesSeen'))}</span><div class="bar"><i data-pct="${esc(pct(stagesSeen, stagesTotal))}"></i></div></div>
      <div class="stat"><b>${esc(surahSeen)}/${esc(surahTotal)}</b><span>${esc(t('learn.surahsSeen'))}</span><div class="bar"><i data-pct="${esc(pct(surahSeen, surahTotal))}"></i></div></div>
      <div class="stat"><b>${esc(p.quiz.answered)}</b><span>${esc(t('learn.answered'))}</span></div>
      <div class="stat"><b>${esc(acc)}%</b><span>${esc(t('learn.accuracy'))}</span></div>
      <div class="stat"><b>${esc(p.quiz.days[todayKey] || 0)}</b><span>${esc(t('learn.today'))}</span></div>
    </div>
    <p class="muted small">${esc(t('learn.privacy'))}</p>
    <p><button type="button" class="btn ghost" id="reset">${esc(t('learn.reset'))}</button></p>
  `;
  el.querySelectorAll('.bar > i[data-pct]').forEach((bar) => {
    bar.style.width = `${Number(bar.dataset.pct) || 0}%`;
  });
  el.querySelector('#reset').addEventListener('click', () => {
    if (confirm(t('learn.resetConfirm'))) { resetProgress(); learnView(el); }
  });
}

export async function quizView(el) {
  setTitle(t('learn.quiz'));
  const { items } = await buildPool();
  let score = 0;
  let count = 0;

  const ask = () => {
    if (!items.length) {
      el.innerHTML = `<p class="crumb"><a href="#/learn">← ${esc(t('learn.title'))}</a></p><p class="notice">${esc(t('error.load'))}</p>`;
      return;
    }
    const q = items[Math.floor(Math.random() * items.length)];
    const correct = L(q.translation);
    const seen = new Set([correct]);
    const distractors = [];
    for (const it of shuffle(items)) {
      const base = q.group.split(':').slice(0, 2).join(':');
      if (it.group.startsWith(base)) continue; // never use a variation of the same stage
      const m = L(it.translation);
      if (seen.has(m)) continue;
      seen.add(m);
      distractors.push(m);
      if (distractors.length === 2) break;
    }
    const options = shuffle([correct, ...distractors]);

    el.innerHTML = `
      <p class="crumb"><a href="#/learn">← ${esc(t('learn.title'))}</a> · ${esc(t('learn.score', { score, count }))}</p>
      <h1>${esc(t('learn.quiz'))}</h1>
      <section class="card quiz-q">
        <p class="section-title">${esc(t('learn.whatMeans'))}</p>
        ${arabic(q.arabic)}
        <div class="options" role="group" aria-label="${esc(t('learn.options'))}">
          ${options.map((o, i) => `<button type="button" data-ok="${o === correct}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}
        </div>
        <div id="fb" aria-live="polite"></div>
      </section>`;

    el.querySelector('.options').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const ok = b.dataset.ok === 'true';
      count += 1;
      if (ok) score += 1;
      recordAnswer(ok);
      el.querySelectorAll('.options button').forEach((x) => {
        x.disabled = true;
        if (x.dataset.ok === 'true') x.classList.add('correct');
      });
      if (!ok) b.classList.add('wrong');
      el.querySelector('#fb').innerHTML = `
        <div class="feedback">
          <p class="verdict">${esc(ok ? t('learn.correct') : t('learn.incorrect'))}</p>
          <p>${esc(t('learn.explain'))}</p>
          ${words(q.words)}
          <p class="small feedback-src">${esc(t('learn.from'))}: <a href="${esc(safeRoute(q.route))}">${esc(L(q.source))}</a></p>
        </div>
        <div class="btn-row"><button type="button" class="btn" id="next">${esc(t('learn.nextQ'))}</button></div>`;
      el.querySelector('#next').addEventListener('click', ask);
      el.querySelector('#next').focus();
    });
  };
  ask();
}

export async function matchView(el) {
  setTitle(t('learn.match'));
  const { items } = await buildPool();

  const round = () => {
    // Unique Arabic words with unique meanings.
    const byAr = new Map();
    for (const it of items) for (const w of it.words || []) {
      if (!byAr.has(w.ar) && w.ar.split(' ').length <= 2) byAr.set(w.ar, w);
    }
    const picked = [];
    const meanings = new Set();
    for (const w of shuffle([...byAr.values()])) {
      const m = L(w);
      if (meanings.has(m)) continue;
      meanings.add(m);
      picked.push(w);
      if (picked.length === 5) break;
    }
    const left = shuffle(picked.map((w, i) => ({ i, text: w.ar })));
    const right = shuffle(picked.map((w, i) => ({ i, text: L(w) })));
    let selL = null;
    let selR = null;
    let solved = 0;

    el.innerHTML = `
      <p class="crumb"><a href="#/learn">← ${esc(t('learn.title'))}</a></p>
      <h1>${esc(t('learn.match'))}</h1>
      <p class="muted">${esc(t('learn.matchHelp'))}</p>
      <div class="match">
        <div class="match-col">${left.map((x) => `<button type="button" class="ar" lang="ar" dir="rtl" data-side="l" data-i="${esc(x.i)}" aria-pressed="false">${esc(x.text)}</button>`).join('')}</div>
        <div class="match-col">${right.map((x) => `<button type="button" data-side="r" data-i="${esc(x.i)}" aria-pressed="false">${esc(x.text)}</button>`).join('')}</div>
      </div>
      <p id="mfb" aria-live="polite" class="muted"></p>
      <div class="btn-row"><button type="button" class="btn ghost" id="again">${esc(t('learn.newRound'))}</button></div>`;

    const fb = el.querySelector('#mfb');
    el.querySelector('#again').addEventListener('click', round);
    el.querySelector('.match').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.classList.contains('solved')) return;
      const side = b.dataset.side;
      el.querySelectorAll(`.match button[data-side="${side}"]`).forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      if (side === 'l') selL = b; else selR = b;
      if (selL && selR) {
        const ok = selL.dataset.i === selR.dataset.i;
        recordAnswer(ok);
        if (ok) {
          [selL, selR].forEach((x) => { x.classList.add('solved'); x.setAttribute('aria-pressed', 'false'); x.disabled = true; });
          solved += 1;
          fb.textContent = solved === picked.length ? t('learn.matchDone') : t('learn.correct');
        } else {
          [selL, selR].forEach((x) => { x.classList.add('shake'); x.setAttribute('aria-pressed', 'false'); });
          const a = selL, c = selR;
          setTimeout(() => { a.classList.remove('shake'); c.classList.remove('shake'); }, 700);
          fb.textContent = t('learn.tryAgain');
        }
        selL = selR = null;
      }
    });
  };
  round();
}
