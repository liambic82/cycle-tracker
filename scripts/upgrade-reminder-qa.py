"""Preview-only upgrade/reminder checks on a dedicated disposable AOSP AVD.

Uses fictional fixtures, exact retained APK hashes, and an explicit device guard.
Never selects a physical phone or share recipient. No store build/upload is used.
Run phases in order; evidence remains under ignored artifacts/qa/upgrade-reminders.
"""
import argparse
import base64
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

spec = importlib.util.spec_from_file_location('nativeqa', Path(__file__).with_name('native-journal-qa.py'))
q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)
q.SERIAL = 'emulator-5590'
AVD = 'TrifelleUpgradeAPI36'
q.OUT = q.ROOT / 'artifacts/qa/upgrade-reminders'
q.OUT.mkdir(parents=True, exist_ok=True)
NODE = os.environ.get('TRIFELLE_NODE', 'node')
OPT = 'cycle-tracker.reminder-opt-ins.v1'
PREFS = q.PRIVATE + '/shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml'
TITLE = 'Fictional upgrade reminder'
ENABLED = ['cycle-upgrade', 'cycle-completed']
# Retained clock-fix build used for the detailed run before one backup-copy correction.
PRE_WORDING_SHA = '756af518958c6cee0b7a2bef44f2b3a1e3457769ca06e73e505cce7182c83738'
APKS = {
    '0.32.0': '93aa105e50cc39db24ce4378d8ef667c6f3cefc130f9e90af9c83d9607b07134',
    '0.35.0': '61acd7cedd5c1a93521ea3743ff73b08eb495d29b35013c6b495299915f824dc',
    '0.35.1': '02ae8591d131a599c741babb39683826ed632cdc79166e5ccfeec18bda9563cf',
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('phase', choices=['baseline', 'baseline-verify', 'upgrade', 'multiple', 'patch', 'timezone', 'permission', 'reboot', 'reboot-verify', 'delivery-baseline', 'delivery-baseline-verify', 'delivery', 'observe', 'restore', 'clear', 'final'])
args = parser.parse_args()
fixture = json.loads((q.OUT / 'fixture.json').read_text())
assert fixture['fictional'] is True
assert hashlib.sha256((q.OUT / 'legacy.cyclevault').read_bytes()).hexdigest() == fixture['sha256']


def guard():
    assert q.shell('getprop ro.kernel.qemu') == '1', 'Emulator only'
    assert q.adb('emu', 'avd', 'name').decode().splitlines()[0] == AVD, 'Wrong disposable AVD'
    assert q.shell('getprop ro.build.version.sdk') == '36'
    assert q.shell('getprop sys.boot_completed') == '1'
    assert q.shell('id -u') == '0', 'Use adb root on the dedicated AVD'
    q.SCREEN_BOTTOM = int(re.findall(r'(\d+)x(\d+)', q.shell('wm size'))[-1][1]) - 20
    path = q.adb('shell', 'pm path ' + q.APP, check=False).decode().strip().removeprefix('package:')
    if not path:
        assert args.phase in ('baseline', 'delivery-baseline'), 'Preview must be installed'
        return None
    assert path.startswith('/data/app/') and path.endswith('/base.apk') and '\n' not in path
    q.INSTALLED_SHA = q.shell('sha256sum ' + shlex.quote(path)).split()[0]
    assert q.INSTALLED_SHA in (*APKS.values(), PRE_WORDING_SHA), 'Unrecognized preview APK'
    if args.phase == 'multiple':
        assert q.INSTALLED_SHA == APKS['0.35.0'], 'Run the migration/multiple-days phase before patching'
    if args.phase == 'timezone':
        assert q.INSTALLED_SHA in (APKS['0.35.0'], APKS['0.35.1'], PRE_WORDING_SHA)
    if args.phase not in ('baseline', 'baseline-verify', 'upgrade', 'multiple', 'patch', 'timezone'):
        assert q.INSTALLED_SHA in (APKS['0.35.1'], PRE_WORDING_SHA), 'Clock-corrected preview required'
    return q.INSTALLED_SHA


def install(version):
    path = q.ROOT / f'artifacts/android/trifelle-preview-{version}-x86_64.apk'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == APKS[version], 'Retained APK changed'
    print(q.adb('install', '-r', str(path)).decode().strip(), flush=True)
    assert guard() == APKS[version]


def wait_for(predicate, seconds=45):
    until = time.monotonic() + seconds
    while time.monotonic() < until:
        value = predicate()
        if value:
            return value
        time.sleep(.4)
    raise AssertionError('Native state did not settle')


def pending():
    raw = q.adb('exec-out', 'cat', PREFS, check=False)
    if not raw:
        return {}
    return {n.get('name').removeprefix('notification_request-'): base64.b64decode(n.text)
            for n in ET.fromstring(raw).findall('string') if n.get('name', '').startswith('notification_request-')}


def enabled():
    return json.loads(q.read(OPT) or '{"enabled":[]}')['enabled']


def record(name, **values):
    evidence = {'fictional': True, 'phase': args.phase, 'apkSha256': q.INSTALLED_SHA,
                'recordedAtUtc': datetime.now(timezone.utc).isoformat(), **values}
    (q.OUT / (name + '.json')).write_text(json.dumps(evidence, indent=2))
    print(json.dumps({'check': name, **values}), flush=True)


def inspect(name):
    q.snapshot(name)
    now = q.shell('date -u +%Y-%m-%dT%H:%M:%SZ')
    zone = q.shell('getprop persist.sys.timezone')
    output = subprocess.run([NODE, '--experimental-strip-types', 'scripts/upgrade-reminder-fixture.mjs',
                             'inspect', name, json.dumps(enabled()), now, zone],
                            cwd=q.ROOT, check=True, capture_output=True, text=True, timeout=180)
    return json.loads(output.stdout)


def matches_plan(name):
    value = inspect(name)
    expected = {r['id'] for r in value['plan']['notifications']}
    try:
        actual = wait_for(lambda: pending() if set(pending()) == expected else None) if expected else {}
    except AssertionError:
        record(name + '-mismatch', expectedIds=sorted(expected), actualIds=sorted(pending()))
        raise
    if not expected:
        wait_for(lambda: not pending())
    assert all(b'FICTIONAL PRIVATE' not in raw for raw in actual.values())
    assert all(b'Fictional completed reminder' not in raw for raw in actual.values())
    for reminder in value['plan']['notifications']:
        # Java serialization writes DateTrigger.timestamp as a big-endian long.
        assert int(reminder['at']).to_bytes(8, 'big') in actual[reminder['id']], 'Wrong native trigger time'
    record(name + '-queue', nativeMatchesPlan=True, count=len(expected), recordsEqual=True,
           rawVersion=value['rawVersion'], privateNotesAbsent=True)
    return value


def open_journal():
    q.stopped()
    q.launch()
    q.unlock()


def alerts():
    q.tap('Your data')
    q.tap('Alerts', scroll=True)


def field(label, value):
    assert re.fullmatch(r'[A-Za-z0-9 ,:._-]+', value), 'Fictional form values only'
    q.tap(label, scroll=True)
    time.sleep(.25)
    q.shell('input keycombination 113 29')
    q.shell('input text ' + shlex.quote(value.replace(' ', '%s')))
    q.shell('input keyevent 4')


def edit_days(days):
    q.tap('Edit cycle reminder: ' + TITLE, scroll=True)
    field('Remind me on days', days)
    save_action('Save cycle-day reminder')
    q.find('Edit cycle reminder: ' + TITLE, scroll=True)


def save_action(label):
    before = q.read(q.VAULT)
    q.tap(label, scroll=True)
    wait_for(lambda: q.read(q.VAULT) != before, seconds=90)


def export_backup(name):
    q.tap('Your data')
    q.tap('Download encrypted backup', scroll=True)
    prefix = q.PRIVATE + '/cache/cycle-text-exports'
    def ready():
        paths = q.shell('find ' + prefix + " -type f -name '*.cyclevault' 2>/dev/null || true").splitlines()
        if not paths:
            return None
        assert len(paths) == 1 and paths[0].startswith(prefix + '/')
        raw = q.adb('exec-out', 'cat', paths[0])
        try:
            json.loads(raw)
        except ValueError:
            return None
        (q.OUT / (name + '.cyclevault')).write_bytes(raw)
        return raw
    raw = wait_for(ready)
    def share_sheet():
        root = q.dump()
        return q.hits(root, 'Sharing', contains=True) or q.hits(root, 'No apps can perform this action.')
    wait_for(share_sheet)
    q.shell('input keyevent 4')
    q.find('Your data')
    return raw


installed = guard()
if args.phase == 'delivery-baseline':
    # Explicit recovery after losing a disposable emulator overlay. This does not
    # count as an upgrade or reboot pass; use the earlier retained upgrade evidence.
    assert installed is None, 'Recovery setup requires a fresh disposable overlay'
    source = q.OUT / 'permission-restored.cyclevault'
    pointer = json.loads((q.OUT / 'permission-restored-pointer.json').read_text())
    evidence = json.loads((q.OUT / 'permission-restored-queue.json').read_text())
    assert evidence['fictional'] and evidence['apkSha256'] in (APKS['0.35.1'], PRE_WORDING_SHA)
    assert source.stat().st_size == pointer['bytes']
    assert hashlib.sha256(source.read_bytes()).hexdigest() == pointer['digest']
    install('0.35.1')
    q.shell('cmd alarm set-timezone America/New_York')
    assert q.shell('date +%F') == fixture['today'], 'Use a fixture for the current device day'
    q.launch()
    wait_for(lambda: q.shell('test -f ' + q.DB + ' && echo ready || true') == 'ready')
    q.stopped()
    uid = q.shell('stat -c %u ' + q.PRIVATE)
    assert uid.isdecimal() and int(uid) >= 10000
    q.shell('mkdir -p ' + q.DIRECTORY)
    q.adb('push', str(source), q.DIRECTORY + '/a.vault')
    q.shell('chown ' + uid + ':' + uid + ' ' + q.DIRECTORY + ' ' + q.DIRECTORY + '/a.vault; chmod 700 ' + q.DIRECTORY + '; chmod 600 ' + q.DIRECTORY + '/a.vault; restorecon -R ' + q.DIRECTORY)
    q.write(q.VAULT, json.dumps({**pointer, 'slot': 'a'}))
if args.phase in ('delivery-baseline', 'delivery-baseline-verify'):
    open_journal()
    alerts()
    for identifier, label in zip(ENABLED, (TITLE, 'Fictional completed reminder')):
        if identifier in enabled():
            continue
        q.tap(label, scroll=True)
        root = q.dump()
        allow = q.hits(root, 'Allow') or q.hits(root, 'ALLOW')
        if allow:
            q.tap_node(allow[0])
    wait_for(lambda: set(enabled()) == set(ENABLED))
    assert matches_plan('delivery-baseline')['plan']['count'] == 2
    record('delivery-baseline-summary', explicitlyReseeded=True, recordsAndAttachmentIntact=True,
           source='permission-restored.cyclevault', notAnUpgradeOrRebootPass=True)
if args.phase == 'baseline':
    assert installed is None, 'Baseline requires the fresh dedicated AVD; never downgrade'
    install('0.32.0')
    q.shell('cmd alarm set-timezone America/New_York')
    assert q.shell('date +%F') == fixture['today'], 'Regenerate fixtures for the device day'
    q.launch()
    wait_for(lambda: q.shell('test -f ' + q.DB + ' && echo ready || true') == 'ready')
    q.stopped()
    uid = q.shell('stat -c %u ' + q.PRIVATE)
    assert uid.isdecimal() and int(uid) >= 10000
    q.shell('mkdir -p ' + q.DIRECTORY)
    q.adb('push', str(q.OUT / 'legacy.cyclevault'), q.DIRECTORY + '/a.vault')
    q.shell('chown ' + uid + ':' + uid + ' ' + q.DIRECTORY + ' ' + q.DIRECTORY + '/a.vault; chmod 700 ' + q.DIRECTORY + '; chmod 600 ' + q.DIRECTORY + '/a.vault; restorecon -R ' + q.DIRECTORY)
    q.write(q.VAULT, json.dumps({'format': 'trifelle-vault-files', 'version': 1, 'state': 'active', 'slot': 'a', 'bytes': fixture['encryptedBytes'], 'digest': fixture['sha256']}))
    q.launch()
    q.unlock()
    alerts()
    for label in (TITLE, 'Fictional completed reminder'):
        q.tap(label, scroll=True)
        root = q.dump()
        allow = q.hits(root, 'Allow') or q.hits(root, 'ALLOW')
        if allow:
            q.tap_node(allow[0])
    wait_for(lambda: set(enabled()) == set(ENABLED))
    wait_for(lambda: len(pending()) == 1)
if args.phase in ('baseline', 'baseline-verify'):
    assert q.INSTALLED_SHA == APKS['0.32.0']
    assert set(enabled()) == set(ENABLED) and len(pending()) == 1
    value = inspect('baseline')
    assert value['rawVersion'] == 11
    # Legacy occurrence identifiers differ; record their actual queue for replacement checks.
    record('baseline', pending=list(pending()), enabled=enabled(), rawVersion=11, recordsEqual=True)
    q.stopped()
elif args.phase == 'upgrade':
    assert installed == APKS['0.32.0']
    before = q.read(q.VAULT)
    old = json.loads((q.OUT / 'baseline.json').read_text())
    install('0.35.0')
    assert q.read(q.VAULT) == before, 'Installing must retain the encrypted journal'
    open_journal()
    assert set(enabled()) == set(old['enabled'])
    value = matches_plan('upgraded')
    assert value['alerts']['cycles'][0]['days'] == [14]
    assert value['alerts']['dispositions'][0]['key'].startswith('cycle-upgrade:14:')
    assert value['alerts']['dispositions'][1]['snooze'] is None
    assert not set(old['pending']) & set(pending()), 'Obsolete legacy identifiers remain queued'
    record('upgrade-retention', exactEncryptedFilePreservedAtInstall=True, optInsPreserved=True,
           snoozeMigrated=True, completionPreserved=True, obsoleteLegacyNotificationsReplaced=True)
elif args.phase == 'multiple':
    open_journal()
    alerts()
    initial = inspect('multiple-initial')
    if next(p for p in initial['alerts']['cycles'] if p['id'] == 'cycle-upgrade')['days'] != [14, 21, 29]:
        edit_days('14, 21, 29')
    value = matches_plan('multiple-days')
    assert value['rawVersion'] == 12 and next(p for p in value['alerts']['cycles'] if p['id'] == 'cycle-upgrade')['days'] == [14, 21, 29]
    assert value['plan']['count'] == 3
    q.tap('Remind me later: ' + TITLE, scroll=True)
    snooze_date = (datetime.fromisoformat(fixture['today']) + timedelta(days=2)).date().isoformat()
    if value['occurrences'][0]['date'] == snooze_date:
        snooze_date = (datetime.fromisoformat(fixture['today']) + timedelta(days=3)).date().isoformat()
    field('Snooze date (YYYY-MM-DD)', snooze_date)
    field('Snooze local time (HH:MM)', '19:23')
    save_action('Save snooze')
    snoozed = matches_plan('independent-snooze')
    assert snoozed['plan']['count'] == 3
    old_times = {r['at'] for r in value['plan']['notifications']}
    new_times = {r['at'] for r in snoozed['plan']['notifications']}
    assert len(old_times & new_times) == 2
    save_action('Mark done: ' + TITLE)
    done = matches_plan('independent-done')
    assert done['plan']['count'] == 2
    save_action('Pause cycle reminder: ' + TITLE)
    assert matches_plan('paused')['plan']['count'] == 0
    save_action('Resume cycle reminder: ' + TITLE)
    assert matches_plan('resumed')['plan']['count'] == 2
    edit_days('20, 28')
    edited = matches_plan('edited-days')
    assert next(p for p in edited['alerts']['cycles'] if p['id'] == 'cycle-upgrade')['days'] == [20, 28] and edited['plan']['count'] == 2
    assert not {r['id'] for r in done['plan']['notifications']} & set(pending())
    q.tap('Lock journal')
    q.find('Unlock journal', scroll=True)
    open_journal()
    reopened = matches_plan('multiple-reopened')
    assert reopened['alerts'] == edited['alerts']
    record('multiple-days-summary', independentDays=True, snoozeAndDoneIndependent=True, pauseResume=True,
           removedDatesCancelled=True, recordsAndAttachmentIntact=True, savedAndReopened=True)
elif args.phase == 'patch':
    assert installed == APKS['0.35.0']
    before = q.read(q.VAULT)
    previous = inspect('before-clock-patch')
    choices = enabled()
    install('0.35.1')
    assert q.read(q.VAULT) == before
    open_journal()
    assert enabled() == choices
    current = matches_plan('clock-patch-installed')
    assert current['alerts'] == previous['alerts']
    record('patch-retention', exactEncryptedFilePreservedAtInstall=True, optInsPreserved=True,
           allAlertDefinitionsAndDispositionsPreserved=True, recordsAndAttachmentIntact=True)
elif args.phase == 'timezone':
    open_journal()
    original_pid = q.shell('pidof ' + q.APP)
    before = matches_plan('eastern')
    original = q.shell('getprop persist.sys.timezone')
    try:
        q.tap('Lock journal')
        q.find('Unlock journal', scroll=True)
        locked_ids = set(pending())
        q.shell('cmd alarm set-timezone America/Los_Angeles')
        assert set(pending()) == locked_ids, 'Locked journal should not be read to recalculate'
        q.unlock()
        assert q.shell('pidof ' + q.APP) == original_pid, 'Timezone check must retain the same process'
        after = matches_plan('pacific')
        assert [r['at'] - p['at'] for p, r in zip(before['plan']['notifications'], after['plan']['notifications'])] == [10800000] * len(before['plan']['notifications'])
        assert not set(pending()) & locked_ids
        q.tap('Lock journal')
        q.find('Unlock journal', scroll=True)
        q.shell('cmd alarm set-timezone Pacific/Kiritimati')
        q.unlock()
        assert q.shell('pidof ' + q.APP) == original_pid
        across_day = matches_plan('across-date-line')
        assert [r['at'] - p['at'] for p, r in zip(before['plan']['notifications'], across_day['plan']['notifications'])] == [-68400000] * len(before['plan']['notifications'])
        local_day = q.shell('date +%F')
        cycle_day = (datetime.fromisoformat(local_day) - datetime.fromisoformat(fixture['today'])).days + 1
        q.find('Cycle day ' + str(cycle_day), scroll=True)
    finally:
        q.shell('cmd alarm set-timezone ' + original)
    q.tap('Lock journal')
    q.unlock()
    assert q.shell('pidof ' + q.APP) == original_pid
    assert matches_plan('eastern-restored')['plan'] == before['plan']
    record('timezone-summary', shiftsByThreeHoursAfterUnlock=True, oldTimesCancelled=True,
           zoneRestored=True, sameProcess=True, dateLineZoneShift=True,
           dateLineLocalDay=local_day, visibleCycleDayMatches=True)
elif args.phase == 'permission':
    q.shell('pm revoke ' + q.APP + ' android.permission.POST_NOTIFICATIONS')
    open_journal()
    wait_for(lambda: not pending())
    assert set(enabled()) == set(ENABLED)
    record('permission-denied', nativeQueueEmpty=True, choicesRetained=True)
    q.shell('pm grant ' + q.APP + ' android.permission.POST_NOTIFICATIONS')
    open_journal()
    assert matches_plan('permission-restored')['plan']['count'] == 2
elif args.phase in ('reboot', 'reboot-verify'):
    reference = json.loads((q.OUT / 'permission-restored-verified.json').read_text())
    before = {r['id'] for r in reference['plan']['notifications']}
    expected_times = sorted(r['at'] for r in reference['plan']['notifications'])
    assert set(pending()) == before
    if args.phase == 'reboot':
        q.tap('Lock journal')
        q.find('Unlock journal', scroll=True)
        q.shell('input keyevent 3')
        q.adb('reboot')
        time.sleep(5)
        wait_for(lambda: q.adb('shell', 'getprop', 'sys.boot_completed', check=False).strip() == b'1', seconds=240)
        q.adb('root')
        time.sleep(3)
        guard()
    wait_for(lambda: set(pending()) == before)
    def rearmed():
        alarms = q.shell('dumpsys alarm')
        # AlarmManager exposes the app and epoch, not Expo's private identifier extras.
        times = sorted(int(t) for t in re.findall(r'Alarm\{[^\n}]*type 0 origWhen (\d+) [^\n}]*' + re.escape(q.APP) + r'\}', alarms))
        return alarms if times == expected_times else None
    alarms = wait_for(rearmed)
    (q.OUT / 'reboot-alarms.txt').write_text(alarms)
    open_journal()
    matches_plan('reboot-reopened')
    record('reboot-summary', nativeQueueRetained=True, osAlarmsRearmed=True, recordsReopened=True)
elif args.phase == 'delivery':
    open_journal()
    alerts()
    q.tap('Edit cycle reminder: ' + TITLE, scroll=True)
    # Day 15 has no previous snooze/completion; put day 1 fourteen days before today.
    field('Day 1 date (YYYY-MM-DD)', (datetime.fromisoformat(fixture['today']) - timedelta(days=14)).date().isoformat())
    field('Remind me on days', '15, 27')
    due = datetime.fromisoformat(q.shell('date +%Y-%m-%dT%H:%M:%S')) + timedelta(minutes=3)
    assert due.date().isoformat() == fixture['today'], 'Run away from midnight'
    field('Reminder local time (HH:MM)', due.strftime('%H:%M'))
    save_action('Save cycle-day reminder')
    value = matches_plan('delivery-plan')
    expected = min(value['plan']['notifications'], key=lambda r: r['at'])
    assert expected['at'] - int(q.shell('date +%s')) * 1000 > 30000, 'Reschedule a later test time'
    q.shell('input keyevent 3')
    q.shell('am kill ' + q.APP)
    pid = q.adb('shell', 'pidof', q.APP, check=False).decode().strip()
    if pid:
        assert pid.isdecimal()
        q.shell('kill -9 ' + pid)
    assert not q.adb('shell', 'pidof', q.APP, check=False).strip()
    record('delivery-prepared', identifier=expected['id'], at=expected['at'], processAbsent=True,
           notAndroidForceStopped=True, futureOccurrenceCount=value['plan']['count'])
elif args.phase == 'observe':
    prepared = json.loads((q.OUT / 'delivery-prepared.json').read_text())
    def delivered():
        raw = q.shell('dumpsys notification --noredact')
        return raw if prepared['identifier'] in raw and TITLE in raw else None
    raw = wait_for(delivered, seconds=240)
    assert 'FICTIONAL PRIVATE' not in raw
    (q.OUT / 'delivered-notification.txt').write_text(raw)
    block = next(b for b in raw.split('NotificationRecord(')
                 if prepared['identifier'] in b and TITLE in b)
    notification_time = int(re.search(r'\bwhen=(\d+)/', block).group(1))
    record('delivery-timing', scheduledAt=prepared['at'], notificationTimestamp=notification_time,
           delayMs=notification_time - prepared['at'])
    q.shell('cmd statusbar expand-notifications')
    q.capture('delivered-notification')
    q.tap(TITLE, scroll=True)
    q.find('Passphrase', scroll=True)
    q.unlock()
    q.find('Back to Your data', scroll=True)
    record('delivery-observed', actualNotification=True, processWasAbsent=True, tapRequiredUnlock=True,
           openedAlerts=True, privateNotesAbsent=True)
elif args.phase == 'restore':
    open_journal()
    expected = inspect('before-backup')
    raw = export_backup('exported')
    q.stopped()
    q.launch()
    destination = '/sdcard/Download/trifelle-upgrade-fictional.cyclevault'
    q.adb('push', str(q.OUT / 'exported.cyclevault'), destination)
    before = q.read(q.VAULT)
    old_choices = q.read(OPT)
    q.tap('Restore a backup', scroll=True)
    q.tap('Show roots')
    q.tap('Downloads')
    q.tap('trifelle-upgrade-fictional.cyclevault', scroll=True)
    field('Passphrase', 'Fictional wrong passphrase')
    q.tap('I have saved what I need', scroll=True)
    q.tap('Restore journal', scroll=True)
    q.find('The passphrase is incorrect', contains=True, scroll=True)
    assert q.read(q.VAULT) == before and q.read(OPT) == old_choices
    record('wrong-passphrase', priorJournalAndReminderChoicesPreserved=True)
    field('Passphrase', q.PASSWORD)
    q.tap('Restore journal', scroll=True)
    q.find('Calendar')
    wait_for(lambda: not pending() and not enabled())
    restored = inspect('restored')
    expected['alerts']['showDetails'] = False
    assert restored['alerts'] == expected['alerts']
    assert q.read('cycle-tracker.biometric-reference.v1') is None
    assert q.read(q.INTENT) is None
    open_journal()
    assert inspect('restored-reopened')['alerts'] == restored['alerts']
    assert not enabled() and not pending()
    q.shell('rm -f ' + destination)
    record('restore-summary', fullRecordsAndAttachmentPreserved=True, multipleDaysAndDispositionsPreserved=True,
           remindersOff=True, detailedNotificationConsentReset=True, reopened=True,
           biometricReferenceAbsent=True, noRecipientChosen=True)
elif args.phase == 'clear':
    open_journal()
    alerts()
    q.tap(TITLE, scroll=True)
    wait_for(lambda: 'cycle-upgrade' in enabled())
    assert matches_plan('reenabled')['plan']['count'] >= 1
    q.find('Reminder settings and test', scroll=True, up=True)
    q.tap('Reminder settings and test', scroll=True)
    q.tap('Turn off all reminders', scroll=True)
    wait_for(lambda: not pending() and not enabled())
    record('all-off', previouslyScheduled=True, nativeQueueEmpty=True, optInsEmpty=True)
    q.tap(TITLE, scroll=True)
    wait_for(lambda: 'cycle-upgrade' in enabled())
    assert matches_plan('reenabled-for-deletion')['plan']['count'] >= 1
    q.tap('Delete options: ' + TITLE, scroll=True)
    save_action('Delete cycle reminder')
    wait_for(lambda: not pending() and 'cycle-upgrade' not in enabled())
    deleted = inspect('deleted')
    assert not any(p['id'] == 'cycle-upgrade' for p in deleted['alerts']['cycles'])
    assert not pending() and not enabled()
    record('clear-summary', deletionCancelsEveryRemainingDay=True, allRemindersOff=True)
elif args.phase == 'final':
    before = q.read(q.VAULT)
    previous = inspect('before-final-apk')
    choices = enabled()
    install('0.35.1')
    assert q.read(q.VAULT) == before
    open_journal()
    assert enabled() == choices
    current = matches_plan('final-apk')
    assert current['alerts'] == previous['alerts']
    q.tap('Your data')
    q.find('New backups need preview 0.33.0 or later.', contains=True, scroll=True)
    q.capture('final-backup-guidance')
    record('final-apk-summary', exactEncryptedFilePreservedAtInstall=True, recordsAndAttachmentIntact=True,
           alertStateAndChoicesPreserved=True, correctMinimumBackupVersionVisible=True)
