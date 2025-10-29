// Simple import script: reads data/dokumentasi-password.json and upserts into the DB using Prisma
// Usage (after updating prisma/schema.prisma):
// 1) npx prisma generate
// 2) (create migration or run `npx prisma db push` to create table)
// 3) node ./scripts/import-dokumentasi-password.js

const fs = require('fs');
const path = require('path');

async function run() {
  const dataFile = path.join(process.cwd(), 'data', 'dokumentasi-password.json');
  if (!fs.existsSync(dataFile)) {
    console.error('Data file not found:', dataFile);
    process.exit(1);
  }

  const raw = fs.readFileSync(dataFile, 'utf8');
  let arr = [];
  try {
    arr = JSON.parse(raw || '[]');
    if (!Array.isArray(arr)) arr = [];
  } catch (e) {
    console.error('Failed to parse JSON:', e.message);
    process.exit(1);
  }

  if (arr.length === 0) {
    console.log('No entries to import.');
    process.exit(0);
  }

  let PrismaClient;
  try {
    PrismaClient = require('@prisma/client').PrismaClient;
  } catch (e) {
    console.error('Prisma client not found. Run `npx prisma generate` first.');
    process.exit(1);
  }

  const prisma = new PrismaClient();

  try {
    for (const r of arr) {
      const id = String(r.id || Date.now());
      const alamat = r.alamat || '';
      const username = r.username ?? null;
      const password = r.password ?? null;
      const createdAt = r.createdAt ? new Date(r.createdAt) : new Date();
      const updatedAt = r.updatedAt ? new Date(r.updatedAt) : null;

      // Upsert by id (id is string)
      await prisma.dokumentasiPassword.upsert({
        where: { id },
        update: {
          alamat,
          username,
          password,
          updatedAt: updatedAt || new Date(),
        },
        create: {
          id,
          alamat,
          username,
          password,
          createdAt,
          updatedAt,
        },
      });

      console.log('Upserted', id);
    }

    console.log('Import complete.');
  } catch (e) {
    console.error('Import failed:', e);
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
