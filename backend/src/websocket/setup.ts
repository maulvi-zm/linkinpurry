import { ServerType } from '@hono/node-server';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import { sendChatNotification } from '../controllers/push.controller';

const prisma = new PrismaClient();

interface MessagePayload {
    from_id: string;
    to_id: string;
    message: string;
}

interface TypingPayload {
    from_id: string;
    to_id: string;
}

// buat map antara string dengan timeout untuk track typing
const typingUsers = new Map<string, NodeJS.Timeout>();

export default function setupWebsocket(httpServer: ServerType) {
    const io = new Server(httpServer, {
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:5173'],
        },
        transports: ['websocket'],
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

        socket.join(`user_${currentUserId}`);

        socket.on('join_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.join(chatRoom);
        });

        socket.on('leave_chat', ({ currentUserId, recipientUserId }) => {
            const chatRoom = getChatRoomId(currentUserId, recipientUserId);
            socket.leave(chatRoom);
        });

        // Handle typing indicator
        socket.on('typing_start', (payload: TypingPayload) => {
            const chatRoom = getChatRoomId(BigInt(payload.from_id), BigInt(payload.to_id));
            const typingKey = `${chatRoom}_${payload.from_id}`;
            
            // Clear existing timeout if any
            if (typingUsers.has(typingKey)) {
                clearTimeout(typingUsers.get(typingKey));
            }

            // Set new timeout
            const timeout = setTimeout(() => {
                socket.to(chatRoom).emit('typing_stop', {
                    from_id: payload.from_id,
                    to_id: payload.to_id
                });
                typingUsers.delete(typingKey);
            }, 5000);

            typingUsers.set(typingKey, timeout);

            // Emit typing start event to chat room
            socket.to(chatRoom).emit('typing_start', {
                from_id: payload.from_id,
                to_id: payload.to_id
            });
        });

        // Handle manual typing stop
        socket.on('typing_stop', (payload: TypingPayload) => {
            const chatRoom = getChatRoomId(BigInt(payload.from_id), BigInt(payload.to_id));
            const typingKey = `${chatRoom}_${payload.from_id}`;

            // Clear timeout if exists
            if (typingUsers.has(typingKey)) {
                clearTimeout(typingUsers.get(typingKey));
                typingUsers.delete(typingKey);
            }

            // Emit typing stop event to chat room
            socket.to(chatRoom).emit('typing_stop', {
                from_id: payload.from_id,
                to_id: payload.to_id
            });
        });

        socket.on('send_message', async (msg: MessagePayload) => {
            try {
                // Clear typing indicator when message is sent
                const chatRoom = getChatRoomId(BigInt(msg.from_id), BigInt(msg.to_id));
                const typingKey = `${chatRoom}_${msg.from_id}`;
                
                if (typingUsers.has(typingKey)) {
                    clearTimeout(typingUsers.get(typingKey));
                    typingUsers.delete(typingKey);
                    
                    socket.to(chatRoom).emit('typing_stop', {
                        from_id: msg.from_id,
                        to_id: msg.to_id
                    });
                }

                const savedMessage = await prisma.chat.create({
                    data: {
                        from_id: BigInt(msg.from_id),
                        to_id: BigInt(msg.to_id),
                        message: msg.message
                    },
                    include: {
                        to_user: {
                            select: { full_name: true }
                        }
                    }
                });

                const serializedMessage = {
                    id: savedMessage.id.toString(),
                    message: savedMessage.message,
                    user: savedMessage.to_user.full_name,
                    timestamp: savedMessage.timestamp.toISOString(),
                    from_id: savedMessage.from_id.toString(),
                    to_id: savedMessage.to_id.toString()
                };

                sendChatNotification(BigInt(msg.from_id), BigInt(msg.to_id), msg.message);
                socket.to(chatRoom).emit('new_message', serializedMessage);
            } catch (error) {
                console.error('Error saving message:', error);
            }
        });

        socket.on('disconnect', () => {
            // Clean up any typing indicators for this user
            for (const [key, timeout] of typingUsers.entries()) {
                if (key.includes(currentUserId.toString())) {
                    clearTimeout(timeout);
                    typingUsers.delete(key);
                }
            }
            
            socket.leave(`user_${currentUserId}`);
            console.log(`User ${currentUserId} disconnected and left room user_${currentUserId}`);
        });
    });
}

function getChatRoomId(userId1: bigint, userId2: bigint): string {
    return `chat_${userId1 < userId2 ? `${userId1}_${userId2}` : `${userId2}_${userId1}`}`;
}