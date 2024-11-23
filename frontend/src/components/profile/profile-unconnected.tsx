
import { ProfilePublic } from './profile-public'
import JobHistory from './job/job-history'

export function ProfileUnconnected({ profileData }: { profileData: any, currentUserId: string }) {
    return (
        <div className="space-y-4">
            <ProfilePublic profileData={profileData} />
            <JobHistory />
        </div>
    )
}

