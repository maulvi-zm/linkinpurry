import ConnectionRecommendation from '@/components/connections/connection-recommendation'
import ConnectionRequest from '@/components/connections/connection-request'
import { AppSidebar } from '@/components/sidebar/app-sidebar'
import DynamicBreadcrumb from '@/components/sidebar/dynamic-breadcrumb'
import { ModeToggle } from '@/components/theme-handler/mode-toggle'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar'
import { ToastAction } from '@/components/ui/toast'
import { useAuth } from '@/hooks/use-auth'
import { useIsMobile } from '@/hooks/use-mobile'
import { usePushNotifications } from '@/hooks/use-push-notification'
import { toast } from '@/hooks/use-toast'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Link, Sparkles } from 'lucide-react'
import { useEffect } from 'react'

export const Route = createFileRoute('/_base-layout')({
    component: MainLayout,
})

function MainLayout() {
    const isMobile = useIsMobile()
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
        if (!isSubscribed && isAuthenticated) {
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
                    <div className='flex gap-2'>
                        {isAuthenticated && isMobile &&
                            (
                                <>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" size='icon'>
                                                <Link className='h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all' />
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-fit p-0">
                                            <DialogHeader>
                                                <DialogTitle></DialogTitle>
                                            </DialogHeader>
                                            <ConnectionRequest />
                                        </DialogContent>
                                    </Dialog>
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" size='icon'>
                                                <Sparkles className='h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all' />
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-fit p-0">
                                            <DialogHeader>
                                                <DialogTitle></DialogTitle>
                                            </DialogHeader>
                                            <ConnectionRecommendation />
                                        </DialogContent>
                                    </Dialog>
                                </>
                            )
                        }
                        <ModeToggle />
                    </div>
                </header>
                <div className="relative p-4 flex flex-row h-full md:h-[calc(100vh-64px)] w-full gap-8 justify-items-center">
                    <Outlet />
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
