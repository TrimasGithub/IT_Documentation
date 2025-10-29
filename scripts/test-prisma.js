import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  try {
    // Simple connection test using existing Prisma client
    await prisma.$connect();
    console.log("Prisma connected successfully");
  } catch (error) {
    console.error("Gagal konek ke database:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
