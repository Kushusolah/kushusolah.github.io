# Kushū' (خُشُوع)

**Understand What You Say. Feel What You Pray.**  
*Fahami Apa Yang Dibaca. Hayati Solat Anda.*

Kushū' is a lightweight, offline-capable Progressive Web Application (PWA) built with vanilla HTML, CSS, JavaScript, and JSON to help Sunni Muslims understand every recitation in Solat and the short Surahs of Juz Amma — in **Bahasa Melayu** (default) and **English**.

## Features

- **Understand Your Solat (21 chronological stages):** From Niat and Takbiratul Ihram through Al-Fatihah, Ruku', Iktidal, Sujud, Tashahhud, Salawat Ibrahimiyyah, supplications before Salam, Salam, and Post-Solat Adhkar.
- **Word-by-word & full translations:** Proper RTL Arabic typography (`Noto Naskh Arabic` bundled for offline use), word-by-word meanings, full translations in Malay and English, and optional side-by-side bilingual display (no Latin-script transliteration of Arabic recitations).
- **Authentic Sunnah Variations:** Preserves multiple authentic narrations (Doa Iftitah, Ruku', Iktidal, Sujud, sitting between two Sujud, Tashahhud, Salawat Ibrahimiyyah, supplications before Salam, and Post-Solat Adhkar) with source notes — without merging narrations.
- **Juz Amma Learning Centre:** 10 frequently recited short Surahs ready to study (Al-Ikhlas, Al-Falaq, An-Nas, Al-Kafirun, Al-Kawthar, Al-Asr, An-Nasr, Al-Ma'un, Quraysh, Al-Fil) plus a dedicated guide to Surahs reported in the Prophet's ﷺ prayers.
- **Learn & Practise:** Meaning quiz (which never pits authentic variations of the same stage against each other), word-matching exercises, and local device-only progress tracking.
- **Installable Offline PWA:** No frameworks, no backend, no accounts, no ads, no tracking. Ready for free hosting on GitHub Pages.

## Content Verification

Every religious content record lives under `content/` (separated from application code) and carries a `verification_status` (`verified`, `pending`, `needs_review`, or `disputed`). See [docs/CONTENT_VERIFICATION.md](docs/CONTENT_VERIFICATION.md) for the review policy and primary sources.

Validate all content and the offline cache manifest with:

```bash
python3 tools/validate-content.py
```

## Local Preview & GitHub Pages Deployment

Serve locally with any static HTTP server:

```bash
python3 -m http.server 8000
```

To deploy on GitHub Pages: push this repository to GitHub and enable **Settings → Pages → Deploy from a branch** (`main`, `/ (root)`). `.nojekyll` is already included.
