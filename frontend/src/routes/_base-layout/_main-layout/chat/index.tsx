import React, { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { createFileRoute, useParams } from '@tanstack/react-router'
import { LucideArrowBigUpDash } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import axios from 'axios'

const socket = io('http://localhost:3000', {
    transports: ['websocket'],
})

interface Message {
    user: string
    content: string
    timestamp: number
}

export const Route = createFileRoute('/_base-layout/_main-layout/chat/')({
     component: Chat,
})

export default function Chat() {
    const { user } = useAuth()
    const { userId } = useParams<{ userId: string }>()
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        axios
        .get(`/api/messages/${userId}`)
        .then((response) => {
            setMessages(response.data)
            setLoading(false)
            scrollToBottom()
        })
        .catch((error) => {
            console.error('Error fetching messages:', error)
            setLoading(false)
        })

        socket.on('private_message', (msg: Message) => {
        setMessages((prev) => [...prev, { ...msg, timestamp: Date.now() }])
        scrollToBottom()
        })

        return () => {
        socket.off('private_message')
        }
    }, [userId])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (input.trim() && user?.name) {
        const message = {
            user: user.name,
            content: input.trim(),
            timestamp: Date.now(),
        }

        socket.emit('private_message', { ...message, to: userId })
        setMessages((prev) => [...prev, message]) // Optimistic update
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
                index > 0 && messages[index - 1].user === msg.user

                return (
                <div
                    key={index}
                    className={`flex flex-col ${
                    msg.user === user?.name ? 'items-end' : 'items-start'
                    } ${isSameUserAsPrevious ? 'mt-1' : 'mt-4'}`}
                >
                    {!isSameUserAsPrevious && (
                    <span className="text-sm text-gray-500 mb-1">{msg.user}</span>
                    )}
                    <div
                    className={`inline-block p-2 rounded-2xl text-base ${
                        msg.user === user?.name
                        ? 'bg-[#fb6415] text-white'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                    >
                    {msg.content}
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
