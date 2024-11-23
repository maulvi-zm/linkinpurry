import { getProfileData } from '@/services/profile.service'
import { getCurrentUser } from '@/services/auth.service'
import { ProfilePublic } from '../../../../components/profile/profile-public'
import { ProfileUnconnected } from '../../../../components/profile/profile-unconnected'
import { ProfileConnected } from '../../../../components/profile/profile-connected'
import { ProfileOwner } from '../../../../components/profile/profile-owner'
import { createFileRoute } from '@tanstack/react-router'

// type PageProps = {
//     params: { id: string } | undefined;
// }

export const Route = createFileRoute('/_base-layout/_main-layout/profile/')({
    component: ProfilePage,
})
export default function ProfilePage() {
    const currentUser = getCurrentUser()
    const profileData = getProfileData('e')

    const isOwner = currentUser?.id === profileData.id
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
    } else {
        return <ProfilePublic profileData={profileData} />
    }
}
