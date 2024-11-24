import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const users = [
    { username: 'user1', email: 'user1@example.com', name:'name1', password: 'password1' },
    { username: 'user2', email: 'user2@example.com',  name:'name2', password: 'password2' },
];

async function main() {
    // clear existing data
    await prisma.user.deleteMany();

    await prisma.$executeRaw`ALTER SEQUENCE "User_id_seq" RESTART WITH 1`;

    for (const user of users) {
        const hashedPassword = bcrypt.hashSync(user.password, 10);
        await prisma.user.create({
            data: {
                username: user.username,
                email: user.email,
                name: user.name,
                passwordHash: hashedPassword,
            },
        });
    }

    console.log('Database has been seeded with multiple users.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
