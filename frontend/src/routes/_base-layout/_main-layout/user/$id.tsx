import { userService } from '@/services/user.service'
import { ProfilePublic } from '../../../../components/user/profile-public'
import { ProfileUnconnected } from '../../../../components/user/profile-unconnected'

import { ProfileConnected } from '../../../../components/user/profile-connected'
import { ProfileOwner } from '../../../../components/user/profile-owner'
import { createFileRoute } from '@tanstack/react-router'
import { authService } from '@/services/auth.service'
import { useAuth } from '@/hooks/use-auth'

export const Route = createFileRoute('/_base-layout/_main-layout/user/$id')({
    loader: async ({ params }) => userService.getUserById(params.id)
    ,
    component: ProfilePage,
})
export default function ProfilePage() {
    const { isAuthenticated } = useAuth()
    const profileData = Route.useLoaderData()

    return <ProfileOwner profileData={profileData} />

    if (!isAuthenticated()) {
        return <ProfilePublic profileData={profileData} />
    }

    const currentUser = authService.getSelf()
    const isOwner = currentUser?.userId === profileData.id
    const isConnected = currentUser?.connections.includes(profileData.id)

    if (isOwner) {
        return <ProfileOwner profileData={profileData} />
    } else if (isConnected) {
        return (
            <ProfileConnected
                profileData={profileData}
                currentUserId={currentUser?.id}
            />
        )
    } else if (currentUser) {
        return (
            <ProfileUnconnected
                profileData={profileData}
                currentUserId={currentUser.id}
            />
        )
    }
}
