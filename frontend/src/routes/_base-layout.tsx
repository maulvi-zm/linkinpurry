import { AppSidebar } from '@/components/sidebar/app-sidebar'
import DynamicBreadcrumb from '@/components/sidebar/dynamic-breadcrumb'
import { ModeToggle } from '@/components/theme-handler/mode-toggle'
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import { ToastAction } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'
import { usePushNotifications } from '@/hooks/use-push-notification'
import { toast } from '@/hooks/use-toast'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useEffect } from 'react'

export const Route = createFileRoute('/_base-layout')({
    component: MainLayout,
})

function MainLayout() {
    const { isAuthenticated } = useAuth()
    const { subscribe, isSubscribed } = usePushNotifications();

    const handleSubscribe = async () => {
        const result = await subscribe();
        if (result.success) {
            toast({
                title: "Notifications enabled",
                description: "You will receive notifications when someone messages you or when there are new posts",
            });
        }
    };

    useEffect(() => {
        console.log('isSubscribed', isSubscribed, isAuthenticated())
        if (!isSubscribed && isAuthenticated()) {
            toast({
                title: "Enable notifications",
                description: "You can enable notifications to receive updates when someone messages you or when there are new posts",
                action: <ToastAction onClick={handleSubscribe} altText='Enable Notifications'>Enable</ToastAction>
            })
        }
    }, []);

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
