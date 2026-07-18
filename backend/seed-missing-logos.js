const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.tenant.updateMany({
    where: {
      profileImage: null
    },
    data: {
      profileImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=250&auto=format&fit=crop'
    }
  });
  console.log("Updated missing hospital logos!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
