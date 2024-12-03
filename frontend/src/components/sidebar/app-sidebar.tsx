import * as React from "react"
import { NavUser } from "@/components/sidebar/nav-user"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from "@/components/ui/sidebar"
import { Home, LogIn, Shell, Users, Mail } from "lucide-react"
import { NavMain } from "./nav-main"
import { IconLink } from "../utils/link-icon"
import { useAuth } from "@/hooks/use-auth"
import { Link } from "@tanstack/react-router"

const data = {
    navMain: [
        { title: 'Feeds', icon: Home, href: '/feed', isActive: true },
        { title: 'Users', icon: Users, href: '/user', isActive: false },
        { title: 'Chats', icon: Mail, href: '/chat-list', isActive: false },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const { isAuthenticated } = useAuth()

    React.useEffect(() => { }, [isAuthenticated])

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader className="">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#fb6415] text-sidebar-primary-foreground">
                                <IconLink icon={<Shell className="size-4" />} to="/" />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-semibold">
                                    Linkinpurry
                                </span>
                                <span className="truncate text-xs">Your network expander</span>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={data.navMain} />
            </SidebarContent>
            <SidebarFooter>
                {isAuthenticated() ? (
                    <NavUser />
                ) : (
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <Link to={'/login'} className="truncate font-semibold">
                                <SidebarMenuButton>
                                    <IconLink icon={<LogIn className="size-4" />} to="/login" />
                                    Login
                                </SidebarMenuButton>
                            </Link>
                        </SidebarMenuItem>
                    </SidebarMenu>
                )}
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
