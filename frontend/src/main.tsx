import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { ThemeProvider } from './components/theme-handler/theme-provider'
import { Toaster } from './components/ui/toaster'
import { useAuth } from './hooks/use-auth'

const router = createRouter({ routeTree, context: undefined! })

const App = () => {
    const auth = useAuth()

    return (
        <StrictMode>
            <ThemeProvider>
                <RouterProvider router={router} context={{ auth }} />
                <Toaster />
            </ThemeProvider>
        </StrictMode>
    )
}

createRoot(document.getElementById('root')!).render(<App />)
