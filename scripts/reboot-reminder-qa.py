"""Bounded reboot checks on a dedicated API 36 AVD, using only fictional records.

Run start-reboot-emulator.ps1, then prepare, reboot, delivery, observe and finish.
The existing signed 0.35.1 preview is used unchanged; no build or physical phone.
"""
import argparse
import base64
import ctypes
from ctypes import wintypes
from datetime import datetime, timedelta, timezone
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import time
import xml.etree.ElementTree as ET

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('phase', choices=['prepare', 'resume', 'reboot', 'delivery', 'observe', 'finish'])
parser.add_argument('--run', default='reboot-2026-12-09')
args = parser.parse_args()
assert re.fullmatch('[a-z0-9-]+', args.run)
spec = importlib.util.spec_from_file_location('nativeqa', Path(__file__).with_name('native-journal-qa.py'))
q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)
q.SERIAL = 'emulator-5582'
q.OUT = q.ROOT / 'artifacts/qa' / args.run
os.environ['TRIFELLE_QA_OUTPUT'] = 'artifacts/qa/' + args.run
AVD = 'TrifelleRebootAPI36'
SHA = '02ae8591d131a599c741babb39683826ed632cdc79166e5ccfeec18bda9563cf'
NODE = os.environ.get('TRIFELLE_NODE', 'node')
OPT = 'cycle-tracker.reminder-opt-ins.v1'
TITLE = 'Fictional upgrade reminder'
PREFS = q.PRIVATE + '/shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml'
launch = json.loads((q.OUT / 'launch.json').read_text(encoding='utf-8-sig'))
assert launch['avd'] == AVD and launch['emulatorVersion'] == '37.3.10'


def adb(*values, check=True):
    try:
        return subprocess.run([q.ADB, '-s', q.SERIAL, *values], capture_output=True,
                              check=check, timeout=120 if values[0] == 'install' else 20).stdout
    except subprocess.TimeoutExpired:
        if check:
            raise
        return b''


q.adb = adb


def host_alive():
    kernel = ctypes.WinDLL('kernel32', use_last_error=True)
    kernel.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    kernel.OpenProcess.restype = wintypes.HANDLE
    kernel.GetExitCodeProcess.argtypes = [wintypes.HANDLE, ctypes.POINTER(wintypes.DWORD)]
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    handle = kernel.OpenProcess(0x1000, False, launch['processId'])
    assert handle, 'Emulator host process exited'
    try:
        code = wintypes.DWORD()
        assert kernel.GetExitCodeProcess(handle, ctypes.byref(code)) and code.value == 259
    finally:
        kernel.CloseHandle(handle)


def wait(predicate, seconds=60):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        host_alive()
        value = predicate()
        if value:
            return value
        time.sleep(.5)
    raise AssertionError('QA deadline exceeded; retain evidence and inspect the emulator')


def record(name, **value):
    result = dict(fictional=True, apkSha256=SHA, emulatorVersion='37.3.10',
                  atUtc=datetime.now(timezone.utc).isoformat(), **value)
    (q.OUT / (name + '.json')).write_text(json.dumps(result, indent=2))
    print(json.dumps({'check': name, **value}), flush=True)


def boot_id():
    return adb('shell', 'cat /proc/sys/kernel/random/boot_id', check=False).decode().strip()


def ready(previous=None):
    identifier = boot_id()
    return (re.fullmatch('[a-f0-9-]{36}', identifier) and identifier != previous
            and adb('shell', 'getprop sys.boot_completed', check=False).strip() == b'1'
            # -no-boot-anim leaves this service unset on a fresh AVD.
            and adb('shell', 'getprop init.svc.bootanim', check=False).strip() in (b'', b'stopped'))


