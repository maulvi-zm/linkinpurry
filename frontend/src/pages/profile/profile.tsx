
import { getProfileData } from '@/services/profile.service'
import { getCurrentUser } from '@/services/auth.service'
import { ProfilePublic } from './profile-public'
import { ProfileUnconnected } from './profile-unconnected'
import { ProfileConnected } from './profile-connected'
import { ProfileOwner } from './profile-owner'

// type PageProps = {
//     params: { id: string } | undefined;
// }

export default function ProfilePage() {

    const currentUser = getCurrentUser()
    const profileData = getProfileData("e")


    const isOwner = currentUser?.id === profileData.id
    const isConnected = currentUser?.connections.includes(profileData.id)

    if (isOwner) {
        return <ProfileOwner profileData={profileData} />
    } else if (isConnected) {
        return <ProfileConnected profileData={profileData} currentUserId={currentUser?.id} />
    } else if (currentUser) {
        return <ProfileUnconnected profileData={profileData} currentUserId={currentUser.id} />
    } else {
        return <ProfilePublic profileData={profileData} />
    }
}

