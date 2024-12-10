import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { LucideArrowBigUpDash, LucideArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Message, MessageResponse } from '@/types/chat.type';
import { chatService } from '@/services/chat.service';
import { userService } from '@/services/user.service';
import { IconLink } from "../../../../components/utils/link-icon";
import { useIsMobile } from '@/hooks/use-mobile';

export const Route = createFileRoute('/_base-layout/_main-layout/chat/$id')({
    beforeLoad: async ({ context }) => {
        const isAuthenticated = context.auth.isAuthenticated;
        if (!isAuthenticated) {
            throw redirect({
                to: '/login',
                search: {
                    redirect: location.href
                }
            });
        }
    },
    component: Chat,
});

export default function Chat() {
    const { user } = useAuth();
    const [isTyping, setIsTyping] = useState(false);
    const [receiverName, setReceiverName] = useState("");
    const typingTimeoutRef = useRef<NodeJS.Timeout>();
    const isMobile = useIsMobile();

    if (!user || !user.userId) {
        throw new Error('User is not defined');
    }

    const socket = io('https://mellow-learning-production.up.railway.app', {
        transports: ['websocket'],
        auth: {
            userId: user.userId
        }
    });

    const { id } = Route.useParams();
    const [messages, setMessages] = useState<MessageResponse[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [recipientIsTyping, setRecipientIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const currentUserId = BigInt(user!.userId);
    const recipientUserId = BigInt(id);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'auto'
        });
    };

    const handleTyping = () => {
        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing_start', {
                from_id: currentUserId.toString(),
                to_id: recipientUserId.toString()
            });
        }

        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Set new timeout
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit('typing_stop', {
                from_id: currentUserId.toString(),
                to_id: recipientUserId.toString()
            });
        }, 2000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && currentUserId && recipientUserId) {
            // Clear typing indicator when sending message
            if (isTyping) {
                setIsTyping(false);
                if (typingTimeoutRef.current) {
                    clearTimeout(typingTimeoutRef.current);
                }
            }

            const message: Omit<Message, 'id' | 'timestamp'> = {
                from_id: currentUserId.toString(),
                to_id: recipientUserId.toString(),
                message: input.trim()
            };

            socket.emit('send_message', message);

            setMessages((prev) => [
                ...prev,
                {
                    user: 'You',
                    message: input.trim(),
                    timestamp: new Date().toISOString(),
                    to_id: recipientUserId.toString(),
                    from_id: currentUserId.toString(),
                }
            ]);

            setInput('');
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [messages, userInfo] = await Promise.all([
                    chatService.getMessageHistory(id),
                    userService.getUserById(id)
                ]);
                setMessages(messages);
                setReceiverName(userInfo.name);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching data:', error);
                setLoading(false);
            }
        };

        fetchData();

        socket.on('new_message', (msg: MessageResponse) => {
            if (msg.from_id === recipientUserId.toString()) {
                setMessages((prev) => [...prev, msg]);
                setRecipientIsTyping(false);
            }
        });

        socket.on('typing_start', (data) => {
            if (data.from_id === recipientUserId.toString()) {
                setRecipientIsTyping(true);
            }
        });

        socket.on('typing_stop', (data) => {
            if (data.from_id === recipientUserId.toString()) {
                setRecipientIsTyping(false);
            }
        });

        socket.emit('join_chat', {
            currentUserId: currentUserId.toString(),
            recipientUserId: recipientUserId.toString()
        });

        return () => {
            socket.off('new_message');
            socket.off('typing_start');
            socket.off('typing_stop');
            socket.emit('leave_chat', {
                currentUserId: currentUserId.toString(),
                recipientUserId: recipientUserId.toString()
            });
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, [id]);

    useEffect(() => {
        if (messages && messages.length > 0) {
            scrollToBottom();
        }
    }, [messages, recipientIsTyping]);

    if (loading) return <div>Loading chat...</div>;

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className='mb-4 flex items-center align-middle'>
                <div className='flex gap-4 items-center'>
                    <IconLink icon={<LucideArrowLeft className="" />} to="/chat" />
                    <span>{receiverName}</span>
                </div>
            </div>
            <div className="flex-1 min-h-0 overflow-y-scroll">
                <div className="h-full p-4 space-y-1">
                    {messages.map((msg, index) => {
                        const isSameUserAsPrevious =
                            index > 0 && messages[index - 1].user === msg.user;

                        return (
                            <div
                                key={index}
                                className={`flex flex-col ${msg.user === 'You' ? 'items-end' : 'items-start'
                                    } ${isSameUserAsPrevious ? 'mt-1' : 'mt-4'}`}
                            >
                                {!isSameUserAsPrevious && (
                                    <span className="text-sm text-gray-500 mb-1">
                                        {msg.user === 'You' ? 'You' : receiverName}
                                    </span>
                                )}
                                <div className="flex items-center">
                                    {msg.user === 'You' && (
                                        <span className="text-xs text-gray-400 mr-1 mt-4">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                    <div
                                        className={`block p-2 rounded-2xl text-base ${msg.user === 'You'
                                            ? 'bg-[#fb6415] text-white'
                                            : 'bg-gray-200 text-gray-800'
                                            }`}
                                        style={{
                                            maxWidth: isMobile ? '30ch' : '50ch',
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word',
                                        }}
                                    >
                                        {msg.message}
                                    </div>
                                    {msg.user !== 'You' && (
                                        <span className="text-xs text-gray-400 ml-1 mt-4">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {recipientIsTyping && (
                        <div className="flex items-center justify-start mb-4">
                            <div className="bg-gray-200 rounded-2xl px-2 py-2 mb-1 shadow-md flex items-center">
                                <div className="flex space-x-[6px]">
                                    <div
                                        className="w-2 h-2 bg-gray-200 rounded-full animate-bounce"
                                        style={{
                                            animationDelay: '0ms',
                                            backgroundColor: 'rgba(128, 128, 128, 0.3)'
                                        }}
                                    ></div>
                                    <div
                                        className="w-2 h-2 bg-gray-200 rounded-full animate-bounce"
                                        style={{
                                            animationDelay: '150ms',
                                            backgroundColor: 'rgba(128, 128, 128, 0.6)'
                                        }}
                                    ></div>
                                    <div
                                        className="w-2 h-2 bg-gray-200 rounded-full animate-bounce"
                                        style={{
                                            animationDelay: '300ms',
                                            backgroundColor: 'rgba(128, 128, 128, 0.9)'
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <div className="rounded-full">
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 p-4 max-w-6xl mx-auto"
                >
                    <textarea
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value);
                            handleTyping();
                        }}
                        placeholder="Type a message..."
                        rows={1}
                        className="flex-grow border dark:bg-black border-gray-300 rounded-xl p-2 focus:outline-none focus:border-gray-500 resize-none overflow-y-auto"
                        style={{
                            maxHeight: '150px',
                        }}
                        onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = 'auto';
                            target.style.height = `${target.scrollHeight}px`;
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <button
                        type="submit"
                        className="bg-[#fb6415] text-white rounded-2xl p-2 flex items-center justify-center hover:bg-[#e55b14] disabled:opacity-50"
                        disabled={!input.trim()}
                    >
                        <LucideArrowBigUpDash />
                    </button>
                </form>
            </div>
        </div>
    );
}
