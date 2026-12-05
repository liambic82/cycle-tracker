// Cross-check only the fictional native QA artifacts, never a user's journal.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { openVault } from '../src/domain/vault.ts';

const results = [];
const args = process.argv.slice(2);
const splits = args[0] === '--splits';
if (splits) args.shift();
assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--profile'));
const profiles = args.length ? [args[1]] : ['api26', '16k'];
assert.ok(profiles.every((profile) => ['api26', '16k'].includes(profile)));
for (const profile of profiles) {
  const directory = `artifacts/qa/android-compatibility/${profile === '16k' ? '16k35' : profile}`;
  const snapshotsDirectory = splits ? `artifacts/qa/play-splits/${profile}` : directory;
  const creation = JSON.parse(await readFile(`${directory}/create.json`, 'utf8'));
  assert.equal(creation.fictional, true);
  assert.equal(creation.profile, profile);
  assert.equal(creation.note, `FICTIONAL compatibility ${profile}`);
  const snapshots = [];
  const hashes = {};
  for (const name of splits
    ? ['before', 'after', 'exported']
    : ['created', 'upgraded', 'exported']) {
    const raw = await readFile(`${snapshotsDirectory}/${name}.cyclevault`, 'utf8');
    assert.ok(!raw.includes(creation.note));
    const opened = await openVault(raw, 'Fictional native QA 2026');
    try {
      snapshots.push(opened.journal);
    } finally {
      opened.vault.key.fill(0);
    }
    hashes[name] = createHash('sha256').update(raw).digest('hex');
  }
  assert.deepEqual(snapshots[1], snapshots[0], 'Update/reopen changed journal content');
  assert.deepEqual(snapshots[2], snapshots[0], 'Native exported backup changed journal content');
  assert.ok(Object.values(snapshots[0].entries).some((entry) => entry.note === creation.note));
  results.push({ profile, fictional: true, exactJournalEquality: true, hashes });
}
await writeFile(
  `artifacts/qa/${splits ? 'play-splits' : 'android-compatibility'}/portable-comparison${args.length ? `-${args[1]}` : ''}.json`,
  JSON.stringify(results, null, 2),
);
console.log(JSON.stringify(results, null, 2));
