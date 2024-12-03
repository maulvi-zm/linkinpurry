import { ServerType } from '@hono/node-server';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface MessagePayload {
    from_id: bigint;
    to_id: bigint;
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
            return next(new Error('Authentication error'));
        }
        next();
    });

    io.on('connection', async (socket) => {
        const currentUserId = BigInt(socket.handshake.auth.userId);

        // Join a room specific to the user
        socket.join(`user_${currentUserId}`);

        // Handle joining a specific chat
        socket.on('join_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.join(chatRoom);
        });

        // Handle leaving a chat
        socket.on('leave_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.leave(chatRoom);
        });

        // Handle sending a message
        socket.on('send_message', async (msg: MessagePayload) => {
            try {
                // Save message to database
                const savedMessage = await prisma.chat.create({
                    data: {
                        from_id: msg.from_id,
                        to_id: msg.to_id,
                        message: msg.message
                    },
                    include: {
                        from_user: {
                            select: { name: true }
                        }
                    }
                });

                // Emit to recipient's room
                const chatRoom = getChatRoomId(msg.from_id, msg.to_id);
                socket.to(chatRoom).emit('new_message', savedMessage);
            } catch (error) {
                console.error('Error saving message:', error);
            }
        });

        socket.on('disconnect', () => {
            socket.leave(`user_${currentUserId}`);
        });
    });
}

// Utility function to generate a consistent chat room ID
function getChatRoomId(userId1: bigint, userId2: bigint): string {
    return `chat_${userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`}`;
}

// API route handler for fetching messages (to be used with your Hono/Express setup)
export async function getMessages(currentUserId: bigint, recipientUserId: bigint) {
    try {
        const messages = await prisma.chat.findMany({
            where: {
                OR: [
                    {
                        from_id: currentUserId,
                        to_id: recipientUserId
                    },
                    {
                        from_id: recipientUserId,
                        to_id: currentUserId
                    }
                ]
            },
            orderBy: {
                timestamp: 'asc'
            },
            include: {
                from_user: {
                    select: { name: true }
                }
            }
        });

        return messages;
    } catch (error) {
        console.error('Error fetching messages:', error);
        throw error;
    }
}
