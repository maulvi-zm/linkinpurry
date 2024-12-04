import { ServerType } from '@hono/node-server';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface MessagePayload {
    from_id: string;
    to_id: string;
    message: string;
}

export default function setupWebsocket(httpServer: ServerType) {
    const io = new Server(httpServer, {
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:5173'],
        },
    });

    io.use(async (socket, next) => {
        const userId = socket.handshake.auth.userId;
        if (!userId) {
            console.error('Authentication error: No userId provided');
            return next(new Error('Authentication error'));
        }
        console.log(`User ${userId} authenticated`);
        next();
    });

    io.on('connection', async (socket) => {
        const currentUserId = BigInt(socket.handshake.auth.userId);
        console.log(`User ${currentUserId} connected`);

        // Join a room specific to the user
        socket.join(`user_${currentUserId}`);
        console.log(`User ${currentUserId} joined room user_${currentUserId}`);

        // Handle joining a specific chat
        socket.on('join_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.join(chatRoom);
            console.log(`User ${currentUserId} joined chat room ${chatRoom}`);
        });

        // Handle leaving a chat
        socket.on('leave_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.leave(chatRoom);
            console.log(`User ${currentUserId} left chat room ${chatRoom}`);
        });

        // Handle sending a message
        socket.on('send_message', async (msg: MessagePayload) => {
            try {
                // Save message to database
                const savedMessage = await prisma.chat.create({
                    data: {
                        from_id: BigInt(msg.from_id),
                        to_id: BigInt(msg.to_id),
                        message: msg.message
                    },
                    include: {
                        from_user: {
                            select: { full_name: true }
                        }
                    }
                });

                const serializedMessage = {
                    id: savedMessage.id.toString(),
                    message: savedMessage.message,
                    user: savedMessage.from_user.full_name,
                    timestamp: savedMessage.timestamp.toISOString(),
                    from_id: savedMessage.from_id.toString(),
                    to_id: savedMessage.to_id.toString()
                };

                // Emit to recipient's room
                const chatRoom = getChatRoomId(BigInt(msg.from_id), BigInt(msg.to_id));
                socket.to(chatRoom).emit('new_message', serializedMessage);
                console.log(`Message from ${msg.from_id} to ${msg.to_id} saved and emitted to room ${chatRoom}`);
            } catch (error) {
                console.error('Error saving message:', error);
            }
        });

        socket.on('disconnect', () => {
            socket.leave(`user_${currentUserId}`);
            console.log(`User ${currentUserId} disconnected and left room user_${currentUserId}`);
        });
    });
}

function getChatRoomId(userId1: bigint, userId2: bigint): string {
    return `chat_${userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`}`;
}
