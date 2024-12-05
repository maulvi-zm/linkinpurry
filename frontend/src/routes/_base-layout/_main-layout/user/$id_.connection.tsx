import { UserCard } from '@/components/user/user-card'
import { useAuth } from '@/hooks/use-auth'
import { createFileRoute, Link } from '@tanstack/react-router'
import { GetProfileResponse } from '@/types/user.type'
import { connectionService } from '@/services/connection.service'
import { ConnectionButton } from '@/components/connections/connection-button'
import { DeleteConnectionButton } from '@/components/connections/delete-connection-button'

export const Route = createFileRoute(
    '/_base-layout/_main-layout/user/$id_/connection',
)({
    loader: async ({ params }) =>
        await connectionService.getAllConnections(params.id),
    component: ConnectionListPage,
})

function ConnectionListPage() {
    const users: GetProfileResponse[] = Route.useLoaderData()
    console.log('user', users)
    const { isAuthenticated } = useAuth()

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between">User</div>
            <div className="grid grid-cols-1 gap-6 mt-8">
                {users.map((user) => (
                    <Link to={'/user/$id'} params={{ id: user.id }} key={user.id}>
                        <UserCard key={user.id} user={user}>
                            {isAuthenticated() && !user.is_connected && (
                                <ConnectionButton userId={user.id} />
                            )}
                            {(isAuthenticated() && user.is_connected) && (
                                <DeleteConnectionButton userId={user.id} />
                            )}
                        </UserCard>
                    </Link>
                ))}
            </div>
        </div>
    )
}
