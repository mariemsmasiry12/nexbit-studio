require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { loadConfig } = require('../server/config/env');
const { createProjectStore } = require('../server/stores/projectStore');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const files = createProjectStore(loadConfig().dataDir);

async function main() {
  const list = files.list();
  let imported = 0;

  for (const { id } of list) {
    if (await db.project.findUnique({ where: { id } })) continue;
    const p = files.get(id);
    const revisions = files.revisions(id).map((r) => files.revision(id, r.rev));

    await db.project.create({
      data: {
        id: p.id, kind: p.kind, name: p.name, campaignId: p.campaignId || null,
        status: p.status, rev: p.rev, data: p.data,
        createdAt: new Date(p.createdAt), updatedAt: new Date(p.updatedAt),
        revisions: {
          create: revisions.map((v) => ({ rev: v.rev, at: new Date(v.at), name: v.name, data: v.data })),
        },
      },
    });
    imported += 1;
  }

  console.log(`files: ${list.length}, imported now: ${imported}, in database: ${await db.project.count()}`);
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());