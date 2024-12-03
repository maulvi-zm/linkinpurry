import React, { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function FeedForm({ onSubmit }: { onSubmit: (content: string) => void }) {
    const [content, setContent] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (content.trim()) {
            onSubmit(content)
            setContent('')
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 mb-4">
            <div className="flex space-x-4">
                <Avatar>
                    <AvatarImage src="/avatars/01.png" alt="@username" />
                    <AvatarFallback>UN</AvatarFallback>
                </Avatar>
                <Textarea
                    placeholder="What's happening?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="flex-grow"
                />
            </div>
            <div className="flex justify-end">
                <Button type="submit">Post</Button>
            </div>
        </form>
    )
}
