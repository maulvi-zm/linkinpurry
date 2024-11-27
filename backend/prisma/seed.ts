import { PrismaClient, User, Connection, ConnectionRequest } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { faker } from '@faker-js/faker';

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

    // Generate 100 users
    const existingEmails = new Set<string>();
    const existingUsernames = new Set<string>();
    const users: Array<Omit<User, 'id'>> = [];

    for (let i = 0; i < 100; i++) {
        users.push({
            username: `user${i}`,
            email: `user${i}@example.com`,
            passwordHash: bcrypt.hashSync(`password${i}`, SALT_ROUNDS),
            fullName: faker.person.fullName(),
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: faker.company.name(),
            skills: faker.helpers.multiple(() => faker.person.jobArea(), { count: { min: 1, max: 3 } }).join(', '),
            createdAt: new Date(),
            updatedAt: new Date()
        });
    }

    // Create users
    const createdUsers = await Promise.all(
        users.map(user => prisma.user.create({ data: user }))
    );

    // Generate 1000 feeds
    const feeds = createdUsers.flatMap((user, userIndex) =>
        Array.from({ length: 10 }, (_, feedIndex) => {
            const delay = (userIndex * 10 + feedIndex) * 1000; // delay in milliseconds
            return {
                content: faker.lorem.paragraph(),
                userId: user.id,
                createdAt: new Date(Date.now() + delay),
                updatedAt: new Date(Date.now() + delay)
            };
        })
    );

    await prisma.feed.createMany({ data: feeds });

    // Generate connections and connection requests with constraints
    const connections: Array<{ fromId: bigint, toId: bigint }> = [];
    const connectionRequests: Array<{ fromId: bigint, toId: bigint }> = [];

    // Ensure bidirectional connections
    const userIds = createdUsers.map(user => user.id);
    for (let i = 0; i < 100; i++) {
        const fromUser = userIds[Math.floor(Math.random() * userIds.length)];
        let toUser = userIds[Math.floor(Math.random() * userIds.length)];

        // Ensure different users and no duplicate connections
        while (fromUser === toUser ||
            connections.some(c =>
                (c.fromId === fromUser && c.toId === toUser) ||
                (c.fromId === toUser && c.toId === fromUser)
            )
        ) {
            toUser = userIds[Math.floor(Math.random() * userIds.length)];
        }

        // Add bidirectional connection
        connections.push(
            { fromId: fromUser, toId: toUser },
            { fromId: toUser, toId: fromUser }
        );
    }

    // Generate connection requests that do not exist in connections
    for (let i = 0; i < 100; i++) {
        const fromUser = userIds[Math.floor(Math.random() * userIds.length)];
        let toUser = userIds[Math.floor(Math.random() * userIds.length)];

        // Ensure different users, no existing connection, and no duplicate requests
        while (
            fromUser === toUser ||
            connections.some(c =>
                (c.fromId === fromUser && c.toId === toUser) ||
                (c.fromId === toUser && c.toId === fromUser)
            ) ||
            connectionRequests.some(cr =>
                (cr.fromId === fromUser && cr.toId === toUser) ||
                (cr.fromId === toUser && cr.toId === fromUser)
            )
        ) {
            toUser = userIds[Math.floor(Math.random() * userIds.length)];
        }

        connectionRequests.push({ fromId: fromUser, toId: toUser });
    }

    // Create connections
    await prisma.connection.createMany({
        data: connections.map(conn => ({
            fromId: conn.fromId,
            toId: conn.toId,
            createdAt: new Date()
        }))
    });

    // Create connection requests
    await prisma.connectionRequest.createMany({
        data: connectionRequests.map(req => ({
            fromId: req.fromId,
            toId: req.toId,
            createdAt: new Date()
        }))
    });

    console.log("Advanced seeding completed successfully");
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${feeds.length} feeds`);
    console.log(`Created ${connections.length} connections`);
    console.log(`Created ${connectionRequests.length} connection requests`);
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
