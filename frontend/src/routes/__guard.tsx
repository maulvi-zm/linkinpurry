import { authService } from '@/services/auth.service';
import { redirect } from '@tanstack/react-router';

export const protectRoute = () => {
    if (!authService.isAuthenticated()) {
        throw redirect({
            to: '/login',
            search: {
                redirect: window.location.pathname,
            },
        });
    }
};
