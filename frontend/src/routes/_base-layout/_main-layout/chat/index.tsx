import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/_base-layout/_main-layout/chat/')({
    beforeLoad: ({ context }) => {
        context.auth.updateAuthStatus()
        const isAuthenticated = context.auth.isAuthenticated();
        if (!isAuthenticated) {
            throw redirect({
                to: '/login',
                search: {
                    redirect: location.href
                }
            }
            )
        }
    },
    component: Chat,
})

function Chat() {
    return 'This is a chat view'
}
