import { serve } from '@hono/node-server';
import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import * as dotenv from 'dotenv';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { requestId, type RequestIdVariables } from 'hono/request-id';
import { performance } from 'perf_hooks';
import { apiRouter } from './controllers/api.controller';
import { serveStatic } from '@hono/node-server/serve-static';
import { createServer } from 'http';
import { Server } from 'socket.io';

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

// Create HTTP server and Socket.IO instance
const httpServer = createServer((req, res) => {
    if (!app.fetch) return res.end();
    app.fetch(req, {
        headers: req.headers,
        method: req.method || 'GET',
    }).then(response => {
        res.writeHead(response.status, Object.fromEntries(response.headers));
        return response.body?.pipeTo(new WritableStream({
            write(chunk) {
                res.write(chunk);
            },
            close() {
                res.end();
            }
        }));
    });
});

// Socket.IO setup
const io = new Server(httpServer, {
    cors: {
        origin: ["http://localhost:5173", "http://localhost:3000"],
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Socket.IO event handlers
interface Message {
    user: string;
    content: string;
}

const connectedUsers = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('user_connected', (userId: string) => {
        connectedUsers.set(socket.id, userId);
        console.log(`User ${userId} connected with socket ${socket.id}`);
    });

    socket.on('chat message', (message: Message) => {
        console.log('Message received:', message);
        io.emit('chat message', {
            user: message.user,
            content: message.content
        });
    });

    socket.on('typing', (data: { user: string; isTyping: boolean }) => {
        socket.broadcast.emit('user_typing', data);
    });

    socket.on('disconnect', () => {
        const userId = connectedUsers.get(socket.id);
        connectedUsers.delete(socket.id);
        console.log('User disconnected:', userId);
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });
});

// Existing middleware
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
app.use(cors({
    origin: ['http://localhost:3000', "http://localhost:5173"],
    credentials: true,
}));

// Error handling
app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return err.getResponse();
    }
    return c.json({ error: 'Something went wrong' }, 500);
});

// Existing routes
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

app.get('/swagger', swaggerUI({ url: '/doc' }));
app.use('/uploads/*', serveStatic({
    root: './',
}));

// Start server using HTTP server instead of direct serve
const port = parseInt(process.env.PORT || '3000', 10);
httpServer.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});