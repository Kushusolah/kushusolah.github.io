// Apply saved theme, Arabic font scale, and language before first paint to avoid a flash.
// Kept external (not inline) so index.html can enforce a strict script-src 'self' CSP.
(function () {
  try {
    var raw = localStorage.getItem('kushu.prefs');
    if (!raw) return;
    var p = JSON.parse(raw);
    if (!p || typeof p !== 'object' || Array.isArray(p)) return;
    if (p.theme === 'light' || p.theme === 'dark') {
      document.documentElement.dataset.theme = p.theme;
    }
    var scale = Number(p.arabicScale);
    if (Number.isFinite(scale) && scale >= 0.8 && scale <= 1.8) {
      document.documentElement.style.setProperty('--ar-scale', String(scale));
    }
    if (p.lang === 'ms' || p.lang === 'en') {
      document.documentElement.lang = p.lang;
    }
  } catch (e) {
    // Ignore unavailable or corrupted localStorage.
  }
})();
