import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import UserConnectionRecommendation from "./user-connection-recommendation"
import { ScrollArea } from "../ui/scroll-area"
import EmptyBox from "./empty-box"

export default function ConnectionRecommendation() {
    return (
        <Card>
            <CardHeader>
                <CardTitle> Recommended Connection</CardTitle>
                <CardDescription>Create new connection to expand your network!</CardDescription>
            </CardHeader>
            <CardContent>
                <EmptyBox text="No connection recommendation" />
                {/* <ScrollArea className="flex flex-col max-h-40 overflow-y-auto"> */}
                {/* </ScrollArea> */}
            </CardContent>
        </Card>
    )
}
