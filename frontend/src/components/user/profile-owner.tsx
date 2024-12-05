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
import { getRouteApi, Link } from '@tanstack/react-router'
import { userService } from '@/services/user.service'
import { useToast } from '@/hooks/use-toast'
import { Post } from '@/types/feed.type'
import { api } from '@/lib/axios'
import { FeedCard } from '../feed/feed-card'

export function ProfileOwner({ profileData }: { profileData: GetProfileResponse }) {
    const routeApi = getRouteApi('/_base-layout/_main-layout/user/$id')
    const { id } = routeApi.useParams()

    const [posts, setPosts] = useState<Post[]>(profileData.relevant_posts || [])
    const [editingPostId, setEditingPostId] = useState<string | null>(null)
    const [editingContent, setEditingContent] = useState<string>('')
    const { toast } = useToast()
    const { user, isAuthenticated } = useAuth()
    const activeId = user?.userId
    const [profile, setProfile] = useState(profileData)

    const handleEditPost = (post: Post) => {
        try {
            if (post.creatorId === user?.userId) {
                console.log('Edit post:', post.id)
                setEditingPostId(post.id);
                setEditingContent(post.content);
            } else {
                throw new Error("You can't edit other user's post");
            }
        } catch (error) {
            console.error('Failed to edit post', error);
            window.alert((error as Error).message);
        }
    }

    const handleSaveEdit = async (postId: string) => {
        try {
            const response = await api.put(`/feed/${postId}`, { content: editingContent });
            if (response.data.success) {
                setPosts(posts.map(post => post.id === postId ? { ...post, content: editingContent } : post));
                setEditingPostId(null);
                setEditingContent('');
            }
        } catch (error) {
            console.error('Failed to save edited post', error);
        }
    }

    const handleDeletePost = (pos: Post) => {
        try {
            if (pos.creatorId === user?.userId) {
                console.log('Delete post:', pos.id)
                setPosts(posts.filter(post => post.id !== pos.id))
            } else {
                throw new Error("You can't delete other user's post");
            }
        } catch (error) {
            console.error('Failed to delete post', error);
            window.alert((error as Error).message);
        }
    }
    const handleNamePhotoChange = async (name: string, photo: File) => {
        try {
            const result = await userService.updateProfileGeneral(id, photo, name)
            setProfile(prev => ({ ...prev, name, avatarUrl: result.profile_photo }))

            toast({
                title: 'Success',
                description: 'Profie updated successfully'
            })
        } catch (error) {
            toast({
                title: 'Failed to update profile',
                description: (error as Error).message,
                variant: 'destructive',
            })
        }
    }

    const handleWorkHistoryChange = async (workHistory: string) => {
        try {
            const result = await userService.updateWorkHistory(id, workHistory)
            setProfile(prev => ({ ...prev, work_history: result.work_history }))
            toast({
                title: 'Success',
                description: 'Work history updated successfully'
            })
        } catch (error) {
            toast({
                title: 'Failed to update work history',
                description: (error as Error).message,
                variant: 'destructive',
            })
        }
    }

    const handleAddSkill = async (skill: string) => {
        try {
            const result = await userService.updateSkills(id, skill)
            setProfile(prev => ({ ...prev, skills: result.skills }))
            toast({
                title: 'Success',
                description: 'Skills updated successfully'
            })
        } catch (error) {
            toast({
                title: 'Failed to update skills',
                description: (error as Error).message,
                variant: 'destructive',
            })
        }
    }

    return (
        <>
            <div className="gap-8 flex flex-col w-full lg:flex-row">
                <Card className="w-full lg:basis-1/2 mx-auto">
                    <CardContent className="flex flex-col items-center gap-4 p-4">
                        <Avatar className="w-20 h-20">
                            <AvatarImage src={profile.profile_photo} alt={profile.name} />
                            <AvatarFallback>{profile.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="space-y-1 text-center">
                            <h2 className="text-xl font-bold">{profile.name}</h2>
                            <p className="text-muted-foreground">@{profile.username}</p>
                        </div>
                        <div className="flex items-center justify-evenly w-full text-center">
                            <div>
                                <div className="text-lg font-bold">184</div>
                                <div className="text-xs text-muted-foreground">Posts</div>
                            </div>
                            <div>
                                <div className="text-lg font-bold">{profile.connection_count}</div>
                                <div className="text-xs text-muted-foreground">
                                    <Link to={'/user/$id/connection'} className='hover:underline' params={{ id: id }}>
                                        Connections
                                    </Link>
                                </div>

                            </div>
                            {(isAuthenticated() && id !== activeId && !profile.is_connected) && (
                                <TooltipProvider delayDuration={0}>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <UserPlus className="h-full cursor-pointer" size={32} />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            Connect
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            )}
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
                                <SkillAdd onAdd={handleAddSkill} value={profile.skills} />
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
            <div>
                <FeedCard
                    posts={posts}
                    onEdit={handleEditPost}
                    onDelete={handleDeletePost}
                    editingPostId={editingPostId}
                    editingContent={editingContent}
                    setEditingContent={setEditingContent}
                    handleSaveEdit={handleSaveEdit}
                />
            </div>
        </>
    )
}
