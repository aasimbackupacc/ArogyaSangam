import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Default Clinic',
    },
  });

  const admin = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      phone: '1234567890',
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log('Seeded database with default tenant and admin.');
  console.log('Admin Phone:', admin.phone);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
