import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { LucideArrowBigUpDash } from 'lucide-react'

const socket = io('http://localhost:3000')

interface Message {
    user: string
    content: string
}

export const Route = createFileRoute('/_base-layout/_main-layout/chat/')({
    beforeLoad: ({ context }) => {
        context.auth.updateAuthStatus()
        const isAuthenticated = context.auth.isAuthenticated();
        if (!isAuthenticated) {
            throw redirect({
                to: '/login',
                search: {
                    redirect: location.href
                }
            }
            )
        }
    },
    component: Chat,
})

export default function Chat() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')

    useEffect(() => {
        socket.on('connect', () => {
            console.log('Connected to Socket.IO server')
        })

        socket.on('chat message', (msg: Message) => {
            setMessages((prevMessages) => [...prevMessages, msg])
        })

        socket.on('disconnect', () => {
            console.log('Disconnected from Socket.IO server')
        })

        socket.on('connect_error', (err) => {
            console.error('Connection error:', err)
        })

        return () => {
            socket.off('connect')
            socket.off('chat message')
            socket.off('disconnect')
            socket.off('connect_error')
        }
    }, [])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (input.trim()) {
            socket.emit('chat message', { user: 'User', content: input })
            setInput('')
        }
    }

    return (
    <div className="h-[calc(100vh-100px)] flex flex-col">
        <div className="flex-1 min-h-0">
            <div className="h-full p-4 space-y-2">
            {messages.map((msg, index) => (
                <li key={index} className="break-words list-none">
                <span className="font-semibold">{msg.user}:</span> {msg.content}
                </li>
            ))}
            </div>
        </div>

        <div className="border-t border-gray-200 bg-white mt-auto">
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
                className="bg-[#fb6415] text-white rounded-2xl p-2 flex items-center justify-center hover:bg-[#e55b14]"
            >
                <LucideArrowBigUpDash />
            </button>
            </form>
        </div>
    </div>
    )
}