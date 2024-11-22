import { useState } from 'react'
import { ProfileUnconnected } from './profile-unconnected'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function ProfileConnected({ profileData, currentUserId }: { profileData: any, currentUserId: string }) {
    const [isDisconnecting, setIsDisconnecting] = useState(false)

    const handleDisconnect = async () => {
        setIsDisconnecting(true)
        // Implement disconnection logic here
        setIsDisconnecting(false)
    }

    return (
        <div className="space-y-4">
            <ProfileUnconnected profileData={profileData} currentUserId={currentUserId} />
            <Card>
                <CardContent className="pt-6">
                    <h2 className="text-xl font-semibold mb-2">Skills</h2>
                    <div className="flex flex-wrap gap-2">
                        {profileData.skills.map((skill: any, index: any) => (
                            <span key={index} className="bg-secondary text-secondary-foreground px-2 py-1 rounded-full text-sm">
                                {skill}
                            </span>
                        ))}
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardContent className="pt-6">
                    <h2 className="text-xl font-semibold mb-2">Recent Posts</h2>
                    {profileData.recentPosts.map((post: any, index: any) => (
                        <div key={index} className="mb-4">
                            <h3 className="font-medium">{post.title}</h3>
                            <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>
            <Button onClick={handleDisconnect} variant="outline" disabled={isDisconnecting}>
                {isDisconnecting ? "Disconnecting..." : "Disconnect"}
            </Button>
        </div>
    )
}

