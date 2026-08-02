const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { phone: '9552231020' } });
  if (user) {
    await prisma.user.delete({ where: { id: user.id } });
    console.log('User deleted');
    if (user.tenantId) {
      await prisma.tenant.delete({ where: { id: user.tenantId } });
      console.log('Tenant deleted');
    }
  } else {
    console.log('User not found');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
