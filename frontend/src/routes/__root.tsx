import * as React from 'react'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { AuthContextType } from '@/hooks/use-auth'

type RouterContext = {
    auth: AuthContextType
}
export const Route = createRootRouteWithContext<RouterContext>()({
    component: RootComponent,
})


function RootComponent() {
    return (
        <React.Fragment>
            <Outlet />
        </React.Fragment>
    )
}
