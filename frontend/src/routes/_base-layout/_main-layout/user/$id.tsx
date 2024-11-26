import { userService } from '@/services/user.service'
import { ProfilePublic } from '../../../../components/user/profile-public'
import { ProfileOwner } from '../../../../components/user/profile-owner'
import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@/hooks/use-auth'

export const Route = createFileRoute('/_base-layout/_main-layout/user/$id')({
    loader: async ({ params }) => userService.getUserById(params.id),
    component: ProfilePage,
})
export default function ProfilePage() {
    const { isAuthenticated, user } = useAuth()
    const profileData = Route.useLoaderData()
    const { id } = Route.useParams()

    if (!isAuthenticated()) {
        return <ProfilePublic profileData={profileData} />
    }

    const currentUser = user
    const isOwner = currentUser?.userId === id

    if (isOwner) {
        return <ProfileOwner profileData={profileData} />
    }

    return (
        <ProfilePublic
            profileData={profileData}
        />
    )
}
