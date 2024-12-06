import { redirect, useNavigate } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import { chatService } from '@/services/chat.service'
import { Chat } from '@/types/chat.type'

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
        return await chatService.getAllChat()

    }, component: ChatList,
})

export default function ChatList() {
    const chats: Chat[] = Route.useLoaderData()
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
                        key={chat.userId}
                        className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-900"
                        onClick={() => handleChatClick(chat.userId)}
                    >
                        <div>
                            <h2 className="text-lg font-semibold">{chat.userName}</h2>
                            <p className="text-sm text-gray-500">{chat.lastMessage}</p>
                        </div>

                        {chat.timestamp &&
                            <span className="text-xs text-gray-400">
                                {new Date(chat.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>

                        }
                    </li>
                ))}
            </ul>
        </div>
    )
}
