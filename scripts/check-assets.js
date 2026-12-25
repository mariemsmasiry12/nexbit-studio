require('dotenv/config');
const assert = require('node:assert');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { createAssetService } = require('../server/services/assetService');

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
const assets = createAssetService(db, dir);

async function main() {
  const user = await db.user.findFirst();
  const png = Buffer.from('89504e470d0a1a0a00000000', 'hex');
  await assert.rejects(assets.upload(Buffer.from('<svg></svg>'), 'bad.svg', user.id));
  const a = await assets.upload(png, 'check.png', user.id);
  try {
    assert.strictEqual(a.mimeType, 'image/png');
    assert.deepStrictEqual((await assets.file(a.id)).buffer, png);
  } finally {
    await assets.remove(a.id);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log('assets OK');
}

main()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(() => db.$disconnect());