const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const device = await prisma.device.findFirst({
    include: { company: true, site: true }
  });
  console.log(JSON.stringify(device, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
