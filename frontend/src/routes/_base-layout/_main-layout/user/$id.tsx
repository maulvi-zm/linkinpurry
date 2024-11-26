import { userService } from '@/services/user.service'
import { ProfilePublic } from '../../../../components/user/profile-public'
import { ProfileOwner } from '../../../../components/user/profile-owner'
import { createFileRoute } from '@tanstack/react-router'
import { authService } from '@/services/auth.service'
import { useAuth } from '@/hooks/use-auth'

export const Route = createFileRoute('/_base-layout/_main-layout/user/$id')({
    loader: async ({ params }) => userService.getUserById(params.id),
    component: ProfilePage,
})
export default function ProfilePage() {
    const { isAuthenticated } = useAuth()
    const profileData = Route.useLoaderData()

    if (!isAuthenticated()) {
        return <ProfilePublic profileData={profileData} />
    }

    const currentUser = authService.getSelf()
    const isOwner = currentUser?.userId === profileData.id
    if (isOwner) {
        return <ProfileOwner profileData={profileData} />
    }

    return (
        <ProfilePublic
            profileData={profileData}
        />
    )
}
