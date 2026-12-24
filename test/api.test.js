'use strict';
// Run: npm test   (Node >= 18, no extra dependencies)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createApp } = require('../server/app');
const { loadConfig } = require('../server/config/env');

const baseConfig = (over = {}) => ({ ...loadConfig({}, fs.mkdtempSync(path.join(os.tmpdir(), 'nx-root-'))), dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'nx-data-')), ...over });

async function serve(config, overrides) {
  const server = await new Promise((res) => { const s = createApp(config, overrides).listen(0, '127.0.0.1', () => res(s)); });
  const url = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, body, headers = {}) => {
    const r = await fetch(url + p, { method, headers: { 'content-type': 'application/json', ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
    const ct = r.headers.get('content-type') || '';
    return { status: r.status, body: ct.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()), ct };
  };
  return { call, close: () => server.close() };
}

let open;
before(async () => { open = await serve(baseConfig()); });
after(() => open.close());

test('state: empty, valid roundtrip, invalid 400, oversize 413', async () => {
  assert.deepEqual((await open.call('GET', '/api/state')).body, { at: 0, data: null });
  assert.equal((await open.call('POST', '/api/state', { at: 5, data: { a: 1 } })).status, 200);
  assert.deepEqual((await open.call('GET', '/api/state')).body, { at: 5, data: { a: 1 } });
  assert.equal((await open.call('POST', '/api/state', { at: 'x' })).status, 400);
  assert.equal((await open.call('POST', '/api/state', { at: 1, data: { big: 'x'.repeat(950000) } })).status, 413);
});

test('projects: create, validate, optimistic concurrency, revisions, filter, delete', async () => {
  const c = open.call;
  assert.equal((await c('POST', '/api/projects', { kind: 'nope', name: 'x', data: {} })).status, 400);
  const created = await c('POST', '/api/projects', { kind: 'video', name: 'P1', data: { v: 1 } });
  assert.equal(created.status, 201);
  assert.equal(created.body.rev, 1);
  const id = created.body.id;
  const ok = await c('PUT', `/api/projects/${id}`, { rev: 1, data: { v: 2 } });
  assert.equal(ok.body.rev, 2);
  const stale = await c('PUT', `/api/projects/${id}`, { rev: 1, data: { v: 3 } });
  assert.equal(stale.status, 409);
  assert.equal(stale.body.serverRev, 2);
  assert.equal((await c('PUT', `/api/projects/${id}`, { rev: 2, data: { v: 3 }, status: 'bogus' })).status, 400);
  const revs = (await c('GET', `/api/projects/${id}/revisions`)).body.revisions;
  assert.deepEqual(revs.map((r) => r.rev), [1]);
  assert.deepEqual((await c('GET', `/api/projects/${id}/revisions/1`)).body.data, { v: 1 });
  await c('POST', '/api/projects', { kind: 'post', name: 'P2', data: {} });
  assert.equal((await c('GET', '/api/projects?kind=video')).body.projects.length, 1);
  assert.equal((await c('DELETE', `/api/projects/${id}`)).status, 200);
  assert.equal((await c('GET', `/api/projects/${id}`)).status, 404);
});

test('projects: keeps only the last 15 revisions', async () => {
  const c = open.call;
  const { body } = await c('POST', '/api/projects', { kind: 'post', name: 'many', data: {} });
  for (let rev = 1; rev <= 20; rev++) await c('PUT', `/api/projects/${body.id}`, { rev, data: { rev } });
  assert.equal((await c('GET', `/api/projects/${body.id}/revisions`)).body.revisions.length, 15);
});

test('path traversal / bad ids → 400, unknown api → JSON 404', async () => {
  assert.equal((await open.call('GET', '/api/projects/..%2F..%2Fetc')).status, 400);
  assert.equal((await open.call('GET', '/api/projects/abc')).status, 400);
  const nf = await open.call('GET', '/api/nope');
  assert.equal(nf.status, 404);
  assert.match(nf.ct, /json/);
});

test('/api/config exposes booleans only', async () => {
  const s = await serve(baseConfig({ ai: { apiKey: 'sk-ant-secret', model: 'm' }, tts: { key: 'azure-secret', region: 'r' } }));
  const { body } = await s.call('GET', '/api/config');
  assert.equal(body.ai, true);
  assert.equal(body.tts, true);
  assert.equal(JSON.stringify(body).includes('secret'), false);
  s.close();
});

test('TEAM_KEY: missing/wrong → 401, right → 200; config route stays open', async () => {
  const s = await serve(baseConfig({ teamKey: 'k3y' }));
  assert.equal((await s.call('GET', '/api/state')).status, 401);
  assert.equal((await s.call('GET', '/api/projects', undefined, { 'x-team-key': 'bad' })).status, 401);
  assert.equal((await s.call('GET', '/api/state', undefined, { 'x-team-key': 'k3y' })).status, 200);
  assert.equal((await s.call('GET', '/api/config')).status, 200);
  s.close();
});

test('providers without keys report honest unavailable states', async () => {
  assert.equal((await open.call('POST', '/api/tts', { text: 'hi', voice: 'en-US-JennyNeural' })).status, 503);
  assert.equal((await open.call('POST', '/api/ai/scenes', { content: 'x'.repeat(30) })).status, 503);
  assert.equal((await open.call('POST', '/api/avatar/jobs', {})).status, 501);
  assert.deepEqual((await open.call('GET', '/api/avatar/providers')).body, { registered: [], selected: null });
});

test('TTS service: validation, SSML escaping, upstream errors (fake fetch)', async () => {
  let sent;
  const fake = async (url, init) => { sent = { url, init }; return { ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer }; };
  const s = await serve(baseConfig({ tts: { key: 'k', region: 'westeurope' } }), { fetch: fake });
  assert.equal((await s.call('POST', '/api/tts', { text: 'a', voice: 'bad voice' })).status, 400);
  const ok = await s.call('POST', '/api/tts', { text: '<b>&', voice: 'ar-EG-SalmaNeural' });
  assert.equal(ok.status, 200);
  assert.equal(ok.ct, 'audio/mpeg');
  assert.match(sent.init.body, /&lt;b&gt;&amp;/);
  assert.match(sent.url, /westeurope\.tts\.speech\.microsoft\.com/);
  s.close();
  const bad = await serve(baseConfig({ tts: { key: 'k', region: 'r' } }), { fetch: async () => ({ ok: false, status: 401, text: async () => 'nope' }) });
  assert.equal((await bad.call('POST', '/api/tts', { text: 'a', voice: 'en-US-JennyNeural' })).status, 502);
  bad.close();
});

test('Scene service: parses fenced JSON, maps upstream failure to 502 (fake fetch)', async () => {
  const plan = { name: 'n', scenes: [] };
  const good = await serve(baseConfig({ ai: { apiKey: 'k', model: 'm' } }), {
    fetch: async () => ({ ok: true, json: async () => ({ content: [{ text: '```json\n' + JSON.stringify(plan) + '\n```' }] }) }),
  });
  assert.deepEqual((await good.call('POST', '/api/ai/scenes', { content: 'x'.repeat(30) })).body, plan);
  assert.equal((await good.call('POST', '/api/ai/scenes', { content: 'short' })).status, 400);
  good.close();
  const bad = await serve(baseConfig({ ai: { apiKey: 'k', model: 'm' } }), {
    fetch: async () => ({ ok: false, status: 429, json: async () => ({ error: { message: 'rate' } }) }),
  });
  assert.equal((await bad.call('POST', '/api/ai/scenes', { content: 'x'.repeat(30) })).status, 502);
  bad.close();
});

test('Avatar: a registered adapter is used without touching core code (Open/Closed)', async () => {
  const adapters = { demo: { create: async (b) => ({ job: 'j1', echo: b }), status: async (id) => ({ id, done: true }) } };
  const s = await serve(baseConfig({ avatar: { provider: 'demo', apiKey: 'k' } }), { avatarAdapters: adapters });
  assert.equal((await s.call('GET', '/api/config')).body.avatar, true);
  assert.equal((await s.call('POST', '/api/avatar/jobs', { a: 1 })).body.job, 'j1');
  assert.deepEqual((await s.call('GET', '/api/avatar/jobs/j1')).body, { id: 'j1', done: true });
  s.close();
});
