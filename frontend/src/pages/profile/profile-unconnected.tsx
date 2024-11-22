
import { useState } from 'react'
import { ProfilePublic } from './profile-public'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function ProfileUnconnected({ profileData, currentUserId }: { profileData: any, currentUserId: string }) {
    const [isConnecting, setIsConnecting] = useState(false)

    const handleConnect = async () => {
        setIsConnecting(true)
        // Implement connection logic here
        setIsConnecting(false)
    }

    return (
        <div className="space-y-4">
            <ProfilePublic profileData={profileData} />
            <Card>
                <CardContent className="pt-6">
                    <h2 className="text-xl font-semibold mb-2">Work History</h2>
                    {profileData.workHistory.map((job: any, index: any) => (
                        <div key={index} className="mb-2">
                            <h3 className="font-medium">{job.title}</h3>
                            <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                    ))}
                </CardContent>
            </Card>
            {currentUserId !== profileData.id && (
                <Button onClick={handleConnect} disabled={isConnecting}>
                    {isConnecting ? "Connecting..." : "Connect"}
                </Button>
            )}
        </div>
    )
}

