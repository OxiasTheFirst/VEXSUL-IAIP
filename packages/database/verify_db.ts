import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const emails = [
    "test@vexsul.local",
    "admin@vexsul-test.ng",
    "operations.lead@apex-energy.ng",
    "frontend.test@vexsul-verified.ng",
    "oxiashub@gmail.com"
  ];

  for (const email of emails) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: true }
    });
    
    if (user) {
      console.log(`User: ${user.email}`);
      console.log(`Company: ${user.company?.code}`);
      console.log(`Status: ${user.status}`);
      console.log(`DeletedAt: ${user.deletedAt}`);
      console.log('---');
    } else {
      console.log(`User NOT FOUND: ${email}`);
      console.log('---');
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
