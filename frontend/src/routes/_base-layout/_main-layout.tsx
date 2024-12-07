import { createFileRoute, Outlet } from '@tanstack/react-router'
import ConnectionRecommendation from '@/components/connections/connection-recommendation'
import ConnectionRequest from '@/components/connections/connection-request'

export const Route = createFileRoute('/_base-layout/_main-layout')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <>
            <div className="w-full md:col-span-2 md:basis-2/3">
                <Outlet />
            </div>
            <div className="h-full hidden md:block basis-1/3 overflow-y-auto z-10">
                <div className="flex flex-col gap-8">
                    <ConnectionRecommendation />
                    <ConnectionRequest />
                </div>
            </div>
        </>
    )
}

export default RouteComponent
