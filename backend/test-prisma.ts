import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create a test user
  const user = await prisma.user.create({
    data: {
      name: 'Test User',
      email: 'test@example.com',
    },
  });

  console.log('Created user:', user);

  // Create a test message
  const message = await prisma.message.create({
    data: {
      content: 'Hello, world!',
      userId: user.id,
    },
    include: {
      user: true,
    },
  });

  console.log('Created message:', message);

  // Fetch all messages
  const messages = await prisma.message.findMany({
    include: {
      user: true,
    },
  });

  console.log('All messages:', messages);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });