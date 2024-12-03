import React, { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { createFileRoute } from '@tanstack/react-router'
import { LucideArrowBigUpDash } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import axios from 'axios'

const socket = io('http://localhost:3000', {
    transports: ['websocket'],
    auth: {
        userId: localStorage.getItem('userId') // Ensure user ID is sent for authentication
    }
})

interface Message {
    from_id: bigint
    to_id: bigint
    message: string
    timestamp: Date
}

export const Route = createFileRoute('/_base-layout/_main-layout/chat/$id')({
    component: Chat,
})

export default function Chat() {
    const { user } = useAuth()
    const { id } = Route.useParams()
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const currentUserId = BigInt(user!.userId)
    const recipientUserId = BigInt(id)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        // Fetch chat history
        const fetchMessages = async () => {
            try {
                const response = await axios.get<Message[]>(`/api/messages/${id}`, {
                    params: {
                        currentUserId,
                        recipientUserId
                    }
                })
                setMessages(response.data)
                setLoading(false)
                scrollToBottom()
            } catch (error) {
                console.error('Error fetching messages:', error)
                setLoading(false)
            }
        }

        fetchMessages()

        socket.on('new_message', (msg: Message) => {
            if ((msg.from_id === currentUserId && msg.to_id === recipientUserId) ||
                (msg.from_id === recipientUserId && msg.to_id === currentUserId)) {
                setMessages((prev) => [...prev, msg])
                scrollToBottom()
            }
        })

        socket.emit('join_chat', {
            currentUserId,
            recipientUserId
        })

        return () => {
            socket.off('new_message')
            socket.emit('leave_chat', {
                currentUserId,
                recipientUserId
            })
        }
    }, [id])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (input.trim() && currentUserId && recipientUserId) {
            const message: Omit<Message, 'id' | 'timestamp'> = {
                from_id: currentUserId,
                to_id: recipientUserId,
                message: input.trim()
            }

            socket.emit('send_message', message)

            setMessages((prev) => [...prev, {
                ...message,
                timestamp: new Date(),
                from_user: { name: user?.name || 'You' }
            }])

            setInput('')
        }
    }

    if (loading) return <div>Loading chat...</div>

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto">
                <div className="h-full p-4 space-y-1">
                    {messages.map((msg, index) => {
                        const isSameUserAsPrevious =
                            index > 0 && messages[index - 1].from_id === msg.from_id

                        return (
                            <div
                                key={index}
                                className={`flex flex-col ${msg.from_id === currentUserId ? 'items-end' : 'items-start'
                                    } ${isSameUserAsPrevious ? 'mt-1' : 'mt-4'}`}
                            >
                                {/* {!isSameUserAsPrevious && ( */}
                                {/*     <span className="text-sm text-gray-500 mb-1"> */}
                                {/*         {msg.from_id === currentUserId ? 'You' : msg.from_user?.name} */}
                                {/*     </span> */}
                                {/* )} */}
                                <div
                                    className={`inline-block p-2 rounded-2xl text-base ${msg.from_id === currentUserId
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

            <div className="border-t border-gray-200 bg-white">
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 p-4 max-w-6xl mx-auto"
                >
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 border border-gray-300 rounded-xl p-2 focus:outline-none focus:border-gray-500"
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
