import { PrismaClient, users, connection, connection_request } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

async function main() {
    // Clear existing data
    await prisma.feed.deleteMany();
    await prisma.chat.deleteMany();
    await prisma.connection_request.deleteMany();
    await prisma.connection.deleteMany();
    await prisma.push_subscriptions.deleteMany();
    await prisma.users.deleteMany();

    const users: Array<users> = [];

    for (let i = 1; i <= 101; i++) {
        users.push({
            id: BigInt(i),
            username: `user${i}wbd`,
            email: `user${i}@example.com`,
            password_hash: bcrypt.hashSync(`password${i}`, SALT_ROUNDS),
            full_name: faker.person.fullName(),
            profile_photo_path: 'default-profile-photo.png',
            work_history: faker.company.name(),
            skills: faker.helpers.multiple(() => faker.person.jobArea(), { count: { min: 1, max: 3 } }).join(', '),
            created_at: new Date(),
            updated_at: new Date()
        });
    }

    // Create users
    const createdUsers: any[] = [];
    for (const user of users) {
        const createdUser = await prisma.users.create({ data: user });
        createdUsers.push(createdUser);
    }

    // Generate 1000 feeds
    const feeds = createdUsers.flatMap((user: any, userIndex: any) =>
        Array.from({ length: 10 }, (_, feedIndex) => {
            const delay = (userIndex * 10 + feedIndex) * 1000; // delay in milliseconds
            return {
                content: faker.lorem.paragraph(),
                user_id: user.id,
                created_at: new Date(Date.now() + delay),
                updated_at: new Date(Date.now() + delay)
            };
        })
    );

    await prisma.feed.createMany({ data: feeds });

    // Generate connections and connection requests with constraints
    const connections: Array<{ fromId: bigint, toId: bigint }> = [];
    const connectionRequests: Array<{ fromId: bigint, toId: bigint }> = [];

    // Ensure bidirectional connections
    const userIds = createdUsers.map((user: any) => user.id);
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
            from_id: conn.fromId,
            to_id: conn.toId,
            created_at: new Date()
        }))
    });

    // Create connection requests
    await prisma.connection_request.createMany({
        data: connectionRequests.map(req => ({
            from_id: req.fromId,
            to_id: req.toId,
            created_at: new Date()
        }))
    });

    // Generate chats between connected users
    const chats: Array<{
        from_id: bigint,
        to_id: bigint,
        message: string,
        timestamp: Date
    }> = [];

    // Select only the connections where both users exist
    const validConnections = connections.filter(conn =>
        userIds.includes(conn.fromId) && userIds.includes(conn.toId)
    );

    // Generate 500 chats between connected users
    for (let i = 0; i < 5000; i++) {
        const connection = validConnections[Math.floor(Math.random() * validConnections.length)];

        chats.push({
            from_id: connection.fromId,
            to_id: connection.toId,
            message: faker.lorem.sentence(),
            timestamp: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)) // Random timestamp within last 30 days
        });
    }

    // Create chats
    await prisma.chat.createMany({
        data: chats
    });

    console.log("Advanced seeding completed successfully");
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${feeds.length} feeds`);
    console.log(`Created ${connections.length} connections`);
    console.log(`Created ${connectionRequests.length} connection requests`);
    console.log(`Created ${chats.length} chats`);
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
