require('dotenv/config');
const assert = require('node:assert');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { createProjectDbStore } = require('../server/stores/projectDbStore');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const store = createProjectDbStore(db);

async function main() {
  const p = await store.create({ kind: 'video', name: 'check', data: { v: 1 } });
  try {
    assert.strictEqual((await store.save(p, { data: { v: 2 } })).rev, 2);
    assert.strictEqual(await store.save(p, { data: { v: 3 } }), null);
    assert.deepStrictEqual((await store.get(p.id)).data, { v: 2 });
    assert.deepStrictEqual((await store.revision(p.id, 1)).data, { v: 1 });
    assert.strictEqual((await store.revisions(p.id)).length, 1);
  } finally {
    await store.remove(p.id);
  }
  console.log('project store OK');
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());