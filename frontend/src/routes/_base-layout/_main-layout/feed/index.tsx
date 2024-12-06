import { FeedCard } from '@/components/feed/feed-card'
import { FeedForm } from '@/components/feed/feed-form'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { api } from '@/lib/axios'
import { Post } from '@/types/feed.type'
import { useAuth } from '@/hooks/use-auth'

export const Route = createFileRoute('/_base-layout/_main-layout/feed/')({
    beforeLoad: async ({ context }) => {
        console.log(context.auth.isAuthenticated)
        const isAuthenticated = context.auth.isAuthenticated;
        if (!isAuthenticated) {
            throw redirect({
                to: '/login',
                search: {
                    redirect: location.href
                }
            });
        }
    },
    component: Feed,
})

export default function Feed() {
    const [posts, setPosts] = useState<Post[]>([])
    const [cursor, setCursor] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const { user } = useAuth()
    const [editingPostId, setEditingPostId] = useState<string | null>(null)
    const [editingContent, setEditingContent] = useState<string>('')

    const fetchFeeds = async (resetPosts: boolean = false) => {
        if (!hasMore && !resetPosts) return

        setIsLoading(true)
        try {
            const queryParams = new URLSearchParams()
            if (!resetPosts && cursor) {
                queryParams.append('cursor', cursor)
            }

            const response = await api.get(`/feeds?${queryParams.toString()}`)

            if (response.data.success) {
                const newPosts = response.data.data.feeds

                setPosts(prev =>
                    resetPosts
                        ? newPosts
                        : [...prev, ...newPosts]
                )

                setCursor(response.data.data.nextCursor)
                setHasMore(!!response.data.data.nextCursor)
            }
        } catch (error) {
            console.error('Failed to fetch feeds', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchFeeds(true)
    }, [])

    const handleScroll = () => {
        const { scrollTop, clientHeight, scrollHeight } = document.documentElement;

        const nearBottom = scrollHeight - scrollTop - clientHeight;

        if (nearBottom <= 0 && !isLoading && hasMore) {
            fetchFeeds()
        }
    }

    useEffect(() => {
        window.addEventListener('scroll', handleScroll)

        return () => window.removeEventListener('scroll', handleScroll)
    }, [cursor, isLoading, hasMore])

    const handleNewPost = async (content: string) => {
        try {
            const response = await api.post('/feed', { content, creatorId: user?.userId })
            if (response.data.success) {
                fetchFeeds(true)
            }
        } catch (error) {
            console.error('Failed to create post', error)
        }
    }

    const handleEditPost = (post: Post) => {
        try {
            if (post.creatorId === user?.userId) {
                console.log('Edit post:', post.id)
                setEditingPostId(post.id);
                setEditingContent(post.content);
            } else {
                throw new Error("You can't edit other user's post");
            }
        } catch (error) {
            console.error('Failed to edit post', error);
            window.alert((error as Error).message);
        }
    }

    const handleSaveEdit = async (postId: string) => {
        try {
            const response = await api.put(`/feed/${postId}`, { content: editingContent });
            if (response.data.success) {
                setPosts(posts.map(post => post.id === postId ? { ...post, content: editingContent } : post));
                setEditingPostId(null);
                setEditingContent('');
            }
        } catch (error) {
            console.error('Failed to save edited post', error);
        }
    }

    const handleDeletePost = async (pos: Post) => {
        try {
            if (pos.creatorId === user?.userId) {
                const response = await api.delete(`/feed/${pos.id}`);
                if (response.data.success)
                    setPosts(posts.filter(post => post.id !== pos.id))
            } else {
                throw new Error("You can't delete other user's post");
            }
        } catch (error) {
            console.error('Failed to delete post', error);
            window.alert((error as Error).message);
        }
    }

    return (
        <>
            <FeedForm onSubmit={handleNewPost} />
            <FeedCard
                posts={posts}
                isLoading={isLoading}
                hasMore={hasMore}
                onEdit={handleEditPost}
                onDelete={handleDeletePost}
                editingPostId={editingPostId}
                editingContent={editingContent}
                setEditingContent={setEditingContent}
                handleSaveEdit={handleSaveEdit}
            />
            {isLoading && <div>Loading more...</div>}
        </>
    )
}
