import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { ThemeProvider } from './components/theme-handler/theme-provider'
import { Toaster } from './components/ui/toaster'
import { AuthProvider, useAuth } from './hooks/use-auth'

const router = createRouter({ routeTree, context: undefined! })

const InnerApp = () => {
    const auth = useAuth()
    return (
        <ThemeProvider>
            <RouterProvider router={router} context={{ auth }} />
            <Toaster />
        </ThemeProvider>
    )
}

const App = () => {
    return (
        <StrictMode>
            <AuthProvider>
                <InnerApp />
            </AuthProvider>
        </StrictMode>
    )
}

createRoot(document.getElementById('root')!).render(<App />)
