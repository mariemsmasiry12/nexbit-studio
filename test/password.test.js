const test = require('node:test');
const assert = require('node:assert');
const { hashPassword, verifyPassword } = require('../server/utils/password');

test('password: right passes, wrong and malformed fail', async () => {
  const stored = await hashPassword('correct-password');

  assert.ok(!stored.includes('correct-password'));
  assert.strictEqual(await verifyPassword('correct-password', stored), true);
  assert.strictEqual(await verifyPassword('wrong-password', stored), false);
  assert.strictEqual(await verifyPassword('correct-password', 'garbage'), false);
});

test('password: same input gives different hashes', async () => {
  assert.notStrictEqual(await hashPassword('same'), await hashPassword('same'));
});