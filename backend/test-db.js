const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const doctor = await prisma.doctor.findUnique({
    where: { id: '053adfa5-20f6-4549-9612-107237cf3d21' }
  });
  console.log('Schedule:', doctor.schedule);
}
main().finally(() => prisma.$disconnect());
