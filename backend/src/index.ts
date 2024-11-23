import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import * as dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

dotenv.config();

interface User {
  userId: string;
  email: string;
  password: string;
  role: string;
}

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

const users: User[] = [
  {
    userId: '1',
    email: 'user@example.com',
    password: bcrypt.hashSync('password', SALT_ROUNDS),
    role: 'job_seeker',
  },
];

const authMiddleware = async (c: any, next: any) => {
  if (c.req.path === '/api/login') {
    return next();
  }

  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ message: 'Unauthorized' }, 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY) as JWTPayload;
    c.set('user', decoded);
    await next();
  } catch (err) {
    return c.json({ message: 'Unauthorized' }, 401);
  }
};

app.use('/api/*', authMiddleware);

app.post('/api/login', async (c) => {
  try {
    const { identifier, password } = await c.req.json();

    const user = users.find((u) => u.email === identifier);
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return c.json({ success: false, message: 'Invalid identifier or password', body: {} }, 401);
    }

    const token = jwt.sign(
      {
        userId: user.userId,
        email: user.email,
        role: user.role,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRATION,
      },
      SECRET_KEY
    );

    c.header('Set-Cookie', `token=${token}; HttpOnly; Max-Age=${TOKEN_EXPIRATION}`);
    return c.json({ success: true, message: 'Login successful', body: { token } });
  } catch (error) {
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