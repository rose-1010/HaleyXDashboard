const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  await prisma.dashboardConfig.deleteMany({});
  console.log('Deleted old config. The frontend will now automatically load the comprehensive default example.');
}
main().catch(console.error).finally(()=>prisma.$disconnect());
