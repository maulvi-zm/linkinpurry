import * as React from 'react'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import ConnectionRecommendation from '@/components/connections/connection-recommendation'
import ConnectionRequest from '@/components/connections/connection-request'

export const Route = createFileRoute('/_base-layout/_main-layout')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <>
            < div className="col-span-2 basis-2/3" >
                <ScrollArea className="h-full no-scrollbar">
                    <Outlet />
                    <ScrollBar className="hidden no-scrollbar" />
                </ScrollArea>
            </div >
            <div className="flex flex-col h-full gap-8 basis-1/3">
                <ConnectionRecommendation />
                <ConnectionRequest />
            </div>
        </>
    )
}
