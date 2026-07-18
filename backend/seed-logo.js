const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.tenant.updateMany({
    data: {
      profileImage: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=250&auto=format&fit=crop'
    }
  });
  
  await prisma.doctor.updateMany({
    data: {
      profileImage: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=250&auto=format&fit=crop'
    }
  });
  console.log("Updated hospitals and doctors with beautiful test logos!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
