import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { formatDistanceToNow } from 'date-fns'
import { MoreVertical, Edit, Trash2 } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"

interface Post {
    id: string
    content: string
    creatorName: string
    creatorPhoto?: string
    createdAt: string
}

interface FeedCardProps {
    posts: Post[]
    isLoading?: boolean
    hasMore?: boolean
    onEdit?: (post: Post) => void
    onDelete?: (postId: string) => void
}

export function FeedCard({
    posts,
    isLoading = false,
    hasMore = true,
    onEdit,
    onDelete
}: FeedCardProps) {
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
    }

    if (posts.length === 0 && !isLoading) {
        return (
            <div className="text-center text-gray-500 py-4">
                No posts yet. Start posting!
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {posts.map((post) => (
                <Card key={post.id} className="w-full">
                    <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                            {/* Avatar */}
                            <Avatar className="h-10 w-10">
                                <AvatarImage
                                    src={post.creatorPhoto}
                                    alt={post.creatorName}
                                />
                                <AvatarFallback>
                                    {getInitials(post.creatorName)}
                                </AvatarFallback>
                            </Avatar>

                            {/* Post Content */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-semibold">
                                            {post.creatorName}
                                        </span>
                                        <span className="text-gray-500 text-sm">
                                            · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                                        </span>
                                    </div>

                                    {/* Post Actions Dropdown */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger className="focus:outline-none">
                                            <MoreVertical className="h-4 w-4 text-gray-500 hover:text-gray-700" />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            {onEdit && (
                                                <DropdownMenuItem
                                                    onSelect={() => onEdit(post)}
                                                    className="cursor-pointer"
                                                >
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                            )}
                                            {onDelete && (
                                                <DropdownMenuItem
                                                    onSelect={() => onDelete(post.id)}
                                                    className="cursor-pointer text-red-500"
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            )}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                {/* Post Text */}
                                <p className="mt-2">
                                    {post.content}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}

            {/* Loading State */}
            {isLoading && (
                <div className="text-center text-gray-500 py-4">
                    Loading more posts...
                </div>
            )}

            {/* No More Posts */}
            {!isLoading && !hasMore && posts.length > 0 && (
                <div className="text-center text-gray-500 py-4">
                    No more posts to show
                </div>
            )}
        </div>
    )
}
