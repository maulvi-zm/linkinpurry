import { GetConnectionRequestResponse } from "@/types/connection.type"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { ConnectionActionButtons } from "./connection-action-button"
import { Link } from "@tanstack/react-router"


function UserConnectionRequest({ user, handleDelete }: { user: GetConnectionRequestResponse, handleDelete: (id: string) => void }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
                <Avatar>
                    <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div>
                    <div className="font-medium">
                        <Link to={`/user/$id`} params={{ id: user.id }} className="hover:underline cursor-pointer">
                            {user.name}
                        </Link>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {user.email}
                    </div>
                </div>
            </div>
            <ConnectionActionButtons userId={user.id} handleDelete={handleDelete} />
        </div>
    )
}

export default UserConnectionRequest