def guard(installed=True):
    host_alive()
    assert adb('emu', 'avd', 'name').decode().splitlines()[0] == AVD
    assert q.shell('getprop ro.kernel.qemu') == '1'
    assert q.shell('getprop ro.build.version.sdk') == '36'
    assert q.shell('getprop persist.sys.timezone') == 'America/New_York'
    assert q.shell('id -u') == '0'
    assert ready()
    q.SCREEN_BOTTOM = int(re.findall(r'(\d+)x(\d+)', q.shell('wm size'))[-1][1]) - 20
    path = adb('shell', 'pm path ' + q.APP, check=False).decode().strip().removeprefix('package:')
    if not installed:
        assert not path, 'Prepare only a fresh, dedicated fictional-data device'
        return
    assert path.startswith('/data/app/') and path.endswith('/base.apk') and '\n' not in path
    assert q.shell('sha256sum ' + shlex.quote(path)).split()[0] == SHA
    q.INSTALLED_SHA = SHA


def pending():
    raw = adb('exec-out', 'cat', PREFS, check=False)
    return {n.get('name').removeprefix('notification_request-'): base64.b64decode(n.text)
            for n in ET.fromstring(raw).findall('string')
            if n.get('name', '').startswith('notification_request-')} if raw else {}


def enabled():
    return json.loads(q.read(OPT) or '{"enabled":[]}')['enabled']


def inspect(name):
    q.snapshot(name)
    output = subprocess.run([NODE, '--experimental-strip-types', 'scripts/upgrade-reminder-fixture.mjs',
                             'inspect', name, json.dumps(enabled()), q.shell('date -u +%Y-%m-%dT%H:%M:%SZ'),
                             'America/New_York'], cwd=q.ROOT, check=True, capture_output=True,
                            text=True, timeout=180)
    value = json.loads(output.stdout)
    desired = {r['id'] for r in value['plan']['notifications']}
    wait(lambda: set(pending()) == desired)
    queued = pending()
    for item in value['plan']['notifications']:
        assert int(item['at']).to_bytes(8, 'big') in queued[item['id']]
    assert all(b'FICTIONAL PRIVATE' not in raw for raw in queued.values())
    return value


def field(label, value):
    assert re.fullmatch('[A-Za-z0-9 ,:._-]+', value)
    q.tap(label, scroll=True)
    q.shell('input keycombination 113 29')
    q.shell('input text ' + shlex.quote(value.replace(' ', '%s')))
    q.shell('input keyevent 4')


def alerts():
    q.tap('Your data')
    q.tap('Alerts', scroll=True)


def configure(days, when):
    q.tap('Edit cycle reminder: ' + TITLE, scroll=True)
    field('Day 1 date (YYYY-MM-DD)', q.shell('date +%F'))
    field('Remind me on days', days)
    field('Reminder local time (HH:MM)', when)
    before = q.read(q.VAULT)
    q.tap('Save cycle-day reminder', scroll=True)
    wait(lambda: q.read(q.VAULT) != before)
    q.find('Edit cycle reminder: ' + TITLE, scroll=True)


def health(name):
    events = q.shell('logcat -b events -d -v threadtime')
    crashes = q.shell('logcat -b crash -d -v threadtime')
    (q.OUT / (name + '-events.txt')).write_text(events)
    (q.OUT / (name + '-crashes.txt')).write_text(crashes)
    assert not re.search(r'\bam_anr\b', events), 'Android ANR detected'
    assert not re.search(r'FATAL EXCEPTION|Fatal signal|Abort message', crashes), 'Native/system crash detected'
    root = q.dump()
    assert not any('isn\'t responding' in n.get('text', '') for n in root.iter('node'))


