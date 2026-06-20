import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Super Admin...');

  let platformTenant = await prisma.tenant.findFirst({
    where: { name: 'Doctor SaaS Platform' }
  });

  if (!platformTenant) {
    platformTenant = await prisma.tenant.create({
      data: {
        name: 'Doctor SaaS Platform',
      }
    });
  }

  const superAdminPhone = '0000000000'; // Super Admin phone

  const existingSuperAdmin = await prisma.user.findUnique({
    where: { phone: superAdminPhone }
  });

  if (!existingSuperAdmin) {
    await prisma.user.create({
      data: {
        tenantId: platformTenant.id,
        phone: superAdminPhone,
        role: Role.SUPER_ADMIN,
        isActive: true,
      }
    });
    console.log(`Super Admin created! Phone: ${superAdminPhone}, OTP: 123456`);
  } else {
    console.log('Super Admin already exists.');
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
