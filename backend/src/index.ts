import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import * as dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from './middleware/authMiddleware'; 

dotenv.config();

const prisma = new PrismaClient();

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

type Variables = {
  user: JWTPayload;
};

const app = new Hono<{ Variables: Variables }>();
const port = parseInt(process.env.PORT || '3000', 10);

const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';
const SALT_ROUNDS = 10;
const TOKEN_EXPIRATION = 3600; // 1 hour

app.use('/api/*', authMiddleware);

app.post('/api/login', async (c) => {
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
        role: 'user', // Assuming role is 'user' for now
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION,
      },
      SECRET_KEY
    );

    c.header('Set-Cookie', `token=${token}; HttpOnly; Max-Age=${TOKEN_EXPIRATION}`);
    return c.json({ success: true, message: 'Login successful', body: { token } });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ success: false, message: 'Internal server error', body: {} }, 500);
  }
});

app.post('/api/register', async (c) => {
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
        role: 'user', // Assuming role is 'user' for now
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

app.get('/', (c) => c.text('Hono + TypeScript Server'));

app.get('/api/dummy', (c) => {
  const user = c.get('user');
  return c.json({ 
    message: 'Protected endpoint accessed successfully',
    user: user
  });
});

serve({
  fetch: app.fetch,
  port: port,
}, (info) => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

export default app;