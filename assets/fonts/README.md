# Report fonts

All report fonts are bundled for offline PDF generation under the SIL Open Font License. No report text is sent to a font service.

Noto Sans Regular and Bold remain the primary faces. They cover Latin, Greek and Cyrillic. Source: [Noto Sans static fonts](https://github.com/notofonts/noto-fonts/tree/main/hinted/ttf/NotoSans), downloaded October 9, 2026; license in `OFL.txt`.

## Additional coverage in 0.34.0

- **Noto Sans CJK JP Regular:** Chinese characters, Japanese kana and Korean Hangul covered by its cmap. Han characters use the font's Japanese default forms; automatic language detection and regional glyph selection are not implemented. This is character coverage, not localization of the app. Regular weight is used for fallback text in both headings and body; existing heading size/color and primary bold text are retained.
- **Noto Sans Symbols 2 Regular:** additional monochrome symbols. This is not a full emoji font. Font selection prefers the primary face, then Symbols 2, then CJK. Only required fallback files are loaded into memory during export and only used glyphs are embedded in the PDF.
- Canonically equivalent accents and Hangul are composed for rendering. Journal and CSV text remain unchanged. Unsupported scripts, emoji/variation sequences, controls and uncomposed marks needing positioning stop PDF export with a selected-record location and codepoints. Nothing is silently removed or replaced.

The static TrueType fallbacks have four-byte-aligned `glyf` records. The pinned `@pdf-lib/fontkit` subsetter can truncate odd offsets when writing a short `loca` table, leaving invisible glyphs despite correct text extraction. Padding changes storage alignment, not contours or character maps. Regression checks compare sampled subset outlines exactly with their source and verify rendered pages and extracted text. [Upstream issue and diagnosis](https://github.com/Hopding/pdf-lib/issues/1232).

## Provenance and reproduction

Retrieved December 6, 2026 from pinned official sources:

| Source                                                                                                                                                                         | Revision                                   | Original SHA-256                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------ |
| [NotoSansCJKjp-VF.ttf](https://github.com/notofonts/noto-cjk/blob/f8d157532fbfaeda587e826d4cd5b21a49186f7c/Sans/Variable/TTF/NotoSansCJKjp-VF.ttf)                             | `f8d157532fbfaeda587e826d4cd5b21a49186f7c` | `240c9b83bf7b386edbae39995ae7e068ed4583f484d92e4a74c34158b5f27b1a` |
| [NotoSansSymbols2-Regular.ttf](https://github.com/notofonts/noto-fonts/blob/ffebf8c1ee449e544955a7e813c54f9b73848eac/hinted/ttf/NotoSansSymbols2/NotoSansSymbols2-Regular.ttf) | `ffebf8c1ee449e544955a7e813c54f9b73848eac` | `630846d528dbe4c4981370a4d0a9475a1fd1491a129bb411f8e157cdb5de13c6` |

CJK copyright: © 2014–2021 Adobe (http://www.adobe.com/), with Reserved Font Name 'Source'. Its upstream license is retained in `OFL-CJK.txt`. Symbols 2 copyright: Copyright 2017 Google Inc. All Rights Reserved.; SIL OFL 1.1 in `OFL.txt`. Both fonts retain their copyright metadata and embed the complete OFL text in name record 13, so the notice also travels with APK, IPA and web font assets.

Place the original sources in ignored `.tools/report-font-sources/`. With FontTools **4.61.0** available, run `python scripts/prepare-report-fonts.py` from the repository root. It verifies both source hashes, instantiates CJK weight 400, aligns glyph records and preserves timestamps. Then run `node scripts/build-report-font-coverage.mjs`; `--check` verifies the generated preflight ranges. No Python tool or source variable font is shipped in the app.

| Bundled derived file           |      Bytes | SHA-256                                                            |
| ------------------------------ | ---------: | ------------------------------------------------------------------ |
| `NotoSansCJKjp-Regular.ttf`    | 21,795,484 | `6bae855e358d8799a3ec0a360f26d683c6b505f320b00c46ea5183c60a7fb4d4` |
| `NotoSansSymbols2-Regular.ttf` |    668,672 | `3274dbd58459c751310c6ee128bce032b0690471715a63d338f062a49d4a9f89` |
