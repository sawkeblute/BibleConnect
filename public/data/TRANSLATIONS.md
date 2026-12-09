# Bible translations

All three bundled Bible texts are public domain. Text is stored by book for on-demand loading; users do not download all versions when opening the reader.

- WEBP: World English Bible, Protestant edition. https://ebible.org/details.php?id=engwebp
- BSB: The Holy Bible, Berean Standard Bible. Produced in cooperation with Bible Hub, Discovery Bible, unfoldingWord, Bible Aquifer, OpenBible.com, and the Berean Bible Translation Committee. Publisher text: https://bereanbible.com/bsb.txt ; public-domain declaration: https://berean.bible/licensing.htm
- ASV: American Standard Version (1901), supplied by eBible.org. https://ebible.org/eng-asv/ ; source: https://ebible.org/Scriptures/eng-asv_usfx.zip

BSB and ASV retrieved December 9, 2026. Import using `python3 scripts/import-translations.py /path/bsb.txt /path/eng-asv_usfx.zip`.

Source SHA-256:
- BSB: 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96
- ASV: 44c54b9ae00d19b91543fa04e40761a2f49bf8e48a383de953bd4e9d49372a5d

The importer retains verse wording and numbering, normalizes whitespace, and excludes footnotes, cross-references, and formatting metadata. Empty verse entries omitted in these editions stay omitted, rather than borrowing words from another translation. These two datasets each contain 31,086 nonempty verses across 1,189 chapters and 66 books. Their verse counts differ from WEBP because of textual differences.

The reader supports all three versions. Discover search and generated quizzes continue using the existing WEBP dataset.
