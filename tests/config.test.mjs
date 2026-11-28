import assert from 'node:assert/strict';
import test from 'node:test';
import { firstSetting, grantsReadToken, grantsToken, setting } from '../scripts/config.mjs';
import { syncDonorbox } from '../scripts/donorbox.mjs';
import { importCrypto } from '../scripts/crypto.mjs';

test('placeholders count as unset', () => {
  for (const v of ['REPLACE_ME', 'replace me', 'TODO', 'changeme', '<your key>', '', '   ']) assert.equal(setting('K', { K: v }), '', v);
  assert.equal(setting('K', { K: ' real ' }), 'real');
});

test('one token serves reads and writes, and older names still work', () => {
  assert.equal(grantsToken({ GRANTS_AIRTABLE_TOKEN: 'one' }), 'one');
  assert.equal(grantsReadToken({ GRANTS_AIRTABLE_WRITE_TOKEN: 'w' }), 'w');
  assert.equal(grantsToken({ AIRTABLE_TOKEN: 'REPLACE_ME', GRANTS_AIRTABLE_TOKEN: 'g' }), 'g');
  assert.equal(grantsToken({ AIRTABLE_TOKEN: 'REPLACE_ME' }), '');
  assert.equal(firstSetting(['A', 'B'], { A: 'REPLACE_ME', B: 'b' }), 'b');
});

test('jobs skip cleanly when only placeholders are set', async () => {
  const env = { GRANTS_BASE_ID: 'appX', GRANTS_AIRTABLE_TOKEN: 'REPLACE_ME', DONORBOX_EMAIL: 'REPLACE_ME', DONORBOX_API_KEY: 'REPLACE_ME' };
  const boom = async () => { throw new Error('must not call the network'); };
  const d = await syncDonorbox({ env, fetchImpl: boom });
  assert.deepEqual(d.missing.sort(), ['DONORBOX_API_KEY', 'DONORBOX_EMAIL', 'GRANTS_AIRTABLE_TOKEN']);
  const c = await importCrypto({ env, fetchImpl: boom });
  assert.deepEqual(c.missing, ['GRANTS_AIRTABLE_TOKEN']);
});
