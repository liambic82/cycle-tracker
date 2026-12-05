"""Package public release materials only; never credentials, journals or APKs.

Exact allowlists and per-file hashes make the handoff reviewable. Existing
archives are preserved unless their contents already match the requested pack.
This does not publish a website or submit anything to Google Play.
"""
import hashlib
import json
import posixpath
import re
from pathlib import Path
import subprocess
import zipfile
from html.parser import HTMLParser
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'package.json').read_text())['version']


class Page(HTMLParser):
    def __init__(self, raw):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(raw.decode('utf-8'))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        assert tag not in {'script', 'iframe', 'form'}, 'Static public pages only'
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, 'Duplicate page anchor'
            self.ids.add(attrs['id'])
        self.links.extend(attrs[key] for key in ['href', 'src'] if key in attrs)


def package(relative, files):
    payload = {name: (ROOT / source).read_bytes() for name, source in files.items()}
    for name, raw in payload.items():
        if not name.endswith('.md'):
            continue
        # Keep included documents navigable offline; link other repository
        # references to their source instead of shipping broken relative links.
        def link(match):
            href = match[2]
            parsed = urlsplit(href)
            if parsed.scheme or href.startswith('#') or parsed.path in files:
                return match[0]
            path = posixpath.normpath(posixpath.join(posixpath.dirname(files[name]), parsed.path))
            assert not path.startswith('../') and (ROOT / path).is_file(), f'Missing source reference: {href}'
            target = 'https://github.com/liambic82/cycle-tracker/blob/master/' + path
            if parsed.fragment:
                target += '#' + parsed.fragment
            return f'[{match[1]}]({target})'
        payload[name] = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', link, raw.decode('utf-8')).encode('utf-8')
    pages = {name: Page(raw) for name, raw in payload.items() if name.endswith('.html')}
    for name, page in pages.items():
        for link in page.links:
            parsed = urlsplit(link)
            if parsed.scheme == 'mailto':
                assert parsed.path == 'plowdendigital.apps@gmail.com'
                continue
            assert not parsed.scheme and not parsed.netloc, 'Unexpected external website dependency'
            target = parsed.path or name
            assert target in payload, f'Missing public-site asset: {target}'
            if parsed.fragment:
                assert parsed.fragment in pages[target].ids, 'Broken public-site anchor'
    manifest = {name: {'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}
                for name, raw in sorted(payload.items())}
    payload['SHA256.json'] = (json.dumps(manifest, indent=2) + '\n').encode()
    target = ROOT / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        with zipfile.ZipFile(target) as archive:
            assert set(archive.namelist()) == set(payload), 'Preserve different existing archive'
            assert all(archive.read(name) == raw for name, raw in payload.items()), 'Preserve different existing archive'
    else:
        with zipfile.ZipFile(target, 'x', compression=zipfile.ZIP_DEFLATED) as archive:
            for name, raw in sorted(payload.items()):
                info = zipfile.ZipInfo(name, (2026, 12, 4, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                info.external_attr = 0o644 << 16
                archive.writestr(info, raw)
    with zipfile.ZipFile(target) as archive:
        assert archive.testzip() is None
        assert all(archive.read(name) == raw for name, raw in payload.items())
    print(json.dumps({'path': relative, 'bytes': target.stat().st_size,
                      'sha256': hashlib.sha256(target.read_bytes()).hexdigest(),
                      'files': sorted(payload)}))


if __name__ == '__main__':
    # Verify generated pages before packaging; use the project's configured Node.
    import os
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--revision', type=int, default=1, help='New handoff revision; preserves earlier archives')
    args = parser.parse_args()
    assert args.revision >= 1
    subprocess.run([os.environ.get('TRIFELLE_NODE', 'node'),
                    str(ROOT / 'scripts/build-privacy-pages.mjs'), '--check'], cwd=ROOT, check=True)
    package(f'artifacts/site/trifelle-support-site-{VERSION}.zip', {
        'index.html': 'public/support.html', 'support.html': 'public/support.html',
        'privacy.html': 'public/privacy.html', 'privacy.css': 'public/privacy.css',
        'icon.svg': 'public/icon.svg',
    })
    package(f'artifacts/store-materials/trifelle-release-handoff-{VERSION}-r{args.revision}.zip', {
        name: 'docs/' + name for name in [
            'play-submission-handoff.md', 'play-listing-draft.md',
            'play-installation-checklist.md', 'android-store-build.md',
        ]
    })
