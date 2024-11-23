import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Repeat2 } from 'lucide-react'
import { ScrollArea } from "../ui/scroll-area"
interface Post {
    id: number
    content: string
    author: string
    avatar: string
    timestamp: string
}

export function FeedCard({ posts }: { posts: Post[] }) {
    return (
        <div className="space-y-4">
            {posts.map((post) => (
                <Card key={post.id}>
                    <CardHeader>
                        <div className="flex items-center space-x-4">
                            <Avatar>
                                <AvatarImage src={post.avatar} alt={post.author} />
                                <AvatarFallback>{post.author.slice(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{post.author}</p>
                                <p className="text-sm text-gray-500">{post.timestamp}</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="flex flex-col overflow-y-auto h-[500px]">
                            <p>{post.content}</p>
                        </ScrollArea>

                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <Button variant="ghost" size="sm">
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Comment
                        </Button>
                        <Button variant="ghost" size="sm">
                            <Repeat2 className="w-4 h-4 mr-2" />
                            Repost
                        </Button>
                        <Button variant="ghost" size="sm">
                            <Heart className="w-4 h-4 mr-2" />
                            Like
                        </Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
    )
}

