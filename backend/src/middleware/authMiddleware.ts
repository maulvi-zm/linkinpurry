import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key';

interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

const authMiddleware = async (c: any, next: any) => {
  if (c.req.path === '/api/login' || c.req.path === '/api/register') {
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

export { authMiddleware };