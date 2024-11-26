import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { UserPlus } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import { GetProfileResponse } from '@/types/user.type'
import { useAuth } from '@/hooks/use-auth'

export function ProfilePublic({ profileData }: { profileData: GetProfileResponse }) {
    const { isAuthenticated } = useAuth()

    return (
        <div className="gap-8 flex flex-col w-full lg:flex-row">
            <Card className="w-full lg:basis-1/2 mx-auto">
                <CardContent className="flex flex-col items-center gap-4 p-4">
                    <Avatar className="w-20 h-20">
                        <AvatarImage src={profileData.profile_photo} alt={profileData.name} />
                        <AvatarFallback>{profileData.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1 text-center">
                        <h2 className="text-2xl font-bold">{profileData.name}</h2>
                        <p className="text-muted-foreground">{profileData.email}</p>
                    </div>
                    <div className="flex lg:flex-col items-center justify-center gap-12 text-center">
                        <div>
                            <div className="text-2xl font-bold">184</div>
                            <div className="text-xs text-muted-foreground">Posts</div>
                        </div>
                        <div>
                            <div className="text-2xl font-bold">{profileData.connection_count}</div>
                            <div className="text-xs text-muted-foreground">Connections</div>
                        </div>
                        {isAuthenticated() && (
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
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className='h-full w-full flex flex-col gap-4'>
                <Card className="w-full">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="font-bold text-xl">Work History</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {profileData.work_history}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle>Skills</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {profileData.skills.split(',').map((skill) => (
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

