import { AppSidebar } from '@/components/sidebar/app-sidebar'
import DynamicBreadcrumb from '@/components/sidebar/dynamic-breadcrumb'
import { ModeToggle } from '@/components/theme-handler/mode-toggle'
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import { createFileRoute, Outlet } from '@tanstack/react-router'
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
                        <DynamicBreadcrumb />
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
