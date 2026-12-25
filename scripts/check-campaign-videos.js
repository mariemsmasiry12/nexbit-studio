require('dotenv/config');
const assert = require('node:assert');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { createCampaignService } = require('../server/services/campaignService');
const { createProjectDbStore } = require('../server/stores/projectDbStore');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const campaigns = createCampaignService(db);
const projects = createProjectDbStore(db);

async function main() {
  const user = await db.user.findFirst();
  const c = await campaigns.create({ name: 'check' }, user.id);
  const p = await projects.create({ kind: 'video', name: 'check', data: {} });
  const linked = async () => (await campaigns.videos()).videos.find((v) => v.id === p.id).campaignId;
  try {
    await campaigns.link(c.id, p.id);
    assert.strictEqual(await linked(), c.id);
    await projects.save(await projects.get(p.id), { data: { v: 2 } });
    assert.strictEqual(await linked(), c.id);
    await campaigns.unlink(c.id, p.id);
    assert.strictEqual(await linked(), null);
  } finally {
    await projects.remove(p.id);
    await db.campaign.delete({ where: { id: c.id } });
  }
  console.log('campaign videos OK');
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());