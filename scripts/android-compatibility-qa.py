"""Release smoke checks on two explicitly disposable Android emulators.

Only fictional journals are created. Never selects a physical device, clears app
data, changes signing identities, or sends an export to a recipient. APK installs
are local; these checks do not establish Play delivery or physical-device results.
"""
import argparse
import base64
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
import zipfile

spec = importlib.util.spec_from_file_location('nativeqa', Path(__file__).with_name('native-journal-qa.py'))
q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)

PROFILES = {
    'api26': ('emulator-5582', 'TrifelleCompatibilityAPI26', '26', '4096'),
    '16k': ('emulator-5586', 'TrifelleCompatibility16K35', '35', '16384'),
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--profile', choices=PROFILES, required=True)
parser.add_argument('--apk', type=Path, required=True)
parser.add_argument('--phase', choices=['create', 'upgrade', 'reminder', 'observe', 'reboot', 'inspect', 'splits'], required=True)
parser.add_argument('--split-apks', type=Path, help='Device-specific bundletool archive, used only by splits')
args = parser.parse_args()
q.SERIAL, avd, api, pages = PROFILES[args.profile]
q.APP = 'com.liambic.cycletracker'
q.PRIVATE = '/data/user/0/' + q.APP
q.DB = q.PRIVATE + '/databases/RKStorage'
q.DIRECTORY = q.PRIVATE + '/files/cycle-encrypted-journal-v1'
q.OUT = q.ROOT / 'artifacts/qa/android-compatibility' / ('16k35' if args.profile == '16k' else args.profile)
q.OUT.mkdir(parents=True, exist_ok=True)
q.SCREEN_BOTTOM = 1920  # Full profile; system/IME bounds vary across Android versions.
apk = args.apk.resolve()
assert apk.is_relative_to((q.ROOT / 'artifacts/android-store').resolve()), 'Use a retained local store APK'
assert apk.suffix == '.apk' and apk.is_file()
sha = hashlib.sha256(apk.read_bytes()).hexdigest()
note = 'FICTIONAL compatibility ' + args.profile
prefs = q.PRIVATE + '/shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml'
AAPT = os.environ.get('TRIFELLE_AAPT', str(Path(q.ADB).resolve().parents[1] / 'build-tools/36.0.0/aapt.exe'))


def verify_apk(path):
    badging = subprocess.run([AAPT, 'dump', 'badging', str(path)], check=True,
                             capture_output=True, timeout=60).stdout.decode('utf-8')
    assert re.search(r"^package: name='" + re.escape(q.APP) + r"' ", badging, re.M), 'Store package only'
    assert 'application-debuggable' not in badging, 'Release artifact only'


verify_apk(apk)  # Validate identity before any device mutation or install.
assert bool(args.split_apks) == (args.phase == 'splits')

# Wait for focus and type at a human-scale pace. ADB's single burst can outrun
# controlled-input updates on an old, CPU-constrained emulator.
original_tap_node, original_text = q.tap_node, q.text


def settled_tap(node):
    result = original_tap_node(node)
    time.sleep(.25)
    return result


def paced_text(value):
    for character in value:
        original_text(character)
        time.sleep(.06)


q.tap_node = settled_tap
q.text = paced_text


def unlock():
    q.tap('Passphrase', scroll=True)
    q.text(q.PASSWORD)
    q.shell('input keyevent 4')
    q.tap('Unlock journal', scroll=True)
    q.find('Your calendar', scroll=True)


q.unlock = unlock


def capture(name):
    # Production windows deliberately block screen capture. Keep their accessible
    # hierarchy instead; do not probe secure surfaces with a screenshot command.
    (q.OUT / (name + '.xml')).write_bytes(ET.tostring(q.dump()))


q.capture = capture


def guard():
    assert q.shell('getprop ro.kernel.qemu') == '1', 'Emulator only'
    assert q.adb('emu', 'avd', 'name').decode().splitlines()[0] == avd, 'Wrong disposable AVD'
    assert q.shell('getprop ro.build.version.sdk') == api, 'Wrong Android version'
    if api == '26':  # This image predates the getconf command.
        sizes = set(re.findall(r'^KernelPageSize:\s+(\d+) kB', q.shell('cat /proc/self/smaps'), re.M))
        assert sizes == {'4'}, 'Wrong runtime page size'
    else:
        assert q.shell('getconf PAGE_SIZE') == pages, 'Wrong runtime page size'
    assert q.shell('id -u') == '0', 'Use adb root on this disposable AVD'
    assert q.shell('getprop sys.boot_completed') == '1', 'Wait for boot completion'


def installed():
    path = q.shell('pm path ' + q.APP).removeprefix('package:')
    assert path.startswith('/data/app/') and path.endswith('/base.apk') and '\n' not in path
    digest = q.shell('sha256sum ' + shlex.quote(path)).split()[0]
    assert re.fullmatch('[a-f0-9]{64}', digest)
    return digest


def record(name, **values):
    event = {'fictional': True, 'profile': args.profile, 'avd': avd, 'api': api,
             'pageBytes': int(pages), 'installedSha256': installed(), **values}
    (q.OUT / (name + '.json')).write_text(json.dumps(event, indent=2), encoding='utf-8')
    print(json.dumps({'check': name, **event}), flush=True)


def wait_for(predicate, seconds=90):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        value = predicate()
        if value:
            return value
        time.sleep(.4)
    raise AssertionError('Expected native state did not settle')


def pending():
    raw = q.adb('exec-out', 'cat', prefs, check=False)
    if not raw:
        return {}
    return {n.get('name').removeprefix('notification_request-'): base64.b64decode(n.text)
            for n in ET.fromstring(raw).findall('string')}


def export_paths(prefix):
    # Startup removes the directory itself; an absent directory is a valid empty cache.
    return q.shell('if [ -d ' + prefix + ' ]; then find ' + prefix + " -type f -name '*.cyclevault'; fi").splitlines()


def secure_window(window):
    for section in re.split(r'\n\s*Window #\d+', window):
        heading = section.splitlines()[0] if section else ''
        if q.APP not in heading or 'MainActivity' not in heading:
            continue
        flags = re.search(r'\bfl=#([a-fA-F0-9]+)', section)
        if flags and int(flags.group(1), 16) & 0x2000:
            return True
        if re.search(r'\bSECURE\b', section):
            return True
    return False


def logs():
    raw = q.adb('logcat', '-d', '-v', 'threadtime').decode('utf-8', errors='replace')
    (q.OUT / (args.phase + '-logcat.txt')).write_text(raw, encoding='utf-8')
    # Keep complete logs for review; unrelated system-service failures are not app crashes.
    assert not re.search(r'FATAL EXCEPTION[^\n]*\n[^\n]*Process: ' + re.escape(q.APP) + r'[,\s]', raw)
    assert not re.search(r'Fatal signal[^\n]*\(' + re.escape(q.APP) + r'\)', raw)


def retained_note():
    q.tap(', today,', scroll=True, contains=True)
    q.tap('Notes', scroll=True)
    q.find(note, scroll=True)
    q.tap('Close daily journal')


guard()
if args.profile == '16k':
    # Do not allow compatibility shims to hide an incompatible native dependency.
    q.shell('setprop bionic.linker.16kb.app_compat.enabled false')
    q.shell('setprop pm.16kb.app_compat.disabled true')
    assert q.shell('getprop bionic.linker.16kb.app_compat.enabled') == 'false'
    assert q.shell('getprop pm.16kb.app_compat.disabled') == 'true'

if args.phase == 'splits':
    # Preserve compatibility evidence and work only on its known fictional journal.
    prior_out = q.OUT
    prior = json.loads((prior_out / 'upgrade.json').read_text())
    assert prior['fictional'] and prior['installedSha256'] == sha
    expected_pointer = json.loads((prior_out / 'upgraded-pointer.json').read_text())
    assert json.loads(q.read(q.VAULT)) == expected_pointer
    archive = args.split_apks.resolve()
    assert archive.is_relative_to((q.ROOT / 'artifacts/android-store').resolve())
    assert archive.suffix == '.apks' and archive.is_file()
    q.OUT = q.ROOT / 'artifacts/qa/play-splits' / args.profile
    q.OUT.mkdir(parents=True, exist_ok=True)
    parts = q.OUT / 'apks'
    parts.mkdir(exist_ok=True)
    java = os.environ.get('TRIFELLE_JAVA', 'C:/Program Files/Java/jdk-22/bin/java.exe')
    build_tools = Path(AAPT).parent
    tool = q.ROOT / '.tools/bundletool-all-1.18.3.jar'
    assert hashlib.sha256(tool.read_bytes()).hexdigest() == 'a099cfa1543f55593bc2ed16a70a7c67fe54b1747bb7301f37fdfd6d91028e29'
    expected = {}
    with zipfile.ZipFile(archive) as package:
        entries = [entry for entry in package.namelist() if entry.endswith('.apk')]
        assert len(entries) > 1 and all(re.fullmatch(r'splits/[A-Za-z0-9_.-]+\.apk', entry) for entry in entries)
        for entry in entries:
            path = parts / Path(entry).name
            payload = package.read(entry)
            if path.exists():
                assert path.read_bytes() == payload, 'Do not overwrite different split evidence'
            else:
                path.write_bytes(payload)
            digest = hashlib.sha256(payload).hexdigest()
            assert digest not in expected
            expected[digest] = path.name
            cert = subprocess.run([java, '-jar', str(build_tools / 'lib/apksigner.jar'),
                                   'verify', '--print-certs', str(path)], check=True,
                                  capture_output=True, timeout=60).stdout.decode()
            assert 'Signer #1 certificate SHA-256 digest: 8de0364d01ee09b7f1343a535229393a5beeaf5ce3cace4b756b072de5843ede' in cert
            (q.OUT / (path.stem + '-signature.txt')).write_text(cert)
            subprocess.run([str(build_tools / 'zipalign.exe'), '-c', '-P', '16', '4', str(path)],
                           check=True, capture_output=True, timeout=60)
    base = parts / 'base-master.apk'
    verify_apk(base)
    badging = subprocess.run([AAPT, 'dump', 'badging', str(base)], check=True, capture_output=True).stdout.decode()
    version = json.loads((q.ROOT / 'package.json').read_text())['version']
    assert "versionName='" + version + "'" in badging

    def installed_parts():
        paths = q.shell('pm path ' + q.APP).splitlines()
        result = {}
        for row in paths:
            assert row.startswith('package:/data/app/') and row.endswith('.apk')
            path = row.removeprefix('package:')
            digest = q.shell('sha256sum ' + shlex.quote(path)).split()[0]
            assert re.fullmatch('[a-f0-9]{64}', digest) and digest not in result
            result[digest] = path.rsplit('/', 1)[1]
        assert result
        return result

    actual = installed_parts()
    assert set(actual) in [{sha}, set(expected)], 'Unexpected installed APK set'
    before = q.read(q.VAULT)
    q.stopped()
    q.snapshot('before')
    if set(actual) != set(expected):
        installed_log = subprocess.run([java, '-jar', str(tool), 'install-apks',
                                       '--apks=' + str(archive), '--device-id=' + q.SERIAL,
                                       '--adb=' + q.ADB], check=True, capture_output=True, timeout=180)
        (q.OUT / 'install.txt').write_bytes(installed_log.stdout + installed_log.stderr)
    assert set(installed_parts()) == set(expected) and q.read(q.VAULT) == before
    q.adb('logcat', '-c', check=False)
    q.launch()
    q.unlock()
    retained_note()
    q.capture('retained-journal')
    q.tap('Your data')
    q.tap('Download encrypted backup', scroll=True)
    prefix = q.PRIVATE + '/cache/cycle-text-exports'
    paths = wait_for(lambda: export_paths(prefix))
    assert len(paths) == 1 and paths[0].startswith(prefix + '/')
    backup = q.adb('exec-out', 'cat', paths[0])
    assert 'ciphertext' in json.loads(backup) and note.encode() not in backup
    (q.OUT / 'exported.cyclevault').write_bytes(backup)
    q.shell('input keyevent 4')  # No recipient selected.
    q.stopped()
    q.launch()
    q.unlock()
    retained_note()
    assert not export_paths(prefix)
    q.snapshot('after')
    window = q.shell('dumpsys window windows')
    assert secure_window(window)
    (q.OUT / 'store-window.txt').write_text(window)
    package_state = q.shell('dumpsys package ' + q.APP)
    assert 'android.permission.INTERNET' not in package_state
    (q.OUT / 'package-state.txt').write_text(package_state)
    logs()
    event = {'fictional': True, 'profile': args.profile, 'api': api, 'pageBytes': int(pages),
             'version': version, 'source': 'local bundletool; not Google Play',
             'previousUniversalSha256': sha, 'archiveSha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
             'splitHashes': expected, 'installedHashes': installed_parts(),
             'journalRetained': True, 'encryptedExportBytes': len(backup),
             'exportCacheClearedOnRestart': True, 'screenshotProtection': True,
             'internetPermissionAbsent': True, 'coldReopen': True}
    (q.OUT / 'completed.json').write_text(json.dumps(event, indent=2))
    print(json.dumps(event), flush=True)
elif args.phase == 'create':
    resume = False
    if q.adb('shell', 'pm path ' + q.APP, check=False).strip():
        # An interrupted installer may have finished before the first launch.
        assert installed() == sha
        if q.shell('if [ -e ' + q.DB + ' ]; then echo exists; fi'):
            resume = q.read(q.VAULT) is not None
            if resume:
                setup = json.loads((q.OUT / 'setup.json').read_text())
                assert setup == {'fictional': True, 'profile': args.profile, 'apkSha256': sha}
    else:
        assert 'Success' in q.adb('install', str(apk)).decode()
    assert installed() == sha
    (q.OUT / 'setup.json').write_text(json.dumps({'fictional': True, 'profile': args.profile, 'apkSha256': sha}))
    q.adb('logcat', '-c', check=False)  # Some legacy log buffers cannot be cleared.
    q.stopped()  # Clear only an unsaved setup form after a harness interruption.
    q.launch()
    if resume:
        q.unlock()
    else:
        q.tap('Passphrase', scroll=True)
        q.text(q.PASSWORD)
        q.shell('input keyevent 4')
        q.tap('Confirm passphrase', scroll=True)
        q.text(q.PASSWORD)
        q.shell('input keyevent 4')
        q.tap('Create my journal', scroll=True)
        q.find('Your calendar', scroll=True)
    q.tap(', today,', scroll=True, contains=True)
    q.tap('Notes', scroll=True)
    field = q.find('Daily note', scroll=True)
    if field.get('text') != note:
        assert not field.get('text') or field.get('text') == 'What’s on your mind today?'
        q.tap_node(field)
        before = q.read(q.VAULT)
        q.text(note)
        wait_for(lambda: q.read(q.VAULT) != before)
    q.find('Saved on this device', scroll=True)
    q.snapshot('created')
    q.shell('input keyevent 4')
    q.tap('Close daily journal')
    q.tap('Lock journal')
    q.unlock()
    retained_note()
    q.stopped()
    q.launch()
    q.unlock()
    retained_note()
    q.capture('created-and-reopened')
    logs()
    record('create', note=note, createdViaUI=True, savedAndReopened=True,
           explicitLockAndColdStart=True, fingerprint=q.shell('getprop ro.build.fingerprint'))
elif args.phase == 'upgrade':
    prior = json.loads((q.OUT / 'create.json').read_text())
    actual = installed()
    assert prior['fictional'] and actual in {prior['installedSha256'], sha}
    before = q.read(q.VAULT)
    assert json.loads(before) == json.loads((q.OUT / 'created-pointer.json').read_text())
    q.stopped()
    if actual != sha:
        assert 'Success' in q.adb('install', '-r', str(apk)).decode()
    assert installed() == sha and q.read(q.VAULT) == before
    q.adb('logcat', '-c', check=False)
    q.launch()
    q.unlock()
    retained_note()
    prefix = q.PRIVATE + '/cache/cycle-text-exports'
    exported = q.OUT / 'exported.cyclevault'
    resumed_export = actual == sha and exported.exists()
    if resumed_export:
        backup = exported.read_bytes()
    else:
        q.tap('Your data')
        q.tap('Download encrypted backup', scroll=True)
        paths = wait_for(lambda: export_paths(prefix))
        assert len(paths) == 1 and paths[0].startswith(prefix + '/')
        backup = q.adb('exec-out', 'cat', paths[0])
        exported.write_bytes(backup)
        q.shell('input keyevent 4')  # Never select a recipient.
        q.stopped()
        q.launch()
        q.unlock()
        retained_note()
    envelope = json.loads(backup)
    assert 'ciphertext' in envelope and note.encode() not in backup
    assert not export_paths(prefix)
    q.snapshot('upgraded')
    q.capture('upgrade-reopened')
    logs()
    record('upgrade', previousSha256=prior['installedSha256'], journalRetained=True,
           encryptedExportBytes=len(backup), exportCacheClearedOnRestart=True,
           resumedCompletedExport=resumed_export)
elif args.phase == 'reminder':
    assert installed() == sha
    q.stopped()
    q.launch()
    q.unlock()
    q.tap('Your data')
    q.tap('Alerts', scroll=True)
    q.tap('Reminder settings and test', scroll=True)
    q.tap('Send test reminder in 1 minute', scroll=True)
    root = q.dump()
    allow = q.hits(root, 'Allow') or q.hits(root, 'ALLOW')
    if allow:
        q.tap_node(allow[0])
    actual = wait_for(pending)
    assert all(note.encode() not in raw for raw in actual.values())
    q.shell('input keyevent 3')
    q.shell('am kill ' + q.APP)
    pid = q.adb('shell', 'pidof ' + q.APP, check=False).decode().strip()
    if pid:
        assert pid.isdecimal()
        q.shell('kill -9 ' + pid)
    wait_for(lambda: not q.adb('shell', 'pidof ' + q.APP, check=False).strip())
    record('reminder', identifiers=list(actual), processStoppedWithoutForceStop=True)
elif args.phase == 'observe':
    assert installed() == sha
    prepared = json.loads((q.OUT / 'reminder.json').read_text())
    assert prepared['fictional'] and prepared['installedSha256'] == sha
    def delivered():
        raw = q.shell('dumpsys notification --noredact')
        records = re.findall(r'NotificationRecord\([^\n]+', raw)
        found = all(any('pkg=' + q.APP + ' ' in row and 'tag=' + identifier + ' ' in row
                        for row in records) for identifier in prepared['identifiers'])
        return raw if found else None
    raw = wait_for(delivered, seconds=180)
    (q.OUT / 'delivered-notifications.txt').write_text(raw, encoding='utf-8')
    assert note not in raw
    record('delivered', identifiers=prepared['identifiers'], privateNoteAbsent=True)
elif args.phase == 'reboot':
    assert installed() == sha
    q.stopped()
    q.adb('reboot')
    print('Reboot requested on the guarded disposable profile; rerun inspect after adb root.', flush=True)
else:
    assert installed() == sha
    q.adb('logcat', '-c', check=False)
    q.launch()
    q.unlock()
    retained_note()
    q.tap('Your data')
    q.tap('Import wearable sleep', scroll=True)
    q.capture('sleep-availability')
    window = q.shell('dumpsys window windows')
    (q.OUT / 'store-window.txt').write_text(window, encoding='utf-8')
    # API26 prints hexadecimal flags; newer systems spell out FLAG_SECURE.
    assert secure_window(window), 'Production window must retain screenshot protection'
    root = q.dump()
    visible = '\n'.join(n.get('text', '') + ' ' + n.get('content-desc', '') for n in root.iter('node'))
    (q.OUT / 'sleep-availability.txt').write_text(visible, encoding='utf-8')
    if args.profile == 'api26':
        assert 'Android 9' in visible or 'not available' in visible or 'unavailable' in visible
    logs()
    record('reboot-reopen', journalRetained=True, sleepAvailabilityObserved=True,
           screenshotProtection=True, fingerprint=q.shell('getprop ro.build.fingerprint'))
