import { FeedCard } from '@/components/feed/feed-card'
import { FeedForm } from '@/components/feed/feed-form'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'

interface Post {
    id: number
    content: string
    author: string
    avatar: string
    timestamp: string
}

export const Route = createFileRoute('/_base-layout/_main-layout/feed/')({
    beforeLoad: ({ context }) => {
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
    component: Feed,
})

export default function Feed() {
    const [posts, setPosts] = useState<Post[]>([
        {
            id: 1,
            content: 'Just setting up my twttr',
            author: 'Jack Dorsey',
            avatar: '/avatars/01.png',
            timestamp: '3:50 PM · Mar 21, 2006',
        },
    ])

    const handleNewPost = (content: string) => {
        const newPost: Post = {
            id: posts.length + 1,
            content,
            author: 'Current User',
            avatar: '/avatars/02.png',
            timestamp: new Date().toLocaleString(),
        }
        setPosts([newPost, ...posts])
    }
    return (
        <>
            <FeedForm onSubmit={handleNewPost} />
            <FeedCard posts={posts} />
        </>
    )
}
