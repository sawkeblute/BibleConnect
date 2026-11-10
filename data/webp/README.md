# World English Bible Protestant (WEBP)

This folder contains the 66-book Protestant canon of the World English Bible, split into one lazy-loaded JavaScript file per book.

- Source: [eBible.org WEBP USFM download](https://ebible.org/details.php?id=engwebp)
- Edition: 2020 stable text edition; the source package used here was updated 2026-10-30.
- Rights: The WEB text is dedicated to the public domain. “World English Bible” is an eBible.org trademark.
- Processing: `scripts/import_webp_usfm.py` converts the source USFM into browser-readable chapter and verse records. It preserves the Scripture wording, removes USFM formatting markers, and does not include footnotes or cross-reference apparatus.

The generated text has not been edited. If the translation itself is changed, do not identify the changed text as the World English Bible.
