require('dotenv/config');
const readline = require('node:readline/promises');
const { Writable } = require('node:stream');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { hashPassword } = require('../server/utils/password');

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

let muted = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!muted) process.stdout.write(chunk, encoding);
    done();
  },
});
const rl = readline.createInterface({ input: process.stdin, output, terminal: true });

async function main() {
  const name = (await rl.question('Name: ')).trim();
  const email = (await rl.question('Email: ')).trim().toLowerCase();

  const answer = rl.question('Password (12+ chars, hidden): ');
  muted = true;
  const password = await answer;
  muted = false;
  console.log();

  if (!name || !email.includes('@') || password.length < 12) {
    throw new Error('Invalid name, email or password');
  }

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await hashPassword(password),
      roles: {
        create: {
          role: {
            connectOrCreate: {
              where: { name: 'super_admin' },
              create: { name: 'super_admin' },
            },
          },
        },
      },
    },
  });
  console.log('Admin created:', email);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });