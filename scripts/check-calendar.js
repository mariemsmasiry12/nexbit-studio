require('dotenv/config');
const assert = require('node:assert');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { createCalendarService } = require('../server/services/calendarService');
const { createProjectDbStore } = require('../server/stores/projectDbStore');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const calendar = createCalendarService(db);
const projects = createProjectDbStore(db);

async function main() {
  const p = await projects.create({ kind: 'video', name: 'check', data: {} });
  try {
    const item = await calendar.update(p.id, { scheduledAt: '2027-01-10T18:00:00Z', platform: 'youtube', contentStatus: 'review' });
    assert.strictEqual(item.scheduledAt.toISOString(), '2027-01-10T18:00:00.000Z');
    assert.strictEqual(item.platform, 'youtube');
    await assert.rejects(calendar.update(p.id, { platform: 'myspace' }));
  } finally {
    await projects.remove(p.id);
  }
  console.log('calendar OK');
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());