import React, { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { LucideArrowBigUpDash } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { Message, MessageResponse } from '@/types/chat.type'
import { chatService } from '@/services/chat.service'
import { Input } from '@/components/ui/input'


export const Route = createFileRoute('/_base-layout/_main-layout/chat/$id')({
    beforeLoad: async ({ context }) => {
        context.auth.updateAuthStatus()
        const isAuthenticated = context.auth.isAuthenticated();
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
})

export default function Chat() {
    const socket = io('http://localhost:3000', {
        transports: ['websocket'],
        auth: {
            userId: JSON.parse(localStorage.getItem('authState')!)?.state.user.userId ?? ''
        }
    })

    const { user } = useAuth()
    const { id } = Route.useParams()
    const [messages, setMessages] = useState<MessageResponse[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const currentUserId = BigInt(user!.userId)
    const recipientUserId = BigInt(id)

    const scrollToBottom = () => {
        console.log('scroll')
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth'
        })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (input.trim() && currentUserId && recipientUserId) {
            const message: Omit<Message, 'id' | 'timestamp'> = {
                from_id: currentUserId.toString(),
                to_id: recipientUserId.toString(),
                message: input.trim()
            }

            socket.emit('send_message', message)

            setMessages((prev) => [
                ...prev,
                {
                    user: 'You',
                    message: input.trim(),
                    timestamp: new Date().toISOString(),
                    to_id: recipientUserId.toString(),
                    from_id: currentUserId.toString(),
                }
            ])

            setInput('')
        }
    }

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const response = await chatService.getMessageHistory(id);
                setMessages(response)
                setLoading(false)
            } catch (error) {
                console.error('Error fetching messages:', error)
                setLoading(false)
            }
        }

        fetchMessages()

        socket.on('new_message', (msg: MessageResponse) => {
            if (msg.from_id === recipientUserId.toString()) {
                setMessages((prev) => [...prev, msg])
            }
        })

        socket.emit('join_chat', {
            currentUserId: currentUserId.toString(),
            recipientUserId: recipientUserId.toString()
        })

        return () => {
            socket.off('new_message')
            socket.emit('leave_chat', {
                currentUserId: currentUserId.toString(),
                recipientUserId: recipientUserId.toString()
            })
        }
    }, [id])

    useEffect(() => {
        if (messages.length > 0) {
            scrollToBottom()
        }
    }, [messages])

    if (loading) return <div>Loading chat...</div>

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-scroll">
                <div className="h-full p-4 space-y-1">
                    {messages.map((msg, index) => {
                        const isSameUserAsPrevious =
                            index > 0 && messages[index - 1].user === msg.user

                        return (
                            <div
                                key={index}
                                className={`flex flex-col ${msg.user === 'You' ? 'items-end' : 'items-start'
                                    } ${isSameUserAsPrevious ? 'mt-1' : 'mt-4'}`}
                            >
                                {!isSameUserAsPrevious && (
                                    <span className="text-sm text-gray-500 mb-1">
                                        {msg.user === 'You' ? 'You' : msg.user}
                                    </span>
                                )}
                                <div
                                    className={`block p-2 rounded-2xl text-base ${msg.user === 'You'
                                        ? 'bg-[#fb6415] text-white'
                                        : 'bg-gray-200 text-gray-800'
                                        }`}
                                >
                                    {msg.message}
                                </div>
                                <span className="text-xs text-gray-400 mt-1">
                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                </span>
                            </div>
                        )
                    })}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <div className="rounded-full">
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 p-4 max-w-6xl mx-auto"
                >
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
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
    )
}
