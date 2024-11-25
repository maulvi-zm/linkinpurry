import { SearchBar } from '@/components/utils/search-bar'
import { UserCard } from '@/components/user/user-card'
import { ConnectionButton } from '@/components/connections/connection-button'
import { useAuth } from '@/hooks/use-auth'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'

// This is a mock function. Replace with actual data fetching logic.
function getUsers() {
    return [
        {
            id: 1,
            name: 'John Doe',
            image: '/placeholder.svg?height=100&width=100',
            description: 'Software Engineer passionate about web development...',
            isConnected: false,
        },
        {
            id: 2,
            name: 'Jane Smith',
            image: '/placeholder.svg?height=100&width=100',
            description: 'UX Designer with a keen eye for detail...',
            isConnected: true,
        },
    ]
}

export const Route = createFileRoute('/_base-layout/_main-layout/user/')({
    component: UserListPage,
})

function UserListPage() {
    const users = getUsers()
    const navigation = useNavigate()
    const { isAuthenticated } = useAuth()

    return (
        <div className="container mx-auto px-4 py-8">
            <SearchBar />
            <div className="grid grid-cols-1 gap-6 mt-8">
                {users.map((user) => (
                    <Link to={'/user/$id'} params={{ id: user.id }} key={user.id}>
                        <UserCard key={user.id} user={user}>
                            {isAuthenticated() && !user.isConnected && (
                                <ConnectionButton userId={user.id} />
                            )}
                        </UserCard>
                    </Link>
                ))}
            </div>
        </div>
    )
}
