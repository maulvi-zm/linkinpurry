import { SearchBar } from '@/components/utils/search-bar'
import { UserCard } from '@/components/user/user-card'
import { ConnectionButton } from '@/components/connections/connection-button'
import { useAuth } from '@/hooks/use-auth'
import { createFileRoute, Link } from '@tanstack/react-router'
import { userService } from '@/services/user.service'
import { GetProfileResponse } from '@/types/user.type'
import { useState, useRef, useCallback } from 'react'
import { DeleteConnectionButton } from '@/components/connections/delete-connection-button'

// nilai maks awal
const USERS_PER_PAGE = 10

export const Route = createFileRoute('/_base-layout/_main-layout/user/')({
    loader: async () => userService.getUsers('', 0, USERS_PER_PAGE),
    component: UserListPage,
})

function UserListPage() {
    const [users, setUsers] = useState<GetProfileResponse[]>(Route.useLoaderData())
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const { isAuthenticated } = useAuth()

    // Create a ref for the intersection observer
    const observerRef = useRef<IntersectionObserver>()
    // Create a ref for the last user element
    const lastUserElementRef = useCallback((node: HTMLDivElement) => {
        if (loading) return
        
        if (observerRef.current) observerRef.current.disconnect()
        
        observerRef.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                loadMoreUsers()
            }
        })
        
        if (node) observerRef.current.observe(node)
    }, [loading, hasMore])

    const loadMoreUsers = async () => {
        if (loading || !hasMore) return
        
        setLoading(true)
        try {
            const nextUsers = await userService.getUsers(searchTerm, page * USERS_PER_PAGE, USERS_PER_PAGE)
            
            if (nextUsers.length < USERS_PER_PAGE) {
                setHasMore(false)
            }
            
            setUsers(prevUsers => [...prevUsers, ...nextUsers])
            setPage(prevPage => prevPage + 1)
        } catch (error) {
            console.error('Error loading more users:', error)
        } finally {
            setLoading(false)
        }
    }

    const getSearchResults = async (newSearchTerm: string) => {
        setSearchTerm(newSearchTerm)
        setPage(1)
        setHasMore(true)
        
        try {
            const result = await userService.getUsers(newSearchTerm, 0, USERS_PER_PAGE)
            setUsers(result)
            setHasMore(result.length === USERS_PER_PAGE)
        } catch (error) {
            console.error('Error searching users:', error)
        }
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <SearchBar callback={getSearchResults} />
            <div className="grid grid-cols-1 gap-6 mt-8">
                {users.map((user, index) => (
                    <div
                        ref={index === users.length - 1 ? lastUserElementRef : undefined}
                        key={user.id}
                    >
                        <Link to={'/user/$id'} params={{ id: user.id }}>
                            <UserCard user={user}>
                                {isAuthenticated && !user.is_connected && (
                                    <ConnectionButton userId={user.id} />
                                )}
                                {(isAuthenticated && user.is_connected) && (
                                    <DeleteConnectionButton userId={user.id} />
                                )}
                            </UserCard>
                        </Link>
                    </div>
                ))}
            </div>
            {loading && (
                <div className="flex justify-center mt-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
            )}
        </div>
    )
}