import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "../ui/scroll-area"
import EmptyBox from "./empty-box"
import { GetProfileResponse } from "@/types/user.type"
import { Link } from "@tanstack/react-router"
import { ConnectionButton } from "./connection-button"
import { useAuth } from "@/hooks/use-auth"
import { useEffect, useMemo, useState } from "react"
import { connectionService } from "@/services/connection.service"
import { UserConnectionRecommendation } from "./user-connection-recommendation"

export default function ConnectionRecommendation() {
    const { isAuthenticated, user } = useAuth()
    const [recommendations, setRecommendations] = useState<GetProfileResponse[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<Error | null>(null)

    const userId = useMemo(() => {
        try {
            return isAuthenticated() ? user : null
        } catch {
            return null
        }
    }, [isAuthenticated()])

    const fetchConnectionRequests = async () => {
        if (!userId) return;

        try {
            setIsLoading(true)
            const data = await connectionService.getConnectionRecommendation(userId.userId)
            setRecommendations(data)
        } catch (err) {
            setError(err as Error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (userId) {
            fetchConnectionRequests()
            const pollInterval = setInterval(fetchConnectionRequests, 30000) // 30 seconds

            return () => clearInterval(pollInterval)
        }
    }, [userId])

    if (!isAuthenticated()) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Recommendations</CardTitle>
                    <CardDescription>Please log in to view connection recommendations</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <EmptyBox text="Not authenticated" />
                </CardContent>
            </Card>
        )
    }

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Recommendations</CardTitle>
                    <CardDescription>Loading...</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <div>Loading...</div>
                </CardContent>
            </Card>
        )
    }

    if (error) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Connection Recommendations</CardTitle>
                    <CardDescription>Error loading recommendations</CardDescription>
                </CardHeader>
                <CardContent className="h-full">
                    <div>Error: {error.message}</div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle> Recommended Connection</CardTitle>
                <CardDescription>Create new connection to expand your network!</CardDescription>
            </CardHeader>
            <CardContent>
                {recommendations.length <= 0 || !isAuthenticated() ? (
                    <EmptyBox text="No connection recommendation" />
                ) : (
                    <ScrollArea className="flex gap-2 flex-col max-h-40 overflow-y-auto">
                        {recommendations.map((user, index) => (
                            <Link to={'/user/$id'} params={{ id: user.id }} key={index}>
                                <UserConnectionRecommendation key={user.id} user={user}>
                                    <ConnectionButton userId={user.id} />
                                </UserConnectionRecommendation>
                            </Link>
                        ))}
                    </ScrollArea>
                )
                }
            </CardContent>
        </Card >
    )
}
