// Fictional data only, for the guarded disposable Android AVD. No personal records.
import assert from 'node:assert/strict';
import { randomBytes, createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { emptyEntry, emptyJournal, parseJournal } from '../src/domain/journal.ts';
import { addDays, toDay } from '../src/domain/dates.ts';
import { defaultAlerts, ALERT_IDS, alertOccurrences } from '../src/domain/alerts.ts';
import { planReminders } from '../src/domain/reminders.ts';
import { newKey, seal } from '../src/domain/vault.ts';
process.env.TZ = 'America/New_York';
const now = new Date();
const today = toDay(now);
const due = new Date(now.getTime() + 15 * 60000);
const time = `${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')}`;
assert.equal(toDay(due), today, 'Run away from midnight');
const anchor = addDays(today, -7);
const j = emptyJournal(today);
for (let i = 0; i < 7; i++)
  j.entries[addDays(anchor, -28 * i)] = {
    ...emptyEntry(),
    flow: 'medium',
    flowRecorded: true,
    periodStart: true,
  };
j.preferences.alerts = {
  ...defaultAlerts(),
  context: 'comparable',
  complete: true,
  fertilityTime: time,
  cycles: [
    {
      id: 'cycle-native',
      title: 'Fictional treatment plan',
      notes: 'FICTIONAL PRIVATE NOTES NEVER NOTIFIED',
      days: [14],
      time,
      basis: 'treatment',
      anchor: addDays(today, -13),
      createdOn: today,
      repeat: true,
      interval: 28,
      paused: false,
    },
  ],
};
assert.deepEqual(parseJournal(j), j);
const key = await newKey('Fictional native QA 2026', randomBytes);
try {
  const raw = seal(j, key, randomBytes);
  const name = 'alerts-native';
  const directory = 'artifacts/qa/native-recovery';
  await mkdir(directory, { recursive: true });
  let manifest = [];
  try {
    manifest = JSON.parse(await readFile(`${directory}/fixtures.json`, 'utf8'));
  } catch {}
  const fixture = {
    name,
    fictional: true,
    today,
    encryptedBytes: Buffer.byteLength(raw),
    sha256: createHash('sha256').update(raw).digest('hex'),
  };
  await writeFile(`${directory}/${name}.cyclevault`, raw);
  await writeFile(`${directory}/${name}.json`, JSON.stringify(j));
  await writeFile(
    `${directory}/fixtures.json`,
    JSON.stringify([...manifest.filter((x) => x.name !== name), fixture], null, 2),
  );
  await mkdir('artifacts/qa/alerts', { recursive: true });
  await writeFile(
    'artifacts/qa/alerts/native-fixture.json',
    JSON.stringify(
      {
        fictional: true,
        today,
        time,
        salt: key.salt,
        occurrences: alertOccurrences(j, today),
        plan: planReminders(j, [...Object.values(ALERT_IDS), 'cycle-native'], now),
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ fictional: true, today, time, anchor }));
} finally {
  key.key.fill(0);
}
