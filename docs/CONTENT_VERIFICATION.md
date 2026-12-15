# Content Verification Process

Religious accuracy is the highest priority of **Kushū'**. Application code and religious content are kept strictly separate (`content/` contains all JSON content files).

## 1. Verification Statuses

Every religious content record (`stage`, `recitation`, `reference`, `surah`, `occasion`) carries a `verification_status` (or `status` on individual references) using one of four values:

| Value | Meaning |
| --- | --- |
| `verified` | Arabic text, translations (MS & EN), Hadith/Quran references, numbers, narrators, and gradings have been checked by a qualified reviewer against primary sources. |
| `pending` | Carefully drafted content that has **not yet** undergone formal human scholar review. Hadith numbers and gradings must be independently confirmed before changing to `verified`. |
| `needs_review` | An issue or discrepancy was flagged and requires re-verification. |
| `disputed` | Scholars hold recognised differences on the authenticity of the narration or wording; the difference is explicitly explained in the `note` field. |

## 2. Primary Sources

- **Quran:** Verified Uthmani Arabic text (e.g. Tanzil.net / King Fahd Complex). Translations must cite their reference source (e.g. Tafsir Pimpinan Ar-Rahman for MS, Sahih International for EN) and distinguish translation from Tafsir.
- **Adhkar & Supplications:** *Al-Adhkar* by Imam An-Nawawi and *Hisnul Muslim* by Sa'id ibn Ali ibn Wahf Al-Qahtani, cross-referenced directly with the **Kutub Sittah** (Sahih Al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami' At-Tirmidhi, Sunan An-Nasa'i, Sunan Ibn Majah).
- **Tafsir:** Tafsir Ibn Kathir, Tafsir As-Sa'di, Tafsir At-Tabari (where relevant).

## 3. Editorial Rules

1. **Never fabricate** Quranic verses, Hadith, narrators, or Hadith numbers. If a number cannot be confirmed against a standard edition, leave `number` omitted and mark `status: "pending"`.
2. **Never merge** different authentic narrations into a single synthetic Arabic wording. Preserve each narration as its own variation with its own reference.
3. **Never label every narration in Al-Adhkar as Sahih automatically.** Record the grading and the grading scholar where relevant.
4. **Separate the three layers** clearly in every record:
   - Direct translation (`translation` and `words`)
   - Educational explanation (`explanation` / `summary`)
   - Khushu' reflection (`reflection`) — never presented as Quran or Hadith.
5. **Distinguish legal categories** (Rukun, Sunnah Ab'ad, Sunnah Hai'ah, Post-Solat) and note madhhab context (Shafi'i default for Malaysia, acknowledging other Ahlus Sunnah schools respectfully).
6. **Keep Bahasa Melayu (`ms`) and English (`en`) equally complete.**
