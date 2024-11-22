import { useState } from 'react'
import { ProfileConnected } from './profile-connected'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function ProfileOwner({ profileData }: { profileData: any }) {
    const [isEditing, setIsEditing] = useState(false)
    const [editedData, setEditedData] = useState(profileData)

    const handleEdit = () => {
        setIsEditing(true)
    }

    const handleSave = async () => {
        // Implement save logic here
        setIsEditing(false)
    }

    const handleChange = (e: any) => {
        const { name, value } = e.target
        setEditedData((prev: any) => ({ ...prev, [name]: value }))
    }

    if (isEditing) {
        return (
            <Card className="w-full max-w-3xl mx-auto">
                <CardContent className="space-y-4 pt-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" value={editedData.name} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" value={editedData.email} onChange={handleChange} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" name="description" value={editedData.shortDescription} onChange={handleChange} />
                    </div>
                    <Button onClick={handleSave}>Save Changes</Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-4">
            <ProfileConnected profileData={profileData} currentUserId={profileData.id} />
            <Button onClick={handleEdit}>Edit Profile</Button>
        </div>
    )
}

