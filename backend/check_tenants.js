const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.tenant.findMany({ include: { users: true } })
  .then(res => console.log(JSON.stringify(res, null, 2)))
  .finally(() => prisma.$disconnect());
