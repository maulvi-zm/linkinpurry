import { useState, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ProfileEditNamePhotoProps {
    currentName: string
    currentPhotoUrl: string
    onSave: (name: string, photoUrl: string) => void
}

export function ProfileEditNamePhoto({ currentName, currentPhotoUrl, onSave }: ProfileEditNamePhotoProps) {
    const [name, setName] = useState(currentName)
    const [photoUrl, setPhotoUrl] = useState(currentPhotoUrl)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setSelectedFile(file)
            setPhotoUrl(URL.createObjectURL(file))
        }
    }

    const handleSave = () => {
        if (selectedFile) {
            // Here you would typically upload the file to your server or cloud storage
            // For now, we'll just pass the local object URL
            onSave(name, URL.createObjectURL(selectedFile))
        } else {
            onSave(name, photoUrl)
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">Edit Profile</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="flex items-center gap-4">
                        <Avatar className="w-20 h-20">
                            <AvatarImage src={photoUrl} alt={name} />
                            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="picture">Profile Picture</Label>
                            <input
                                type="file"
                                id="picture"
                                ref={fileInputRef}
                                onChange={handleFileSelect}
                                className="hidden"
                                accept="image/*"
                            />
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                Choose File
                            </Button>
                            {selectedFile && <p className="text-sm">{selectedFile.name}</p>}
                        </div>
                    </div>
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                </div>
                <Button onClick={handleSave}>Save changes</Button>
            </DialogContent>
        </Dialog>
    )
}



