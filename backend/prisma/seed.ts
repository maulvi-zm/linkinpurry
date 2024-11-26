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
        {
            username: 'user3',
            email: 'user3@example.com',
            passwordHash: bcrypt.hashSync('password3', SALT_ROUNDS),
            fullName: 'User Three',
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: 'Worked at Company C',
            skills: 'Python, Django, Gombal Cewek',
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
        { content: 'Feed content 3', userId: createdUsers[2].id },
    ];

    for (const feed of feeds) {
        await prisma.feed.create({
            data: feed,
        });
    }

    // Seed chats
    const chats = [
        {
            fromId: createdUsers[0].id,
            toId: createdUsers[1].id,
            message: 'Hello from user1 to user2',
        },
        {
            fromId: createdUsers[1].id,
            toId: createdUsers[0].id,
            message: 'Hello from user2 to user1',
        },
        {
            fromId: createdUsers[2].id,
            toId: createdUsers[0].id,
            message: 'Hello from user2 to user1',
        },
        {
            fromId: createdUsers[0].id,
            toId: createdUsers[2].id,
            message: 'Hello from user2 to user1',
        },
    ];

    for (const chat of chats) {
        await prisma.chat.create({
            data: chat,
        });
    }

    // Seed connection requests
    const connectionRequests = [
        {
            fromId: createdUsers[0].id,
            toId: createdUsers[1].id,
            createdAt: new Date(),
        },
        {
            fromId: createdUsers[2].id,
            toId: createdUsers[0].id,
            createdAt: new Date(),
        },
    ];

    for (const connectionRequest of connectionRequests) {
        await prisma.connectionRequest.create({
            data: connectionRequest,
        });
    }

    // Seed connections
    const connections = [
        {
            fromId: createdUsers[2].id,
            toId: createdUsers[1].id,
            createdAt: new Date(),
        },
    ];

    for (const connection of connections) {
        await prisma.connection.create({
            data: connection,
        });
    }

    // Seed push subscriptions
    const pushSubscriptions = [
        {
            endpoint: 'https://example.com/push1',
            userId: createdUsers[0].id,
            keys: { p256dh: 'key1', auth: 'auth1' },
        },
        {
            endpoint: 'https://example.com/push2',
            userId: createdUsers[1].id,
            keys: { p256dh: 'key2', auth: 'auth2' },
        },
        {
            endpoint: 'https://example.com/push3',
            userId: createdUsers[2].id,
            keys: { p256dh: 'key3', auth: 'auth3' },
        },
    ];

    for (const pushSubscription of pushSubscriptions) {
        await prisma.pushSubscription.create({
            data: pushSubscription,
        });
    }

    console.log("Seeding completed successfully");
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