def reboot(name, plan):
    ids = {r['id'] for r in plan['plan']['notifications']}
    times = sorted(r['at'] for r in plan['plan']['notifications'])
    assert len(ids) >= 2 and set(pending()) == ids
    pointer = q.read(q.VAULT)
    choices = enabled()
    q.tap('Lock journal')
    q.find('Unlock journal', scroll=True)
    q.shell('input keyevent 3')
    previous = boot_id()
    start = time.monotonic()
    adb('reboot')
    wait(lambda: ready(previous), seconds=240)
    adb('root')
    wait(lambda: adb('shell', 'id -u', check=False).strip() == b'0')
    guard()
    duration = round(time.monotonic() - start, 2)
    assert 'RUNNING_UNLOCKED' in q.shell('dumpsys user')
    assert 'stopped=false' in q.shell('dumpsys package ' + q.APP)
    assert q.read(q.VAULT) == pointer and enabled() == choices
    q.snapshot(name + '-locked')  # Check ciphertext checksum before any app launch.
    wait(lambda: set(pending()) == ids)
    def rearmed():
        raw = q.shell('dumpsys alarm')
        found = sorted(int(t) for t in re.findall(r'Alarm\{[^\n}]*type 0 origWhen (\d+) [^\n}]*' + re.escape(q.APP) + r'\}', raw))
        return raw if found == times else None
    (q.OUT / (name + '-alarms.txt')).write_text(wait(rearmed))
    q.shell('input keyevent 224')
    q.shell('wm dismiss-keyguard')
    health(name)
    root = q.dump()
    assert not any(n.get('package') == q.APP for n in root.iter('node')), 'App opened before alarm verification'
    q.capture(name + '-booted')
    record(name + '-boot', previousBootId=previous, currentBootId=boot_id(), bootSeconds=duration,
           hostProcessRetained=True, osAlarmsRearmedBeforeAppOpen=True, exactAlarmCount=len(times),
           exactEncryptedFileRetained=True, choicesRetained=True, noAnrOrCrash=True)


if args.phase == 'resume':
    # Recover an existing fictional fixture after an explicit renderer/host change.
    # This is preparation for a fresh reboot check, never a reboot pass itself.
    wait(ready, seconds=300)
    adb('root')
    wait(lambda: adb('shell', 'id -u', check=False).strip() == b'0')
    guard()
    q.launch()
    q.unlock()
    value = inspect('resumed')
    record('resumed', fullRecordsAndAttachmentEqual=True, queueCount=value['plan']['count'],
           notARebootPass=True)
elif args.phase == 'prepare':
    wait(ready, seconds=300)
    adb('root')
    wait(lambda: adb('shell', 'id -u', check=False).strip() == b'0')
    guard(installed=False)
    subprocess.run([NODE, '--experimental-strip-types', 'scripts/upgrade-reminder-fixture.mjs',
                    'create', q.shell('date +%F')], cwd=q.ROOT, check=True)
    fixture = json.loads((q.OUT / 'fixture.json').read_text())
    source = q.OUT / 'legacy.cyclevault'
    assert fixture['fictional'] and hashlib.sha256(source.read_bytes()).hexdigest() == fixture['sha256']
    apk = q.ROOT / 'artifacts/android/trifelle-preview-0.35.1-x86_64.apk'
    assert hashlib.sha256(apk.read_bytes()).hexdigest() == SHA
    print(adb('install', str(apk)).decode(), flush=True)
    guard()
    q.launch()
    wait(lambda: q.shell('test -f ' + q.DB + ' && echo ready || true') == 'ready')
    q.stopped()  # Only fixture setup; never used between scheduling and reboot/delivery.
    uid = q.shell('stat -c %u ' + q.PRIVATE)
    assert uid.isdecimal() and int(uid) >= 10000
    q.shell('mkdir -p ' + q.DIRECTORY)
    adb('push', str(source), q.DIRECTORY + '/a.vault')
    q.shell('chown ' + uid + ':' + uid + ' ' + q.DIRECTORY + ' ' + q.DIRECTORY + '/a.vault; chmod 700 ' + q.DIRECTORY + '; chmod 600 ' + q.DIRECTORY + '/a.vault; restorecon -R ' + q.DIRECTORY)
    q.write(q.VAULT, json.dumps(dict(format='trifelle-vault-files', version=1, state='active', slot='a', bytes=source.stat().st_size, digest=fixture['sha256'])))
    q.launch()
    q.unlock()
    alerts()
    for title in (TITLE, 'Fictional completed reminder'):
        q.tap(title, scroll=True)
        root = q.dump()
        allow = q.hits(root, 'Allow') or q.hits(root, 'ALLOW')
        if allow:
            q.tap_node(allow[0])
    configure('7, 15', '09:17')
    before = inspect('baseline')
    assert before['rawVersion'] == 12 and before['plan']['count'] == 2
    record('prepared', entries=365, medicalRecords=54, attachmentVerified=True, queueCount=2)
