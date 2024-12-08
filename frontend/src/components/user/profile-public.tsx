import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GetProfileResponse } from '@/types/user.type'
import { useAuth } from '@/hooks/use-auth'
import { getRouteApi, Link } from "@tanstack/react-router"
import { ConnectionButton } from "../connections/connection-button"
import { Post } from "@/types/feed.type"
import { FeedCard } from "../feed/feed-card"
import { DeleteConnectionButton } from "../connections/delete-connection-button"

export function ProfilePublic({ profileData }: { profileData: GetProfileResponse }) {
    const { isAuthenticated } = useAuth()
    const routeApi = getRouteApi('/_base-layout/_main-layout/user/$id')
    const { id } = routeApi.useParams()

    const posts: Post[] = (profileData.relevant_posts || [])

    return (
        <>
            <div className="gap-8 flex flex-col w-full lg:flex-row">
                <Card className="w-full lg:basis-1/2 mx-auto">
                    <CardContent className="flex flex-col items-center gap-4 p-4">
                        <Avatar className="w-20 h-20">
                            <AvatarImage src={profileData.profile_photo} alt={profileData.name} />
                            <AvatarFallback>{profileData.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1 text-center">
                            <h2 className="text-xl font-bold">{profileData.name}</h2>
                            <p className="text-muted-foreground">@{profileData.username}</p>
                        </div>
                        <div className="flex items-center justify-between w-full text-center">
                            <div>
                                <div className="text-lg font-bold">184</div>
                                <div className="text-xs text-muted-foreground">Posts</div>
                            </div>
                            <div>
                                <div className="text-lg font-bold">{profileData.connection_count}</div>
                                <div className="text-xs text-muted-foreground">
                                    <Link className="hover:underline" to={'/user/$id/connection'} params={{ id: id }}>
                                        Connections
                                    </Link>
                                </div>
                            </div>
                            {(isAuthenticated && !profileData.is_connected) && (
                                <ConnectionButton userId={id} />
                            )}
                            {(isAuthenticated && profileData.is_connected) && (
                                <DeleteConnectionButton userId={id} />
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

                    {profileData.skills && (
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="font-bold text-xl">Skills</CardTitle>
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
                    )}
                </div>
            </div>
            {(isAuthenticated && profileData.is_connected) && (
                <div className="mt-8 space-y-4">
                    <p className='text-xl font-bold'>Posts</p>
                    <FeedCard
                        posts={posts}
                    />
                </div>
            )}
        </>
    )
}

