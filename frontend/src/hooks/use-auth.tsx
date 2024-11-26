import { useState, useEffect } from 'react';
import { api } from '@/lib/axios';

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [user, setUser] = useState<{ name: string, userId: string, email: string, iat: string, exp: string } | null>();

    // Check authentication status via server endpoint
    const checkAuthStatus = async (): Promise<boolean> => {
        try {
            const response = await api.get('/me');

            if (response.status !== 200) {
                throw new Error('Not authenticated');
            }

            if (!isAuthenticated) {
                setIsAuthenticated(true);
                setUser(response.data);
            }
            return true;
        } catch {
            if (!isAuthenticated) {
                setIsAuthenticated(false);
                setUser(null);
            }
            return false;
        }
    };

    useEffect(() => {
        checkAuthStatus();

        const cookieCheckInterval = setInterval(checkAuthStatus, 60 * 60 * 1000);
        return () => {
            clearInterval(cookieCheckInterval);
        };
    }, []);

    // Login method
    return {
        isAuthenticated: () => {
            checkAuthStatus();
            return isAuthenticated
        },
        user,
        updateAuthStatus: checkAuthStatus
    };
};

export type AuthContext = ReturnType<typeof useAuth>;
