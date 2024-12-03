import { redirect, useNavigate } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import { connectionService } from '@/services/connection.service'
import { useAuth } from '@/hooks/use-auth'
interface Chat {
    id: string
    name: string
    lastMessage: string
    timestamp: number
}

export const Route = createFileRoute('/_base-layout/_main-layout/chat/')({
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
    loader: async () => {
        const userId = JSON.parse(localStorage.getItem('authState')!).state.user.userId
        return await connectionService.getAllConnections(userId)

    }, component: ChatList,
})

export default function ChatList() {
    const chats: Chat[] = Route.useLoaderData()
    console.log(chats)
    const navigate = useNavigate()


    const handleChatClick = (userId: string) => {
        navigate({ to: `/chat/${userId}` })
    }


    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Chats</h1>
            <ul className="space-y-4">
                {chats.map((chat) => (
                    <li
                        key={chat.id}
                        className="flex items-center justify-between p-4 border rounded-lg cursor-pointer"
                        onClick={() => handleChatClick(chat.id)}
                    >
                        <div>
                            <h2 className="text-lg font-semibold">{chat.name}</h2>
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
