import { AppSidebar } from '@/components/sidebar/app-sidebar'
import ConnectionRecommendation from '@/components/connections/connection-recommendation'
import ConnectionRequest from '@/components/connections/connection-request'
import { ModeToggle } from '@/components/theme-handler/mode-toggle'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { UserPlus } from 'lucide-react'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'

export const Route = createFileRoute('/_base-layout')({
    component: MainLayout,
})

function MainLayout() {
    return (
        <SidebarProvider className="">
            <AppSidebar />
            <SidebarInset className="w-full">
                <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 justify-between">
                    <div className="flex gap-2 items-center">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="#">
                                        Building Your Application
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                    <ModeToggle />
                </header>
                <div className="relative p-4 flex flex-row h-[calc(100vh-64px)] w-full gap-8 justify-items-center">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
