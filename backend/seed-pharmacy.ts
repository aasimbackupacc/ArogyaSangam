import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    console.log('No tenant found.');
    return;
  }

  const phone = '9999999999';
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) {
    console.log('Pharmacy user already exists.');
    return;
  }

  const user = await prisma.user.create({
    data: {
      tenantId: tenant.id,
      phone: phone,
      name: 'City Pharmacy',
      role: 'PHARMACY',
      isActive: true,
    }
  });

  await prisma.pharmacist.create({
    data: {
      tenantId: tenant.id,
      userId: user.id,
      name: 'City Pharmacy',
      phone: phone,
    }
  });

  console.log('Pharmacy user seeded! Login with Phone: 9999999999, OTP: 123456');
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
