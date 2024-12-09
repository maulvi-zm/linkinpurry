import { users } from '@prisma/client';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createUser(username: string, email: string, name: string, hashedPassword: string): Promise<users> {
    return await prisma.users.create({
        data: {
            username,
            email,
            full_name: name,
            password_hash: hashedPassword,
            updated_at: new Date(),
            profile_photo_path: "",
        }
    });
}

export async function findUserByIdentifier(identifier: string): Promise<users | null> {
    return await prisma.users.findFirst({
        where: {
            OR: [
                { email: identifier },
                { username: identifier }
            ]
        }
    });
}
