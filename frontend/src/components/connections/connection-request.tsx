import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import EmptyBox from "./empty-box"

export default function ConnectionRequest() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Connection Requests</CardTitle>
                <CardDescription>Accept to create new connection!</CardDescription>
            </CardHeader>
            <CardContent className="h-full">
                <EmptyBox text="No connection requests" />
                {/* <ScrollArea className="flex flex-col max-h-40 overflow-y-auto"> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/*     <UserConnectionRequest /> */}
                {/* </ScrollArea> */}
            </CardContent>
        </Card>
    )
}

