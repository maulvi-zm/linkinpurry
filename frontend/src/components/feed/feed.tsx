import React, { useState } from 'react';
import { FeedForm } from '@/components/feed/feed-form';
import { FeedCard } from '@/components/feed/feed-card';

interface Post {
    id: string;
    content: string;
    creatorName: string;
    creatorPhoto?: string;
    createdAt: string;
}

export default function Feed() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const handleNewPost = (content: string) => {
        const newPost: Post = {
            id: String(posts.length + 1),
            content,
            creatorName: 'Current User', // Replace with actual user name
            createdAt: new Date().toISOString(),
        };
        setPosts([newPost, ...posts]);
        console.log('New post added:', newPost);
        console.log('Updated posts:', [newPost, ...posts]);
    };

    const handleEditPost = (post: Post) => {
        console.log('Edit post:', post);
        //div nya dirubah menjadi form yang bisa diedit oleh user
        setPosts(posts.map(p => p.id === post.id ? post : p))
    };

    const handleDeletePost = (postId: string) => {
        console.log('Delete post:', postId);
        setPosts(posts.filter(post => post.id !== postId));
        // menghilangkan tampilan div yang ada di frontend
        
    };

    return (
        <FeedForm onSubmit={handleNewPost} />
        <FeedCard
            posts={posts}
            isLoading={isLoading}
            hasMore={hasMore}
            onEdit={(post) => console.log('Edit post:', post)}
            onDelete={(postId) => {
                console.log('Delete post:', postId);
                setPosts(posts.filter(post => post.id !== postId));
            }}
        />
        {isLoading && <div>Loading more...</div>}
        {!hasMore && <div>No more posts</div>}
    );
}