#!/usr/bin/env python3
"""Convert eBible.org's 66-book WEBP USFM archive into lazy-loaded book files.

Usage: python3 scripts/import_webp_usfm.py /path/to/engwebp_usfm.zip
The generated files are plain JSON payloads assigned to window.BC_WEBP so they
can be loaded with a script tag from both a local file preview and a web server.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile

OUT = Path(__file__).resolve().parents[1] / "data" / "webp"
CANONICAL_NAMES = dict(zip(
    "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(),
    [
        "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua", "Judges", "Ruth",
        "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah",
        "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Songs", "Isaiah", "Jeremiah",
        "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum",
        "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts",
        "Romans", "1 Corinthians", "2 Corinthians", "Galatians", "Ephesians", "Philippians", "Colossians",
        "1 Thessalonians", "2 Thessalonians", "1 Timothy", "2 Timothy", "Titus", "Philemon", "Hebrews", "James",
        "1 Peter", "2 Peter", "1 John", "2 John", "3 John", "Jude", "Revelation",
    ],
))


def clean_text(value: str) -> str:
    # Remove translator/editor notes and cross-reference apparatus, retaining
    # the verse wording. These are presentation notes, not part of the text.
    value = re.sub(r"\\f\b.*?\\f\*", " ", value, flags=re.S)
    value = re.sub(r"\\x\b.*?\\x\*", " ", value, flags=re.S)
    value = re.sub(r"\\fig\b.*?\\fig\*", " ", value, flags=re.S)
    value = re.sub(r"\\(?:va|vp|ca)\b.*?\\(?:va|vp|ca)\*", " ", value, flags=re.S)

    # USFM word records contain displayed text followed by machine metadata.
    value = re.sub(r"\\\+?w\s+([^|\\]+)\|[^\\]*?\\\+?w\*", r"\1", value)
    value = re.sub(r"\\\+?[A-Za-z][A-Za-z0-9-]*\*?", " ", value)
    value = re.sub(r"\\\*", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def parse_usfm(raw: str, book_id: str) -> dict:
    book_name = CANONICAL_NAMES.get(book_id, "")
    chapters: dict[str, list[dict[str, str]]] = {}
    chapter = None
    current_verse = None

    def finish_verse() -> None:
        nonlocal current_verse
        if current_verse is not None:
            text = clean_text(current_verse.pop("_raw"))
            if text:
                current_verse["text"] = text
                chapters.setdefault(chapter, []).append(current_verse)
            current_verse = None

    for line in raw.lstrip("\ufeff").splitlines():
        match = re.match(r"\s*\\id\s+([A-Z0-9]+)\s*(.*)", line)
        if match:
            book_id = match.group(1)
            continue

        match = re.match(r"\s*\\c\s+(\d+)", line)
        if match:
            finish_verse()
            chapter = match.group(1)
            chapters.setdefault(chapter, [])
            continue

        if chapter is None:
            continue

        match = re.match(r"\s*\\v\s+([0-9]+[a-z]?(?:-[0-9]+[a-z]?)?)\s*(.*)", line)
        if match:
            finish_verse()
            current_verse = {"type": "verse", "number": match.group(1), "_raw": match.group(2)}
            continue

        # Preserve section headings in their location within the chapter.
        match = re.match(r"\s*\\(?:s|ms|mr|r|d|sp|qa)\d*\s*(.*)", line)
        if match:
            finish_verse()
            heading = clean_text(match.group(1))
            if heading:
                chapters.setdefault(chapter, []).append({"type": "heading", "text": heading})
            continue

        if current_verse is not None:
            current_verse["_raw"] += " " + line

    finish_verse()
    if not book_name or not chapters:
        raise ValueError(f"Could not parse book {book_id}")
    return {"bookId": book_id, "book": book_name, "chapters": chapters}


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    archive = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    count = 0
    with ZipFile(archive) as zf:
        for name in zf.namelist():
            if not re.match(r"\d{2}-[A-Z0-9]+engwebp\.usfm$", name):
                continue
            if name.startswith("00-"):
                continue
            raw = zf.read(name).decode("utf-8-sig")
            book = parse_usfm(raw, name.split("-")[1].split("engwebp")[0])
            out = OUT / f"{book['bookId']}.js"
            payload = json.dumps(book, ensure_ascii=False, separators=(",", ":"))
            payload = payload.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
            out.write_text(f"window.BC_WEBP=window.BC_WEBP||{{}};window.BC_WEBP[{json.dumps(book['bookId'])}]={payload};\n", encoding="utf-8")
            count += 1
    if count != 66:
        raise SystemExit(f"Expected 66 canon books; generated {count}")
    print(f"Generated {count} WEBP book files in {OUT}")


if __name__ == "__main__":
    main()
