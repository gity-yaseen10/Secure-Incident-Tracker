const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('admin1234', 10);
  const user = await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@securetrack.com',
      password: hash,
      role: 'ADMIN'
    }
  });
  console.log('Admin created!', user.email);
  await prisma.$disconnect();
}

main();
