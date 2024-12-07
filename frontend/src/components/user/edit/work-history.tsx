import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

interface WorkHistoryEditProps {
    currentWorkHistory: string
    onSave: (workHistory: string) => void
}

export function WorkHistoryEdit({ currentWorkHistory, onSave }: WorkHistoryEditProps) {
    const [workHistory, setWorkHistory] = useState(currentWorkHistory)

    const handleSave = () => {
        onSave(workHistory)
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">Edit Work History</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Work History</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="work-history">Work History</Label>
                        <Textarea
                            id="work-history"
                            value={workHistory}
                            onChange={(e) => setWorkHistory(e.target.value)}
                            rows={10}
                        />
                    </div>
                </div>
                <Button onClick={handleSave}>Save changes</Button>
            </DialogContent>
        </Dialog>
    )
}

