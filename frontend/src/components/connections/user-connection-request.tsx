import { Avatar, AvatarFallback } from "../ui/avatar"
import { Button } from "../ui/button"

function UserConnectionRequest() {
    return (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
                <Avatar>
                    <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div>
                    <div className="font-medium">
                        John Doe
                    </div>
                    <div className="text-xs text-muted-foreground">
                        johndoe@example.com
                    </div>
                </div>
            </div>
            <Button variant="outline">Accept</Button>
        </div>
    )
}

export default UserConnectionRequest
