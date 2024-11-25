import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import * as dotenv from 'dotenv';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { requestId, type RequestIdVariables } from 'hono/request-id';
import { performance } from 'perf_hooks';
import { apiRouter } from './controllers/api.controller';
import { serveStatic } from '@hono/node-server/serve-static'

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

app.openAPIRegistry.registerComponent('securitySchemes', 'Bearer', {
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
});

// Middleware
app.use('*', requestId());
app.use(async (c, next) => {
    const { method } = c.req;
    const path = c.req.url;
    const params = new URLSearchParams(c.req.url.split('?')[1]);
    const start = performance.now();
    await next();
    const end = performance.now();
    console.log({
        requestId: c.var.requestId,
        path,
        params: Object.fromEntries(params),
        method,
        duration: end - start,
    });
});

// CORS
app.use(
    '/api/*',
    cors({
        credentials: true,
        origin: "*"
    }),
);

// Error handling
app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return err.getResponse();
    }
    return c.json({ error: 'Something went wrong' }, 500);
});

// Routes
app.get('/', (c) => c.json({ message: 'Server runs successfully' }));
app.route('/api', apiRouter);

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
const port = parseInt(process.env.PORT || '3000', 10);
console.log(`Server is running on port ${port}`);

serve({
    fetch: app.fetch,
    port,
});

