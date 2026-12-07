"""Prepare the pinned, OFL-licensed fallback sources; requires fonttools 4.61.0.

Keep upstream sources in ignored .tools/report-font-sources. No network at runtime.
See assets/fonts/README.md for revisions and SHA-256 values.
"""
from pathlib import Path
import hashlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

sources = Path('.tools/report-font-sources')
for name, expected, variable in [
    ('NotoSansCJKjp-VF.ttf', '240c9b83bf7b386edbae39995ae7e068ed4583f484d92e4a74c34158b5f27b1a', True),
    ('NotoSansSymbols2-Regular.ttf', '630846d528dbe4c4981370a4d0a9475a1fd1491a129bb411f8e157cdb5de13c6', False),
]:
    source = sources / name
    assert hashlib.sha256(source.read_bytes()).hexdigest() == expected, name
    font = TTFont(source, recalcTimestamp=False)
    if variable:
        font = instantiateVariableFont(font, {'wght': 400}, inplace=True)
    # The bundled fontkit subsetter may choose short loca offsets, which divide
    # offsets by two. Pad source glyf records so it never truncates odd offsets.
    # This changes storage alignment only, not glyph contours or character maps.
    font['glyf'].padding = 4
    # Ship the complete license in the font's own readable name metadata too,
    # including in APK/IPA/web assets where repository text files are absent.
    font['name'].setName(Path('assets/fonts/OFL-CJK.txt').read_text(), 13, 3, 1, 0x409)
    target = Path('assets/fonts') / name.replace('-VF', '-Regular')
    font.save(target)
    saved = TTFont(target)
    assert all(offset % 4 == 0 for offset in saved['loca'].locations)
    print(target.name, target.stat().st_size, hashlib.sha256(target.read_bytes()).hexdigest(), flush=True)
