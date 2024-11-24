import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const users = [
    {
      email: 'user1@example.com',
      username: 'exampleuser1',
      password: 'password1',
    },
    {
      email: 'user2@example.com',
      username: 'exampleuser2',
      password: 'password2',
    },
    {
      email: 'user3@example.com',
      username: 'exampleuser3',
      password: 'password3',
    },
  ];

  for (const user of users) {
    const hashedPassword = bcrypt.hashSync(user.password, 10);
    await prisma.user.create({
      data: {
        email: user.email,
        username: user.username,
        passwordHash: hashedPassword,
      },
    });
  }

  console.log('Database has been seeded with multiple users.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });