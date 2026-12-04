"""Fictional Alerts checks on the one guarded, disposable AOSP emulator only."""
import base64
import hashlib
import importlib.util
import json
from datetime import datetime, timedelta
from pathlib import Path
import sys
import time
import xml.etree.ElementTree as ET

spec = importlib.util.spec_from_file_location('qa', Path(__file__).with_name('native-journal-qa.py'))
q = importlib.util.module_from_spec(spec)
spec.loader.exec_module(q)
OUT = q.ROOT / 'artifacts/qa/alerts'
PREFS = q.PRIVATE + '/shared_prefs/expo.modules.notifications.SharedPreferencesNotificationsStore.xml'
OPT = 'cycle-tracker.reminder-opt-ins.v1'

def pending():
    raw = q.adb('exec-out', 'cat', PREFS, check=False)
    if not raw: return {}
    return {n.get('name').removeprefix('notification_request-'): base64.b64decode(n.text) for n in ET.fromstring(raw).findall('string')}

def settled(predicate, seconds=25):
    until = time.monotonic()+seconds
    while time.monotonic()<until:
        value=predicate()
        if value: return value
        time.sleep(.3)
    raise AssertionError('Native state did not settle')

def capture(name):
    (OUT/(name+'.png')).write_bytes(q.adb('exec-out','screencap','-p'))
    (OUT/(name+'.xml')).write_bytes(ET.tostring(q.dump()))

def record(name, value):
    (OUT/(name+'.json')).write_text(json.dumps({'fictional':True,'installedSha256':q.INSTALLED_SHA,**value},indent=2))

q.guard()
apk=q.ROOT/'artifacts/android/trifelle-preview-0.32.0-x86_64.apk'
assert hashlib.sha256(apk.read_bytes()).hexdigest()==q.INSTALLED_SHA, 'Wrong final APK installed'
action=sys.argv[1]
if action=='prepare':
    q.seed('alerts-native'); q.launch(); q.unlock()
    q.tap('Your data'); q.tap('Alerts',scroll=True)
    for label in ['Period heads-up','Period logging check-in','Estimated fertile window','Fictional treatment plan']:
        q.tap(label,scroll=True)
        root=q.dump()
        allow=q.hits(root,'Allow') or q.hits(root,'ALLOW')
        if allow: q.tap_node(allow[0])
    wanted={'alert-period','alert-checkin','alert-fertility','cycle-native'}
    settled(lambda: wanted==set(json.loads(q.read(OPT))['enabled']))
    expected=json.loads((OUT/'native-fixture.json').read_text())['plan']['notifications']
    actual=settled(lambda: pending() if set(pending())=={n['id'] for n in expected} else None)
    assert all(b'FICTIONAL PRIVATE NOTES' not in v and b'Fictional treatment plan' not in v for v in actual.values())
    assert any(b'A moment for you' in v for v in actual.values())
    capture('native-enabled')
    record('native-schedule',{'enabled':sorted(wanted),'pending':list(actual),'genericContent':True,'matchesDomainPlan':True})
    print('All four types enabled; native queue matches the fictional expected plan; content is discreet.',flush=True)
elif action=='delivery':
    q.tap('Edit cycle reminder: Fictional treatment plan',scroll=True)
    q.tap('Reminder local time (HH:MM)',scroll=True)
    q.shell('input keycombination 113 29')
    due=datetime.now()+timedelta(minutes=2)
    q.shell('input text '+due.strftime('%H:%M'))
    q.shell('input keyevent 4')
    q.tap('Save cycle-day reminder',scroll=True)
    q.tap('Notification privacy',scroll=True)
    q.tap('Show alert titles and period/fertility wording in notifications',scroll=True)
    q.tap('Save alert settings',scroll=True)
    actual=settled(lambda: pending() if any(b'Fictional treatment plan' in v for v in pending().values()) else None)
    assert all(b'FICTIONAL PRIVATE NOTES' not in v for v in actual.values())
    capture('native-detailed-opt-in')
    q.shell('input keyevent 3')
    q.shell('am kill '+q.APP)
    pid=q.adb('shell','pidof',q.APP,check=False).decode().strip()
    if pid:
        assert pid.isdecimal(), 'Unexpected process identifier'
        q.shell('kill -9 '+pid)
    settled(lambda: not q.adb('shell','pidof',q.APP,check=False).strip())
    at=int(due.replace(second=0,microsecond=0).timestamp()*1000)
    identifier=next(k for k in actual if k.startswith('cycle-reminder-'+str(at)+'-'))
    record('native-delivery-prepared',{'expectedLocalMinute':due.strftime('%Y-%m-%d %H:%M'),'identifier':identifier,'appProcessStoppedWithoutForceStop':True,'privateNotesAbsent':True})
    print('Custom reminder prepared at '+due.strftime('%H:%M')+'; app process killed without force-stop.',flush=True)
elif action=='observe':
    raw=q.shell('dumpsys notification --noredact')
    (OUT/'native-notifications.txt').write_text(raw,encoding='utf-8')
    assert 'Fictional treatment plan' in raw, 'Delivery not observed yet'
    prepared=json.loads((OUT/'native-delivery-prepared.json').read_text())
    assert prepared['identifier'] in raw, 'Expected occurrence not delivered'
    assert 'FICTIONAL PRIVATE NOTES' not in raw
    q.shell('cmd statusbar expand-notifications')
    q.tap('Fictional treatment plan',scroll=True)
    q.find('Passphrase',scroll=True)
    capture('native-tap-locked')
    q.unlock()
    q.find('Back to Your data',scroll=True)
    capture('native-tap-alerts')
    record('native-delivery-observed',{'deliveredCustomTitle':True,'privateNotesAbsent':True,'tapRequiresUnlock':True,'opensAlertsAfterUnlock':True})
    print('Actual custom notification delivered while process absent; tap required unlock and opened Alerts.',flush=True)
elif action=='clear':
    if 'alert-period' not in json.loads(q.read(OPT) or '{"enabled":[]}')['enabled']:
        q.tap('Period heads-up',scroll=True)
        settled(lambda: 'alert-period' in json.loads(q.read(OPT) or '{"enabled":[]}')['enabled'])
    q.tap('Period heads-up',scroll=True)
    settled(lambda: 'alert-period' not in json.loads(q.read(OPT))['enabled'])
    q.find('Private reminders',scroll=True,up=True)
    if not q.hits(q.dump(),'Hide reminder settings'):
        q.tap('Reminder settings and test',scroll=True,up=True)
    q.tap('Turn off all reminders',scroll=True)
    settled(lambda: not pending())
    assert json.loads(q.read(OPT) or '{"enabled":[]}')['enabled']==[]
    capture('native-cleared')
    record('native-clear',{'individualOptOut':True,'allPendingCancelled':True,'allOptInsCleared':True})
    print('Individual and global opt-out pass.',flush=True)
else: raise ValueError(action)
