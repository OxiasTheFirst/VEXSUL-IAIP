import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    console.log("Connected to Prisma");
    
    // Try querying a table
    const users = await prisma.user.findMany({ take: 1 });
    console.log("Users:", users);

    const reports = await prisma.report.findMany({ take: 1 });
    console.log("Reports:", reports);

    const workOrders = await prisma.workOrder.findMany({ take: 1 });
    console.log("WorkOrders:", workOrders);
  } catch (e) {
    console.error("Error:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
