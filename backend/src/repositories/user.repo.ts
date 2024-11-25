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


export async function updateUser(user_id: bigint, name?: string, profile_photo?: string, work_history?: string, skills?: string): Promise<User> {
    try {
        const data: any = {};
        if (name) data.fullName = name;
        if (profile_photo) data.profilePhotoPath = profile_photo;
        if (work_history) data.workHistory = work_history;
        if (skills) data.skills = skills;

        console.log(data)

        const user = await prisma.user.update({
            where: { id: user_id },
            data: data,
        });

        return user;
    } catch (error) {
        console.error('Error updating user:', error);
        throw new Error('Error updating user');
    }
}

export async function getUserProfilePhotoPath(user_id: bigint): Promise<string | null> {
    try {
        const user = await prisma.user.findUnique({
            where: { id: user_id },
            select: { profilePhotoPath: true },
        });

        return user?.profilePhotoPath || null;
    } catch (error) {
        console.error('Error fetching user profile photo path:', error);
        throw new Error('Error fetching user profile photo path');
    }
}
