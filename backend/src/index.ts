import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import * as dotenv from 'dotenv';
import { cors } from 'hono/cors'; import { HTTPException } from 'hono/http-exception';
import { type RequestIdVariables } from 'hono/request-id';
import { apiRouter } from './controllers/api.controller';
import { serveStatic } from '@hono/node-server/serve-static'
import setupWebsocket from './websocket/setup';
import { compress } from 'hono/compress'
import redisClient from './utils/redis';
import { customJSONStringify, getUserProfile } from './repositories/user.repo';

dotenv.config();

const app = new OpenAPIHono<{
    Variables: RequestIdVariables;
}>({
    defaultHook: (result, c) => {
        if (!result.success) {
            return c.json({ errors: result.error.flatten() }, 400);
        }
    },
});

// Middleware
app.use('*', compress());

// app.use('*', requestId());
// app.use(async (c, next) => {
//     const { method } = c.req;
//     const path = c.req.url;
//     const params = new URLSearchParams(c.req.url.split('?')[1]);
//     const start = performance.now();
//     await next();
//     const end = performance.now();
//     console.log({
//         requestId: c.var.requestId,
//         path,
//         params: Object.fromEntries(params),
//         method,
//         duration: end - start,
//     });
// });

// CORS
app.use(cors({
    origin: ['http://localhost:3000', "http://localhost:5173"],// Exact match to your frontend
    credentials: true,
}));

//  handling
app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return err.getResponse();
    }
    return c.json({ error: 'Something went wrong' }, 500);
});

// Routes
app.get('/', (c) => c.json({ message: 'Server runs successfully' }));
app.route('/api', apiRouter);

// Health check
app.get('/health', async (c) => {
    try {
        const userIds = Array.from({ length: 100 }, (_, i) => BigInt(i + 1));

        await Promise.all(userIds.map(async (user_id) => {
            const profileCacheKey = `profile:${user_id}`;

            const existingCache = await redisClient.get(profileCacheKey);
            if (existingCache) return;

            try {
                const userProfile = await getUserProfile(user_id);

                if (userProfile) {
                    await redisClient.set(
                        profileCacheKey,
                        customJSONStringify(userProfile),
                        { EX: 10 * 60 }
                    );
                }
            } catch (error) {
                console.error(`Error pre-caching profile for user ${user_id}:`, error);
            }
        }));

        return c.json({
            status: 'ok',
            message: 'System ready',
            cachingStatus: 'Profiles 1-100 pre-cached'
        }, 200);
    } catch (error) {
        console.error('Health check error:', error);
        return c.json({
            status: 'error',
            message: 'Health check failed',
            error: (error as Error).message
        }, 500);
    }
});

// Swagger documentation
app.doc('/doc', {
    openapi: '3.1.0',
    info: {
        version: '1.0.0',
        title: 'Authentication API',
    },
    tags: [
        { name: 'auth', description: 'Authentication endpoints' },
    ],
});
// Serve static files from 'public' directory
app.get('/swagger', swaggerUI({ url: '/doc' }));
app.use('/uploads/*', serveStatic({
    root: './',
}))

// Start server
const port = parseInt('3000');

const httpserver = serve({
    fetch: app.fetch,
    port,
});

console.log(`Server is running on port ${port}`);
setupWebsocket(httpserver);
