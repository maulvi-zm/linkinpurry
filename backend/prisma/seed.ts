import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

async function main() {
    // Clear existing data
    await prisma.feed.deleteMany();
    await prisma.chat.deleteMany();
    await prisma.connectionRequest.deleteMany();
    await prisma.connection.deleteMany();
    await prisma.pushSubscription.deleteMany();
    await prisma.user.deleteMany();

    // Reset auto-increment index
    await prisma.$executeRaw`ALTER SEQUENCE "users_id_seq" RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE "feed_id_seq" RESTART WITH 1`;
    await prisma.$executeRaw`ALTER SEQUENCE "chat_id_seq" RESTART WITH 1`;

    // Seed users
    const users = [
        {
            username: 'user1',
            email: 'user1@example.com',
            passwordHash: bcrypt.hashSync('password1', SALT_ROUNDS),
            fullName: 'User One',
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: 'Worked at Company A',
            skills: 'JavaScript, TypeScript',
        },
        {
            username: 'user2',
            email: 'user2@example.com',
            passwordHash: bcrypt.hashSync('password2', SALT_ROUNDS),
            fullName: 'User Two',
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: 'Worked at Company B',
            skills: 'Python, Django',
        },
    ];

    const createdUsers: User[] = [];
    for (const user of users) {
        const createdUser: User = await prisma.user.create({
            data: user,
        });
        createdUsers.push(createdUser);
    }

    // Seed feeds
    const feeds = [
        { content: 'Feed content 1', userId: createdUsers[0].id },
        { content: 'Feed content 2', userId: createdUsers[1].id },
    ];

    for (const feed of feeds) {
        await prisma.feed.create({
            data: feed,
        });
    }

    console.log("berhasil");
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
