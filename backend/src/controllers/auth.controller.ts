import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { loginRoute, registerRoute, updateProfileRoute } from '../routes/auth.route';
import type { LoginRequest, RegisterRequest, UpdateProfileRequest } from '../types/auth.type';
import { createAuthRouter, createRouter } from '../utils/router';

const prisma = new PrismaClient();
const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRATION = 3600; // 1 hour

export const loginRouter = createRouter();
export const loginProtectedRouter = createAuthRouter();
export const registerRouter = createRouter();
export const profileRouter = createRouter();

loginRouter.openapi(loginRoute, async (c) => {
    try {
        const { email, password } = await c.req.json<LoginRequest>();

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
            return c.json({
                success: false,
                message: 'Invalid email or password',
                body: {}
            }, 401);
        }

        const token = jwt.sign(
            {
                userId: user.id.toString(),
                email: user.email,
                iat: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION,
            },
            SECRET_KEY
        );

        return c.json({
            success: true,
            message: 'Login successful',
            body: { token }
        }, 200);
    } catch (error) {
        console.error('Login error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {}
        }, 500);
    }
});

registerRouter.openapi(registerRoute, async (c) => {
    try {
        const { username, email, name, password } = await c.req.json<RegisterRequest>();
        const hashedPassword = bcrypt.hashSync(password, SALT_ROUNDS);

        const user = await prisma.user.create({
            data: {
                username,
                email,
                fullName: name,
                passwordHash: hashedPassword,
                profilePhotoPath: 'default-profile-photo.png',
                workHistory: '',
                skills: '',
            },
        });

        const token = jwt.sign(
            {
                userId: user.id.toString(),
                email: user.email,
                name: user.fullName,
                iat: Math.floor(Date.now() / 1000),
                exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION,
            },
            SECRET_KEY
        );

        return c.json({
            success: true,
            message: 'User registered successfully',
            body: { token }
        }, 200);
    } catch (error) {
        console.error('Registration error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {}
        }, 500);
    }
});

profileRouter.openapi(updateProfileRoute, async (c) => {
    try {
        const { user_id } = c.req.param();
        const { name, work_history, skills, profile_photo } = await c.req.parseBody<UpdateProfileRequest>();

        const user = await prisma.user.update({
            where: { id: BigInt(user_id) },
            data: {
                fullName: name,
                profilePhotoPath: profile_photo || 'default-profile-photo.png',
                workHistory: work_history || '',
                skills: skills || '',
            },
        });

        return c.json({
            success: true,
            message: 'Profile updated successfully',
            body: {},
        }, 200);
    } catch (error) {
        console.error('Profile update error:', error);
        return c.json({
            success: false,
            message: 'Internal server error',
            body: {},
        }, 500);
    }
});