else:
    guard()
    if args.phase == 'reboot':
        before = inspect('before-first-reboot')
        reboot('first-reboot', before)
        q.launch()
        q.unlock()
        after = inspect('after-first-reboot')
        assert after['alerts'] == before['alerts'] and after['plan'] == before['plan']
        health('first-reboot-reopened')
        q.capture('first-reboot-reopened')
        record('first-reboot-complete', fullRecordsAndAttachmentEqual=True, alertStateEqual=True,
               noDuplicates=True, reopenedWithoutIntervention=True)
    elif args.phase == 'delivery':
        alerts()
        due = datetime.fromisoformat(q.shell('date +%Y-%m-%dT%H:%M:%S')) + timedelta(minutes=4)
        assert due.date().isoformat() == q.shell('date +%F'), 'Run this phase away from midnight'
        configure('1, 7, 15', due.strftime('%H:%M'))
        before = inspect('before-delivery-reboot')
        assert before['plan']['count'] == 3
        first = min(before['plan']['notifications'], key=lambda r: r['at'])
        assert first['at'] - int(q.shell('date +%s')) * 1000 > 90000
        reboot('delivery-reboot', before)
        record('delivery-awaiting', identifier=first['id'], scheduledAt=first['at'], appNotOpened=True)
    elif args.phase == 'observe':
        prepared = json.loads((q.OUT / 'delivery-awaiting.json').read_text())
        def delivered():
            raw = q.shell('dumpsys notification --noredact')
            return raw if prepared['identifier'] in raw and TITLE in raw else None
        remaining = (prepared['scheduledAt'] / 1000 - int(q.shell('date +%s'))) + 180
        assert 0 < remaining < 600
        raw = wait(delivered, seconds=remaining)
        assert 'FICTIONAL PRIVATE' not in raw
        (q.OUT / 'delivered-notification.txt').write_text(raw)
        block = next(b for b in raw.split('NotificationRecord(') if prepared['identifier'] in b and TITLE in b)
        posted = int(re.search(r'\bwhen=(\d+)/', block).group(1))
        q.shell('cmd statusbar expand-notifications')
        q.capture('delivered-notification')
        q.tap(TITLE, scroll=True)
        q.find('Passphrase', scroll=True)
        q.unlock()
        q.find('Back to Your data', scroll=True)
        after = inspect('after-delivery')
        before = json.loads((q.OUT / 'before-delivery-reboot-verified.json').read_text())
        assert after['alerts'] == before['alerts'] and after['plan']['count'] == 2
        assert prepared['identifier'] not in pending()
        health('delivery-reopened')
        record('delivery-complete', deliveredAfterRebootBeforeAppOpen=True, scheduledAt=prepared['scheduledAt'],
               notificationTimestamp=posted, delayMs=posted-prepared['scheduledAt'], tapRequiredUnlock=True,
               openedAlerts=True, fullRecordsAndAttachmentEqual=True, remainingOccurrences=2, privateNotesAbsent=True)
    elif args.phase == 'finish':
        q.tap('Reminder settings and test', scroll=True, up=True)
        q.tap('Turn off all reminders', scroll=True)
        wait(lambda: not pending() and not enabled())
        inspect('finished')
        health('finished')
        record('finished', nativeQueueEmpty=True, deliveryChoicesOff=True, finalRecordsEqual=True)
        print(adb('emu', 'kill').decode(), flush=True)
