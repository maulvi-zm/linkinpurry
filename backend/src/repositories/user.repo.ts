import { PrismaClient, User } from '@prisma/client';

const prisma = new PrismaClient();
export async function createUser(username: string, email: string, fullName: string, password: string): Promise<User> {
    const user: User = await prisma.user.create({
        data: {
            username,
            email,
            fullName,
            passwordHash: password,
            profilePhotoPath: 'default-profile-photo.png',
            workHistory: '',
            skills: '',
        },
    });

    return user;
}


export async function updateUser(user_id: bigint, username: string, name: string, profile_photo?: string, work_history?: string, skills?: string): Promise<User> {
    try {
        const user = await prisma.user.update({
            where: { id: user_id },
            data: {
                username: username,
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