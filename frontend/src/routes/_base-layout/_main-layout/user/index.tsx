import { getCurrentUser, getProfileData } from '@/services/user.service'
import { ProfilePublic } from '../../../../components/user/profile-public'
import { ProfileUnconnected } from '../../../../components/user/profile-unconnected'
import { ProfileConnected } from '../../../../components/user/profile-connected'
import { ProfileOwner } from '../../../../components/user/profile-owner'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_base-layout/_main-layout/user/')({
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
