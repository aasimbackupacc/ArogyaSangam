const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.prescription.findMany({ include: { routedPharmacies: true, routedLabs: true } })
  .then(res => console.log(JSON.stringify(res.slice(-5), null, 2)))
  .finally(() => prisma.$disconnect());
