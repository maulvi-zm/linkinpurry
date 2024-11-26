import { SearchBar } from '@/components/utils/search-bar'
import { UserCard } from '@/components/user/user-card'
import { ConnectionButton } from '@/components/connections/connection-button'
import { useAuth } from '@/hooks/use-auth'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { userService } from '@/services/user.service'
import { GetProfileResponse } from '@/types/user.type'


export const Route = createFileRoute('/_base-layout/_main-layout/user/')({
    loader: async () => userService.getUsers(),
    component: UserListPage,
})

function UserListPage() {
    const users: GetProfileResponse[] = Route.useLoaderData()
    const { isAuthenticated } = useAuth()

    return (
        <div className="container mx-auto px-4 py-8">
            <SearchBar />
            <div className="grid grid-cols-1 gap-6 mt-8">
                {users.map((user) => (
                    <Link to={'/user/$id'} params={{ id: user.id }} key={user.id}>
                        <UserCard key={user.id} user={user}>
                            {/* {isAuthenticated() && !user.isConnected && ( */}
                            {/*     <ConnectionButton userId={user.id} /> */}
                            {/* )} */}
                        </UserCard>
                    </Link>
                ))}
            </div>
        </div>
    )
}
