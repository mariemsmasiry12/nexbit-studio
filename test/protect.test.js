const test = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config/env');

test('protect: visitors get 401', async (t) => {
  const server = createApp(loadConfig({}, os.tmpdir()), { db: {} }).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api`;

  assert.strictEqual((await fetch(`${url}/projects`)).status, 401);
  assert.strictEqual((await fetch(`${url}/state`)).status, 401);
  assert.strictEqual((await fetch(`${url}/tts`, { method: 'POST' })).status, 401);
});