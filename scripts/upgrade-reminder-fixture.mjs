// Fictional upgrade fixtures and full-record comparisons; outputs are ignored.
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gcm } from '@noble/ciphers/aes.js';
import { hexToBytes } from '@noble/hashes/utils.js';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { fictionalJournal } from './fictional-journal.ts';
import { emptyMedicalRecord } from '../src/domain/medicalRecords.ts';
import { parseJournal } from '../src/domain/journal.ts';
import { addDays, toDay } from '../src/domain/dates.ts';
import { alertOccurrences } from '../src/domain/alerts.ts';
import { planReminders } from '../src/domain/reminders.ts';
import { newKey, openVault, sealSerializedJournal } from '../src/domain/vault.ts';

const out = process.env.TRIFELLE_QA_OUTPUT || 'artifacts/qa/upgrade-reminders';
assert.match(out, /^artifacts\/qa\/[a-z0-9-]+$/, 'Use a named, ignored QA output directory');
const password = 'Fictional native QA 2026';
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const [
  action,
  name,
  enabledJson = '[]',
  nowText = new Date().toISOString(),
  zone = 'America/New_York',
] = process.argv.slice(2);
process.env.TZ = zone;
if (action === 'create') {
  const today = name || toDay(new Date());
  const journal = fictionalJournal(365, today);
  journal.entries[today].note = 'FICTIONAL upgrade record — café, 日本語, Ελληνικά.';
  journal.customSymptoms = ['Fictional custom symptom'];
  const pdf = await PDFDocument.create();
  pdf.addPage().drawText('FICTIONAL upgrade attachment', {
    x: 30,
    y: 740,
    font: await pdf.embedFont(StandardFonts.Helvetica),
  });
  const attachment = Buffer.from(await pdf.save());
  journal.medicalRecords.push({
    ...emptyMedicalRecord('upgrade-attachment', 'lab', today),
    title: 'Fictional attachment',
    value: 'Fictional result',
    attachments: [
      {
        id: 'upgrade-pdf',
        name: 'fictional-upgrade.pdf',
        mime: 'application/pdf',
        hex: attachment.toString('hex'),
      },
    ],
  });
  journal.medications = [
    {
      id: 'upgrade-medication',
      plans: [
        {
          id: 'upgrade-medication-plan',
          startsOn: addDays(today, -60),
          name: 'Fictional medication',
          kind: 'medication',
          dose: 'Fictional amount',
          instructions: 'FICTIONAL PRIVATE MEDICATION NOTES',
          mode: 'as-needed',
          times: [],
          weekdays: [],
          onDays: null,
          offDays: null,
          offDose: null,
        },
      ],
    },
  ];
  const anchor = addDays(today, -13);
  journal.preferences.alerts.context = 'hormonal';
  journal.preferences.alerts.showDetails = true;
  journal.preferences.alerts.cycles = [
    {
      id: 'cycle-upgrade',
      title: 'Fictional upgrade reminder',
      notes: 'FICTIONAL PRIVATE NOTES NEVER NOTIFIED',
      days: [14],
      time: '22:47',
      basis: 'treatment',
      anchor,
      createdOn: anchor,
      repeat: false,
      interval: null,
      paused: false,
    },
    {
      id: 'cycle-completed',
      title: 'Fictional completed reminder',
      notes: '',
      days: [14],
      time: '22:48',
      basis: 'treatment',
      anchor,
      createdOn: anchor,
      repeat: false,
      interval: null,
      paused: false,
    },
  ];
  journal.preferences.alerts.dispositions = [
    { key: `cycle-upgrade:14:${anchor}`, snooze: { date: addDays(today, 1), time: '18:17' } },
    { key: `cycle-completed:14:${anchor}`, snooze: null },
  ];
  assert.deepEqual(parseJournal(journal), journal);
  const legacy = structuredClone(journal);
  legacy.version = 11;
  legacy.preferences.alerts.cycles = legacy.preferences.alerts.cycles.map(({ days, ...p }) => ({
    ...p,
    day: days[0],
  }));
  legacy.preferences.alerts.dispositions = legacy.preferences.alerts.dispositions.map((d) => ({
    ...d,
    key: d.key.replace(':14:', ':'),
  }));
  assert.deepEqual(parseJournal(legacy), journal);
  const vault = await newKey(password, randomBytes);
  try {
    const raw = sealSerializedJournal(JSON.stringify(legacy), vault, randomBytes);
    await mkdir(out, { recursive: true });
    // Refuse to replace evidence from a different fixture run.
    const manifest = {
      fictional: true,
      today,
      anchor,
      salt: vault.salt,
      sha256: hash(raw),
      encryptedBytes: Buffer.byteLength(raw),
      attachmentSha256: hash(attachment),
    };
    await writeFile(`${out}/legacy.cyclevault`, raw, { flag: 'wx' });
    await writeFile(`${out}/expected.json`, JSON.stringify(journal), { flag: 'wx' });
    await writeFile(`${out}/fixture.json`, JSON.stringify(manifest, null, 2), { flag: 'wx' });
    console.log(
      JSON.stringify({
        fictional: true,
        today,
        entries: Object.keys(journal.entries).length,
        medicalRecords: journal.medicalRecords.length,
        legacyVersion: 11,
      }),
    );
  } finally {
    vault.key.fill(0);
  }
} else if (action === 'inspect') {
  assert.match(name, /^[a-z0-9-]+$/);
  const fixture = JSON.parse(await readFile(`${out}/fixture.json`, 'utf8'));
  assert.equal(fixture.fictional, true);
  assert.equal(hash(await readFile(`${out}/legacy.cyclevault`)), fixture.sha256);
  const expected = JSON.parse(await readFile(`${out}/expected.json`, 'utf8'));
  const raw = await readFile(`${out}/${name}.cyclevault`, 'utf8');
  const { journal, vault } = await openVault(raw, password);
  try {
    const unchanged = (value) => {
      const copy = structuredClone(value);
      delete copy.preferences.alerts;
      return copy;
    };
    assert.deepEqual(
      unchanged(journal),
      unchanged(expected),
      'Non-alert records/settings must remain identical',
    );
    const envelope = JSON.parse(raw);
    const plain = gcm(
      vault.key,
      hexToBytes(envelope.nonce),
      new TextEncoder().encode('cycle-tracker:vault:1'),
    ).decrypt(hexToBytes(envelope.ciphertext));
    let rawVersion;
    try {
      rawVersion = JSON.parse(new TextDecoder().decode(plain)).version;
    } finally {
      plain.fill(0);
    }
    const now = new Date(nowText);
    const result = {
      fictional: true,
      recordsEqual: true,
      rawVersion,
      alerts: journal.preferences.alerts,
      plan: planReminders(journal, JSON.parse(enabledJson), now),
      occurrences: alertOccurrences(journal, toDay(now)),
      attachmentSha256: hash(
        Buffer.from(
          journal.medicalRecords.find((r) => r.id === 'upgrade-attachment').attachments[0].hex,
          'hex',
        ),
      ),
    };
    assert.equal(result.attachmentSha256, fixture.attachmentSha256);
    await writeFile(`${out}/${name}-verified.json`, JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
  } finally {
    vault.key.fill(0);
  }
} else
  throw new Error(
    'Use create [YYYY-MM-DD] or inspect <snapshot-stem> [enabled-json] [now-ISO] [zone]',
  );
