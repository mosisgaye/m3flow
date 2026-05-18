// verify-prisma.ts
import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  console.log('Available Prisma models:');
  console.log(Object.keys(prisma));
  await prisma.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});