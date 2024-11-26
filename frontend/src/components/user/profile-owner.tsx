import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { UserPlus } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import { ProfileEditNamePhoto } from "./edit/profile-edit"
import { WorkHistoryEdit } from "./edit/work-history"
import { SkillAdd } from "./edit/skill-add"
import { GetProfileResponse } from '@/types/user.type'
import { useAuth } from '@/hooks/use-auth'
import { getRouteApi } from '@tanstack/react-router'
import { authService } from '@/services/auth.service'
import { userService } from '@/services/user.service'
import { useToast } from '@/hooks/use-toast'

export function ProfileOwner({ profileData }: { profileData: GetProfileResponse }) {
    const routeApi = getRouteApi('/user/')
    const { toast } = useToast()
    const activeId = authService.getSelf()?.userId

    const { id } = routeApi.useParams()

    const { isAuthenticated } = useAuth()
    const [profile, setProfile] = useState(profileData)

    const handleNamePhotoChange = async (name: string, photo: File) => {
        try {

            const result = await userService.updateProfileGeneral(id, photo, name)

            setProfile(prev => ({ ...prev, name, avatarUrl: result.profile_photo }))
        } catch (error) {
            toast({
                title: 'Failed to update profile',
                variant: 'destructive',
            })
        }

        const handleWorkHistoryChange = (workHistory: string) => {
            setProfile(prev => ({ ...prev, workHistory }))
        }

        const handleAddSkill = (skill: string) => {
            setProfile(prev => ({ ...prev, skills: `${prev.skills},${skill}` }))
        }

        return (
            <div className="gap-8 flex flex-col w-full lg:flex-row">
                <Card className="w-full lg:basis-1/2 mx-auto">
                    <CardContent className="flex flex-col items-center gap-4 p-4">
                        <Avatar className="w-20 h-20">
                            <AvatarImage src={profile.profile_photo} alt={profile.name} />
                            <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1 text-center">
                            <h2 className="text-2xl font-bold">{profile.name}</h2>
                            <p className="text-muted-foreground">{profile.email}</p>
                        </div>
                        <div className="flex lg:flex-col items-center justify-center gap-12 text-center">
                            <div>
                                <div className="text-2xl font-bold">184</div>
                                <div className="text-xs text-muted-foreground">Posts</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">{profile.connection_count}</div>
                                <div className="text-xs text-muted-foreground">Connections</div>
                            </div>
                            <TooltipProvider delayDuration={0}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <UserPlus className="w-full cursor-pointer" size={32} />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        Connect
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        {(isAuthenticated() && id === activeId) && (
                            <ProfileEditNamePhoto
                                currentName={profile.name}
                                currentPhotoUrl={profile.profile_photo}
                                onSave={handleNamePhotoChange}
                            />)}
                    </CardContent>
                </Card>

                <div className='h-full w-full flex flex-col gap-4'>
                    <Card className="w-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="font-bold text-xl">Work History</CardTitle>
                            {(isAuthenticated() && id === activeId) && (
                                <WorkHistoryEdit
                                    currentWorkHistory={profile.work_history}
                                    onSave={handleWorkHistoryChange}
                                />
                            )}
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                {profile.work_history}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle>Skills</CardTitle>

                            {(isAuthenticated() && id === activeId) && (
                                <SkillAdd onAdd={handleAddSkill} />
                            )}

                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-2">
                                {profile.skills.split(',').map((skill) => (
                                    <Badge key={skill} variant="secondary" className="text-sm font-medium">
                                        {skill}
                                    </Badge>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        )
    }



