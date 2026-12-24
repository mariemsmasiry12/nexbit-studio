const test = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config/env');
const { hashPassword } = require('../server/utils/password');

test('auth: login, me, logout', async (t) => {
  const user = { id: '1', name: 'T', email: 't@x.com', isActive: true, roles: [], passwordHash: await hashPassword('right-password') };
  const store = new Map();
  const db = {
    user: { findUnique: async ({ where }) => (where.email === user.email ? user : null), update: async () => {} },
    session: {
      create: async ({ data }) => store.set(data.tokenHash, { ...data, user }),
      findUnique: async ({ where }) => store.get(where.tokenHash) || null,
      deleteMany: async ({ where }) => store.delete(where.tokenHash),
    },
  };
  const server = createApp(loadConfig({}, os.tmpdir()), { db }).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api/auth`;
  const login = (password) => fetch(`${url}/login`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: user.email, password }),
  });

  assert.strictEqual((await login('wrong-password')).status, 401);
  const ok = await login('right-password');
  assert.strictEqual(ok.status, 200);
  const headers = { cookie: ok.headers.get('set-cookie').split(';')[0] };
  assert.strictEqual((await fetch(`${url}/me`, { headers })).status, 200);
  await fetch(`${url}/logout`, { method: 'POST', headers });
  assert.strictEqual((await fetch(`${url}/me`, { headers })).status, 401);
});