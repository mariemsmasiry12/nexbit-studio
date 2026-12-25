require('dotenv/config');
const assert = require('node:assert');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { createCampaignService } = require('../server/services/campaignService');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const campaigns = createCampaignService(db);

async function main() {
  const user = await db.user.findFirst();
  const c = await campaigns.create({ name: 'check', budget: 1500, startDate: '2027-01-10' }, user.id);
  try {
    assert.strictEqual(c.budget, 1500);
    assert.strictEqual(c.members.length, 1);
    await assert.rejects(campaigns.update(c.id, { endDate: '2027-01-01' }));
    await assert.rejects(campaigns.update(c.id, { endDate: '2027-02-31' }));
    assert.strictEqual((await campaigns.archive(c.id)).status, 'archived');
  } finally {
    await db.campaign.delete({ where: { id: c.id } });
  }
  console.log('campaigns OK');
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());