require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = `test-${Date.now()}@example.com`;

  const user = await prisma.user.create({
    data: { name: 'Test User', email, passwordHash: 'not-a-real-hash' },
  });
  console.log('created:', user.email);

  const found = await prisma.user.findUnique({ where: { email } });
  console.log('found:', found.name);

  await prisma.user.delete({ where: { id: user.id } });
  console.log('deleted, users left:', await prisma.user.count());
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());