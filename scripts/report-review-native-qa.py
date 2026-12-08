"""Focused report navigation checks on the existing guarded, fictional AOSP AVD.

Uses native-journal-qa.py's disposable-device and fixture checksum guards. Never
selects a physical phone or a share recipient. Restore emulator overrides on exit.
"""
from datetime import date, timedelta
import importlib.util
import hashlib
import json
from pathlib import Path
import re
import time

spec = importlib.util.spec_from_file_location('nativeqa', Path(__file__).with_name('native-journal-qa.py'))
q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)
q.guard()
out = q.ROOT / 'artifacts/qa/report-review/native'
out.mkdir(parents=True, exist_ok=True)
today = json.loads((q.OUT / 'fixtures.json').read_text())[0]['today']
results = {'version': json.loads((q.ROOT / 'package.json').read_text())['version'],
           'apkSha256': q.INSTALLED_SHA, 'fixture': 'attachments', 'checks': []}
apk = q.ROOT / ('artifacts/android/trifelle-preview-' + results['version'] + '-x86_64.apk')
assert hashlib.sha256(apk.read_bytes()).hexdigest() == q.INSTALLED_SHA, 'Installed APK differs from retained build'


def update_screen_bounds():
    dimensions = re.findall(r'(\d+)x(\d+)', q.shell('wm size'))
    q.SCREEN_BOTTOM = int(dimensions[-1][1]) - 20


def capture(name):
    root = q.dump()
    (out / (name + '.xml')).write_bytes(q.ET.tostring(root))
    (out / (name + '.png')).write_bytes(q.adb('exec-out', 'screencap', '-p'))


def record(name):
    results['checks'].append(name)
    (out / 'results.json').write_text(json.dumps(results, indent=2))
    print(name, flush=True)


def open_report():
    q.tap('Your data')
    q.tap('Create doctor summary', scroll=True)
    for label, value in [('Report start date', (date.fromisoformat(today) - timedelta(days=365)).isoformat()), ('Report end date', today)]:
        q.tap(label, scroll=True)
        q.shell('input keycombination 113 29')
        q.text(value)
    q.tap('Preview doctor summary', scroll=True)
    q.find('Doctor summary')
    export = q.box(q.find('Export PDF'))
    tab = q.box(q.find('Your data'))
    assert export[3] <= tab[1], 'Export overlaps navigation'


original_scale = q.shell('settings get system font_scale')
original_size = re.search(r'Override size: (\d+x\d+)', q.shell('wm size'))
restore_size = original_size.group(1) if original_size else 'reset'
try:
    update_screen_bounds()
    q.seed('attachments')
    q.shell('settings put system font_scale 1.0')
    q.launch()
    q.unlock()
    open_report()
    capture('phone-overview')
    record('year-report-opens-with-reachable-export')
    q.tap('Review Flow and bleeding observations', contains=True, scroll=True)
    q.tap('Next 20 items in Flow and bleeding observations', scroll=True)
    q.find('21–40 of', contains=True, scroll=True)
    q.shell('wm size 1080x1440')
    update_screen_bounds()
    time.sleep(1)
    q.find('21–40 of', contains=True, scroll=True)
    q.find('Export PDF')
    capture('resized-page')
    record('native-resize-retains-preview-page')
    q.shell('wm size ' + restore_size)
    update_screen_bounds()
    q.shell('input keyevent 4')
    q.find('A clearer picture for your visit.', scroll=True, up=True)
    assert not q.hits(q.dump(), 'Export PDF'), 'Review action survived Back to choices'
    q.shell('input keyevent 4')
    q.find('Create doctor summary', scroll=True)
    record('android-back-review-choices-data')
    q.stopped()
    q.shell('settings put system font_scale 1.5')
    q.launch()
    q.unlock()
    open_report()
    capture('large-system-text')
    q.tap('Review Flow and bleeding observations', contains=True, scroll=True)
    q.find('Export PDF')
    capture('large-system-text-expanded')
    record('native-large-text-export-and-section-controls')
finally:
    q.shell('wm size ' + restore_size)
    q.shell('settings put system font_scale ' + (original_scale if original_scale not in ('', 'null') else '1.0'))
