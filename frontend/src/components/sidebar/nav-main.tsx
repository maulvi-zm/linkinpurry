import { type LucideIcon } from "lucide-react"
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Link } from "@tanstack/react-router"
import { IconLink } from "../utils/link-icon"

export function NavMain({
    items,
}: {
    items: {
        title: string
        href: string
        icon?: LucideIcon
        isActive?: boolean
    }[]
}
) {
    return (
        <SidebarGroup>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton tooltip={item.title}>
                            {item.icon && <IconLink icon={<item.icon size={18} />} to={item.href} />}
                            <Link to={item.href}>
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup >
    )
}
