import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

export async function createUser(username: string, email: string, fullName: string, password: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user: User = await prisma.user.create({
        data: {
            username,
            email,
            fullName,
            passwordHash: hashedPassword,
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: '',
            skills: '',
        },
    });

    return user;
}


export async function updateUser(user_id: bigint, name: string, profile_photo?: string, work_history?: string, skills?: string): Promise<User> {
    try {
        const user = await prisma.user.update({
            where: { id: user_id },
            data: {
                fullName: name,
                profilePhotoPath: profile_photo || 'default-profile-photo.png',
                workHistory: work_history || '',
                skills: skills || '',
            },
        });

        return user;
    } catch (error) {
        console.error('Error updating user:', error);
        throw new Error('Error updating user');
    }
}