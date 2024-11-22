import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import UserConnectionRequest from "./user-connection-request"
import { ScrollArea } from "../ui/scroll-area"

export default function ConnectionRequest() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Connection Requests</CardTitle>
                <CardDescription>Accept to create new connection!</CardDescription>
            </CardHeader>
            <CardContent className="h-full">
                <ScrollArea className="flex flex-col max-h-40 overflow-y-auto">
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                    <UserConnectionRequest />
                </ScrollArea>
            </CardContent>
        </Card>
    )
}

