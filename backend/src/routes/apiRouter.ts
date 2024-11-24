import { Hono } from 'hono';
import { authMiddleware } from '../middleware/authMiddleware';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRATION = 3600; // 1 hour

const apiRouter = new Hono();

apiRouter.use('/*', authMiddleware);

apiRouter.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();

    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return c.json({ success: false, message: 'Invalid email or password', body: {} }, 401);
    }

    const token = jwt.sign(
      {
        userId: user.id.toString(),
        email: user.email,
        role: 'user',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour expiration
      },
      SECRET_KEY
    );

    return c.json({ success: true, message: 'Login successful', body: { token } });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ success: false, message: 'Internal server error', body: {} }, 500);
  }
});

apiRouter.post('/register', async (c) => {
  try {
    const { username, email, password } = await c.req.json();

    const hashedPassword = bcrypt.hashSync(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash: hashedPassword,
      },
    });

    const token = jwt.sign(
      {
        userId: user.id.toString(),
        email: user.email,
        role: 'user',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION,
      },
      SECRET_KEY
    );

    return c.json({ success: true, message: 'User registered successfully', body: { token } });
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ success: false, message: 'Internal server error', body: {} }, 500);
  }
});

export { apiRouter };