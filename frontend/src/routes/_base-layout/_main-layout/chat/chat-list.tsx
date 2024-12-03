import React, { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import axios from 'axios'
import { createFileRoute } from '@tanstack/react-router'
interface Chat {
  userId: string
  userName: string
  lastMessage: string
  timestamp: number
}

export const Route = createFileRoute(
  '/_base-layout/_main-layout/chat/chat-list',
)({
  component: ChatList,
})

export default function ChatList() {
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    axios
    .get('/api/chats')
    .then((response) => {
        const chats = response.data.body || [];
        if (Array.isArray(chats)) {
            setChats(chats);
        } else {
            console.error('Unexpected response format:', response.data);
        }
    })
    .catch((error) => {
        setError('Error fetching chats.');
        console.error(error);
    })
    .finally(() => {
        setLoading(false);
    });
}, []);


  const handleChatClick = (userId: string) => {
    navigate(`/chat/${userId}`)
  }

  if (loading) return <div>Loading...</div>
  if (error) return <div>{error}</div>

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Chats</h1>
      <ul className="space-y-4">
        {chats.map((chat) => (
          <li
            key={chat.userId}
            className="flex items-center justify-between p-4 border rounded-lg cursor-pointer"
            onClick={() => handleChatClick(chat.userId)}
          >
            <div>
              <h2 className="text-lg font-semibold">{chat.userName}</h2>
              <p className="text-sm text-gray-500">{chat.lastMessage}</p>
            </div>
            <span className="text-xs text-gray-400">
              {new Date(chat.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
