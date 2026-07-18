const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.tenant.findMany().then(tenants => {
  console.log(tenants.map(t => ({ id: t.id, name: t.name, address: t.address, addressLine1: t.addressLine1, city: t.city })));
}).finally(() => prisma.$disconnect());
