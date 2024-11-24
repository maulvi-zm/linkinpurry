import * as React from 'react'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
import { AuthContext } from '@/hooks/use-auth'

type RouterContext = {
    isAuthenticated: AuthContext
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
