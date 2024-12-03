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
import { createServer, IncomingMessage, ServerResponse } from 'http';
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

// Create HTTP server
const httpServer = createServer();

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
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true,
}));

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

app.get('/swagger', swaggerUI({ url: '/doc' }));
app.use('/uploads/*', serveStatic({ root: './' }));

// Socket.IO setup
const io = new Server(httpServer, {
    cors: {
        origin: ['http://localhost:5173', 'http://localhost:3000'],
        methods: ['GET', 'POST'],
        credentials: true
    },
    transports: ['websocket']
});

// Socket.IO Types
interface Message {
    user: string;
    content: string;
    timestamp: number;
}

// Socket.IO connection management
const connectedUsers = new Map<string, string>();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('user_connected', (userId: string) => {
        connectedUsers.set(socket.id, userId);
        console.log(`User ${userId} connected with socket ${socket.id}`);
    });

    socket.on('private_message', (message: Message, targetUserId: string) => {
        try {
            const targetSocketId = Array.from(connectedUsers.entries())
                .find(([_, userId]) => userId === targetUserId)?.[0];

            if (targetSocketId) {
                io.to(targetSocketId).emit('private_message', {
                    ...message,
                    timestamp: Date.now()
                });
                socket.emit('private_message', {
                    ...message,
                    timestamp: Date.now()
                });
            } else {
                socket.emit('error', `User ${targetUserId} is not connected`);
            }
        } catch (error) {
            console.error('Error sending private message:', error);
            socket.emit('error', 'Failed to send private message');
        }
    });

    socket.on('chat message', (message: Message) => {
        try {
            io.emit('chat message', {
                ...message,
                timestamp: Date.now()
            });
        } catch (error) {
            console.error('Error broadcasting message:', error);
            socket.emit('error', 'Failed to send message');
        }
    });

    socket.on('disconnect', () => {
        const userId = connectedUsers.get(socket.id);
        if (userId) {
            connectedUsers.delete(socket.id);
            console.log(`User ${userId} disconnected`);
        }
    });
});

// Handle HTTP requests
const handler = async (req: IncomingMessage, res: ServerResponse) => {
    if (!app.fetch) {
        res.writeHead(500);
        res.end('Server error: Fetch handler not available');
        return;
    }

    try {
        // Convert Node's IncomingMessage to Request
        const url = new URL(req.url || '/', `http://${req.headers.host}`);
        const request = new Request(url.toString(), {
            method: req.method || 'GET',
            headers: new Headers(req.headers as Record<string, string>),
        });

        // Process the request through Hono
        const response = await app.fetch(request);
        
        // Write response headers
        res.writeHead(response.status, Object.fromEntries(response.headers));

        // Stream the response body
        if (response.body) {
            const reader = response.body.getReader();
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    res.write(value);
                }
            } finally {
                reader.releaseLock();
            }
        }
        res.end();
    } catch (error) {
        console.error('Error handling request:', error);
        res.writeHead(500);
        res.end('Internal Server Error');
    }
};

// Attach HTTP handler
httpServer.on('request', handler);

// Start server
const port = parseInt(process.env.PORT || '3000', 10);
httpServer.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});