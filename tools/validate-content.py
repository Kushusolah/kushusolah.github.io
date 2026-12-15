#!/usr/bin/env python3
"""Validate Kushū' JSON content files, bilingual completeness, and SW precache list."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
VALID_STATUSES = {"verified", "pending", "needs_review", "disputed"}
errors = []


def err(msg):
    errors.append(msg)


def load_json(path: pathlib.Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:
        err(f"Invalid JSON in {path.relative_to(ROOT)}: {exc}")
        return None


def check_bilingual(obj, ctx):
    if not isinstance(obj, dict):
        err(f"{ctx}: expected bilingual object {{ms, en}}")
        return
    for lang in ("ms", "en"):
        val = obj.get(lang)
        if not val or (isinstance(val, str) and not val.strip()):
            err(f"{ctx}: missing or empty '{lang}'")


def check_refs(refs, ctx):
    for i, r in enumerate(refs or []):
        rctx = f"{ctx}.references[{i}]"
        if r.get("status") not in VALID_STATUSES:
            err(f"{rctx}: invalid status '{r.get('status')}'")
        check_bilingual(r.get("source"), f"{rctx}.source")


# 1. Translations parity
ms = load_json(ROOT / "content/translations/ms.json")
en = load_json(ROOT / "content/translations/en.json")


def flatten_keys(d, prefix=""):
    out = set()
    for k, v in d.items():
        p = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            out |= flatten_keys(v, p)
        else:
            out.add(p)
    return out


if ms and en:
    ms_k, en_k = flatten_keys(ms), flatten_keys(en)
    for k in sorted(ms_k - en_k):
        err(f"translations/en.json missing key: {k}")
    for k in sorted(en_k - ms_k):
        err(f"translations/ms.json missing key: {k}")

# 2. Solat sequence and stages
seq = load_json(ROOT / "content/solat/sequence.json")
if seq:
    if len(seq.get("stages", [])) != 21:
        err(f"solat/sequence.json: expected 21 stages, found {len(seq.get('stages', []))}")
    for s in seq.get("stages", []):
        slug = s.get("slug")
        check_bilingual(s.get("title"), f"sequence.{slug}.title")
        if s.get("file"):
            p = ROOT / "content/solat" / s["file"]
            if not p.exists():
                err(f"Missing stage file: {p.relative_to(ROOT)}")
                continue
            d = load_json(p)
            if not d:
                continue
            if d.get("verification_status") not in VALID_STATUSES:
                err(f"{s['file']}: invalid verification_status")
            check_bilingual(d.get("reflection"), f"{s['file']}.reflection")
            check_refs(d.get("references"), s["file"])
            check_refs(d.get("reflection_references"), f"{s['file']}.reflection")
            for r in d.get("recitations", []):
                rctx = f"{s['file']}.{r.get('id')}"
                if not r.get("arabic"):
                    err(f"{rctx}: missing arabic")
                if r.get("verification_status") not in VALID_STATUSES:
                    err(f"{rctx}: invalid verification_status")
                check_bilingual(r.get("label"), f"{rctx}.label")
                check_bilingual(r.get("translation"), f"{rctx}.translation")
                check_bilingual(r.get("explanation"), f"{rctx}.explanation")
                for wi, w in enumerate(r.get("words", [])):
                    if not w.get("ar"):
                        err(f"{rctx}.words[{wi}]: missing ar")
                    check_bilingual(w, f"{rctx}.words[{wi}]")
                check_refs(r.get("references"), rctx)

# 3. Juz Amma index and surahs
idx = load_json(ROOT / "content/quran/surah-index.json")
if idx:
    for s in idx.get("surahs", []):
        slug = s.get("slug")
        check_bilingual(s.get("name"), f"surah-index.{slug}.name")
        check_bilingual(s.get("meaning"), f"surah-index.{slug}.meaning")
        if s.get("file"):
            p = ROOT / "content/quran/juz-amma" / s["file"]
            if not p.exists():
                err(f"Missing surah file: {p.relative_to(ROOT)}")
                continue
            d = load_json(p)
            if not d:
                continue
            if d.get("verification_status") not in VALID_STATUSES:
                err(f"{s['file']}: invalid verification_status")
            if len(d.get("ayahs", [])) != s.get("ayah_count"):
                err(f"{s['file']}: ayah_count mismatch ({len(d.get('ayahs', []))} vs {s.get('ayah_count')})")
            check_bilingual(d.get("summary"), f"{s['file']}.summary")
            check_bilingual(d.get("reflection"), f"{s['file']}.reflection")
            for a in d.get("ayahs", []):
                actx = f"{s['file']}.ayah[{a.get('n')}]"
                if not a.get("arabic"):
                    err(f"{actx}: missing arabic")
                check_bilingual(a.get("translation"), f"{actx}.translation")
                for wi, w in enumerate(a.get("words", [])):
                    if not w.get("ar"):
                        err(f"{actx}.words[{wi}]: missing ar")
                    check_bilingual(w, f"{actx}.words[{wi}]")
            check_refs(d.get("hadith"), s["file"])

# 4. Surah occasions
occ = load_json(ROOT / "content/hadith/surah-occasions.json")
if occ:
    check_bilingual(occ.get("notice"), "surah-occasions.notice")
    for e in occ.get("entries", []):
        ectx = f"surah-occasions.{e.get('id')}"
        if e.get("verification_status") not in VALID_STATUSES:
            err(f"{ectx}: invalid verification_status")
        check_bilingual(e.get("title"), f"{ectx}.title")
        check_bilingual(e.get("occasion"), f"{ectx}.occasion")
        check_bilingual(e.get("establishes"), f"{ectx}.establishes")
        check_refs(e.get("references"), ectx)

# 5. Service Worker precache check
sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
precache_paths = set(re.findall(r"'(\./[^']*)'", sw_text))
for rel in sorted(precache_paths):
    if rel == "./":
        continue
    target = ROOT / rel[2:]
    if not target.exists():
        err(f"sw.js PRECACHE points to missing file: {rel}")

# Ensure every JSON file under content/ is precached and contains no transliteration
for jf in sorted((ROOT / "content").rglob("*.json")):
    rel = "./" + jf.relative_to(ROOT).as_posix()
    if rel not in precache_paths:
        err(f"Content file not listed in sw.js PRECACHE: {rel}")
    raw_text = jf.read_text(encoding="utf-8")
    if '"transliteration"' in raw_text:
        err(f"Disallowed 'transliteration' field found in {rel}")

if errors:
    print(f"FAILED with {len(errors)} error(s):")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print("OK: All JSON content, bilingual keys, references, and sw.js PRECACHE entries validated cleanly.")
