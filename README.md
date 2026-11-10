# BibleConnect prototype

## Run locally

From this folder, start a small local web server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). The reader loads one WEBP book file at a time from `data/webp/`.

## Bible text

The reader uses the 66-book Protestant edition of the World English Bible (WEBP), sourced from [eBible.org](https://ebible.org/details.php?id=engwebp). The text is public domain; the translation name is an eBible.org trademark. USFM formatting, footnotes, and cross-reference apparatus are omitted from the reader data; verse wording is retained.

If you need to regenerate the book files, download the current WEBP USFM package from eBible.org and run:

```sh
python3 scripts/import_webp_usfm.py /path/to/engwebp_usfm.zip
```
