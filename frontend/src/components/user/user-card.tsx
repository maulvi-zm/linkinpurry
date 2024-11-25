import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'

interface User {
    id: number
    name: string
    image: string
    description: string
    isConnected: boolean
}

interface UserCardProps {
    user: User
    children?: React.ReactNode
}

export function UserCard({ user, children }: UserCardProps) {
    return (
        <Card>
            <CardContent className="p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Avatar className="w-20 h-20">
                            <AvatarImage src={user.image} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-xl font-semibold">{user.name}</h2>
                            <p className="text-sm text-gray-600 mt-1">
                                {user.description.length > 100
                                    ? `${user.description.substring(0, 100)}...`
                                    : user.description}
                            </p>
                        </div>
                    </div>
                    <div className="flex-shrink-0">
                        {children}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

