import { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '@/lib/axios';

type User = {
    name: string;
    userId: string;
    email: string;
    iat: string;
    exp: string;
} | null;

export const useAuth = () => {
    const [authState, setAuthState] = useState<{
        isAuthenticated: boolean;
        isLoading: boolean;
        user: User;
    }>({
        isAuthenticated: false,
        isLoading: true,
        user: null
    });

    const checkAuthStatus = useCallback(async (): Promise<boolean> => {
        try {
            const response = await api.get('/me');
            setAuthState({
                ...authState, isLoading: true
            })

            if (response.status === 200) {
                setAuthState({
                    isAuthenticated: true,
                    isLoading: false,
                    user: response.data
                });
                return true;
            }

            throw new Error('Not authenticated');
        } catch {
            setAuthState({
                isAuthenticated: false,
                isLoading: false,
                user: null
            });
            return false;
        }
    }, []);

    useEffect(() => {
        checkAuthStatus();

        const cookieCheckInterval = setInterval(checkAuthStatus, 60 * 60 * 1000);

        return () => {
            clearInterval(cookieCheckInterval);
        };
    }, [checkAuthStatus]);

    return useMemo(() => ({
        isAuthenticated: () => authState.isAuthenticated,
        isLoading: authState.isLoading,
        user: authState.user,
        updateAuthStatus: checkAuthStatus
    }), [authState, checkAuthStatus]);
};

export type AuthContext = ReturnType<typeof useAuth>;

