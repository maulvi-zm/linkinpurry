import { useState, useEffect, useMemo } from 'react'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import EmptyBox from "./empty-box"
import { connectionService } from '@/services/connection.service'
import { useAuth } from '@/hooks/use-auth'
import { GetConnectionRequestResponse } from '@/types/connection.type'
import UserConnectionRequest from './user-connection-request'

export default function ConnectionRequest() {
    const { isAuthenticated, user } = useAuth()
    const [requests, setRequests] = useState<GetConnectionRequestResponse[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    // Get user ID safely, using useMemo to prevent unnecessary recalculations
    const userId = useMemo(() => {
        try {
            return isAuthenticated() ? user : null
        } catch {
            return null
        }
    }, [isAuthenticated()])


    const handleDelete = (requestId: string) => {
        setRequests((prevRequests) => prevRequests.filter(request => request.id !== requestId))
    }


    const fetchConnectionRequests = async () => {
        if (!userId) return;

        try {
            setIsLoading(true)
            const data = await connectionService.getConnectionRequest(userId.userId)
            setRequests(data)
        } catch (err) {
            setError(err as Error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        // Only fetch if authenticated
        if (userId) {
            fetchConnectionRequests()
            const pollInterval = setInterval(fetchConnectionRequests, 30000) // 30 seconds

            // Cleanup interval on component unmount
            return () => clearInterval(pollInterval)
        }
    }, [userId])


    // Render unauthenticated state
    if (!isAuthenticated()) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Requests</CardTitle>
                    <CardDescription>Please log in to view connection requests</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <EmptyBox text="Not authenticated" />
                </CardContent>
            </Card>
        )
    }

    // Render loading state
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Requests</CardTitle>
                    <CardDescription>Loading...</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <div>Loading...</div>
                </CardContent>
            </Card>
        )
    }

    // Render error state
    if (error) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Requests</CardTitle>
                    <CardDescription>Error loading requests</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <div>Error: {error.message}</div>
                </CardContent>
            </Card>
        )
    }

    // Render main content
    return (
        <Card>
            <CardHeader>
                <CardTitle>Connection Requests</CardTitle>
                <CardDescription>Accept to create new connection!</CardDescription>
            </CardHeader>
            <CardContent className="h-full">
                {requests.length === 0 ? (
                    <EmptyBox text="No connection requests" />
                ) : (
                    <ScrollArea className="flex flex-col max-h-40 overflow-y-auto">
                        {requests.map((request) => (
                            <UserConnectionRequest
                                key={request.id}
                                user={request}
                                handleDelete={handleDelete}
                            />
                        ))}
                    </ScrollArea>
                )}
            </CardContent>
        </Card>
    )
}

