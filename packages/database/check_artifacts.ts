import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const devices = await prisma.device.findMany({ where: { deviceCode: { in: ['DEV-1001', 'DEV-1002', 'DEV-2001'] } } });
  const sites = await prisma.site.findMany({ where: { code: 'SITEA' } });
  const equipment = await prisma.equipment.findMany({ where: { serialNumber: { in: ['EQ-1001', 'EQ-1002'] } } });

  console.log(`Devices found: ${devices.length}`);
  console.log(`Sites found: ${sites.length}`);
  console.log(`Equipment found: ${equipment.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
