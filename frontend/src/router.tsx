import { createBrowserRouter } from 'react-router-dom';
import AuthLayout from './layouts/auth-layouts';
import LoginForm from './pages/auth/login';
import RegisterForm from './pages/auth/register';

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
    }
])
