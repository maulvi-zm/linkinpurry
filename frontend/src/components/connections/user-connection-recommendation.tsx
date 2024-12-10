import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { GetProfileResponse } from '@/types/user.type'
import { Link } from "@tanstack/react-router"

interface UserCardProps {
    user: GetProfileResponse
    children?: React.ReactNode
}

export function UserConnectionRecommendation({ user, children }: UserCardProps) {
    return (
        <Card className='mb-2'>
            <CardContent className="p-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Avatar className="w-10 h-10">
                            <AvatarImage src={user.profile_photo} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <Link to={'/user/$id'} params={{ id: user.id }}>
                                <h2 className="text-xl font-semibold hover:underline">{user.name}</h2>
                            </Link>
                            <p className="text-sm text-gray-600 mt-1">
                                {(user.work_history && user.work_history.length > 100)
                                    ? `${user.work_history.substring(0, 100)}...`
                                    : user.work_history}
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
