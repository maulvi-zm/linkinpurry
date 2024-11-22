
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import ConnectionRecommendation from "@/components/connections/connection-recommendation";
import ConnectionRequest from "@/components/connections/connection-request";
import { ModeToggle } from "@/components/theme-handler/mode-toggle";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { Outlet } from "react-router-dom";

export default function MainLayout() {
    return (
        <SidebarProvider className="min-w-[100vw]">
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
                <div className="relative flex flex-row  h-[calc(100vh-64px)] w-full gap-8 p-4 justify-items-center">
                    <div className="col-span-2 basis-2/3">
                        <Outlet />
                    </div>
                    <div className="flex flex-col h-full gap-8 basis-1/3">
                        <ConnectionRecommendation />
                        <ConnectionRequest />
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
