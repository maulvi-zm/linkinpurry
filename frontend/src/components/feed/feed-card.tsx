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
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Post } from "@/types/feed.type"
import { useAuth } from "@/hooks/use-auth"

interface FeedCardProps {
    posts: Post[]
    isLoading?: boolean
    hasMore?: boolean
    onEdit?: (post: Post) => void;
    onDelete?: (post: Post) => void;
    editingPostId?: string | null;
    editingContent?: string;
    setEditingContent?: (content: string) => void;
    handleSaveEdit?: (postId: string) => void;
}

export function FeedCard({
    posts,
    isLoading = false,
    hasMore = false,
    onEdit,
    onDelete,
    editingPostId,
    editingContent,
    setEditingContent,
    handleSaveEdit
}: FeedCardProps) {
    const { user } = useAuth()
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
            {posts.map((post, idx) => (
                <Card key={idx} className="w-full">
                    <CardContent className="p-4">
                        <div className="flex items-start space-x-4">
                            <Avatar className="h-10 w-10">
                                <AvatarImage
                                    src={post.creatorPhoto}
                                    alt={post.creatorName}
                                />
                                <AvatarFallback>
                                    {getInitials(post.creatorName)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    {onEdit && onDelete && post.creatorId === user?.userId && (
                                        <>
                                            <div className="flex items-center space-x-2">
                                                <span className="font-semibold">
                                                    {post.creatorName}
                                                </span>
                                                <span className="text-gray-500 text-sm">
                                                    · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                                                </span>
                                            </div>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger className="focus:outline-none">
                                                    <MoreVertical className="h-4 w-4 text-gray-500 hover:text-gray-700" />
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem
                                                        onSelect={() => onEdit(post)}
                                                        className="cursor-pointer"
                                                    >
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onSelect={() => onDelete(post)}
                                                        className="cursor-pointer text-red-500"
                                                    >
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </>
                                    )}
                                </div>
                                {editingPostId === post.id && handleSaveEdit && setEditingContent ? (
                                    <div className="mt-2 space-y-4">
                                        <Textarea
                                            value={editingContent}
                                            onChange={(e) => setEditingContent(e.target.value)}
                                            className="w-full p-2 border rounded"
                                        />
                                        <Button
                                            onClick={() => handleSaveEdit(post.id)}
                                        >
                                            Save
                                        </Button>
                                    </div>
                                ) : (
                                    <p className="mt-2">
                                        {post.content}
                                    </p>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
            {isLoading && (
                <div className="text-center text-gray-500 py-4">
                    Loading more posts...
                </div>
            )}
            {!isLoading && !hasMore && posts.length > 0 && (
                <div className="text-center text-gray-500 py-4">
                    No more posts to show
                </div>
            )}
        </div>
    );
}
