import { createBrowserRouter } from 'react-router-dom';
import { Suspense } from 'react';
import AuthLayout from './layouts/auth-layout';
import LoginForm from './pages/auth/login';
import RegisterForm from './pages/auth/register';
import MainLayout from './layouts/main-layout';
import Feed from './pages/feed/feed';
import ProfilePage from './pages/profile/profile';


export const router = createBrowserRouter([
    {
        element: <AuthLayout />,
        children: [
            {
                path: "/register",
                element: <RegisterForm />
            },
            {
                path: "/login",
                element: <LoginForm />
            }
        ]
    },
    {
        element: <MainLayout />,
        children: [
            {
                path: "feeds",
                element: <Feed />
            },
            {
                path: "profile",
                element: (
                    <Suspense fallback={<div>Loading...</div>}>
                        <ProfilePage />
                    </Suspense>
                )
            }
        ]
    }
]);
