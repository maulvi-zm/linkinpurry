import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SkillAddProps {
    onAdd: (skill: string) => void
}

export function SkillAdd({ onAdd }: SkillAddProps) {
    const [skill, setSkill] = useState('')

    const handleAdd = () => {
        if (skill.trim()) {
            onAdd(skill.trim())
            setSkill('')
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline">Add Skill</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Skill</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="skill">Skill</Label>
                        <Input
                            type="text"
                            id="skill"
                            value={skill}
                            onChange={(e) => setSkill(e.target.value)}
                        />
                    </div>
                </div>
                <Button onClick={handleAdd}>Add Skill</Button>
            </DialogContent>
        </Dialog>
    )
}

