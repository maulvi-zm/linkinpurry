import { useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '@/services/auth.service';
import { LoginRequest, RegisterRequest } from '@/types/auth.type';

type User = {
    name: string;
    userId: string;
    email: string;
    iat: number;
    exp: number;
} | null;

const LOCAL_STORAGE_KEY = 'authState';
const TTL = 60 * 60 * 1000; // 1 hour

const loadCachedAuthState = () => {
    try {
        const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (cached) {
            const parsed = JSON.parse(cached);
            const isValid = Date.now() < parsed.cacheExpiry;
            return isValid ? parsed.state : null;
        }
    } catch {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
    return null;
};

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
        const cached = loadCachedAuthState();
        return cached?.isAuthenticated ?? false;
    });

    const [isLoading, setIsLoading] = useState<boolean>(() => {
        const cached = loadCachedAuthState();
        return cached?.isLoading ?? true;
    });

    const [user, setUser] = useState<User>(() => {
        const cached = loadCachedAuthState();
        return cached?.user ?? null;
    });

    const saveAuthStateToCache = useCallback((isAuthenticated: boolean, isLoading: boolean, user: User) => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY,
                JSON.stringify({
                    state: {
                        isAuthenticated,
                        isLoading,
                        user
                    },
                    cacheExpiry: Date.now() + TTL
                })
            );
        } catch (error) {
            console.error('Failed to save auth state', error);
        }
    }, [isAuthenticated, isLoading, user]);

    const login = useCallback(
        async (credentials: LoginRequest) => {
            try {
                const response = await authService.login(credentials);

                if (!response) {
                    throw new Error('Invalid response');
                }

                const self = await authService.getSelf();

                saveAuthStateToCache(true, false, self.data);
                setIsAuthenticated(true);
                setIsLoading(false);
                setUser(self.data);

                return response;
            } catch (error) {
                setIsAuthenticated(false);
                setIsLoading(false);
                setUser(null);
                localStorage.removeItem(LOCAL_STORAGE_KEY);
                throw error;
            }
        },
        [saveAuthStateToCache]
    );

    const register = useCallback(
        async (userInfo: RegisterRequest) => {
            try {
                const response = await authService.register(userInfo);

                if (!response) {
                    throw new Error('Invalid response');
                }

                const self = await authService.getSelf();

                saveAuthStateToCache(true, false, self.data);
                setIsAuthenticated(true);
                setIsLoading(false);
                setUser(self.data);

                return response;
            } catch (error) {
                setIsAuthenticated(false);
                setIsLoading(false);
                setUser(null);
                localStorage.removeItem(LOCAL_STORAGE_KEY);
                throw error;
            }
        },
        [saveAuthStateToCache]
    );

    const logout = useCallback(async (): Promise<any> => {
        try {
            await authService.logout();
            return true;
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            setIsAuthenticated(false);
            setIsLoading(false);
            setUser(null);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
        }

        return false;
    }, []);

    const checkAuthStatus = useCallback(async () => {
        try {
            const state = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "");
            const { isAuthenticated: cachedIsAuthenticated, user: cachedUser } = state.state;

            saveAuthStateToCache(cachedIsAuthenticated, true, cachedUser);

            setIsAuthenticated(cachedIsAuthenticated);
            setUser(cachedUser);
            setIsLoading(false);

            return true;
        } catch {
            setIsAuthenticated(false);
            setIsLoading(false);
            setUser(null);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
            return false;
        }
    }, [saveAuthStateToCache]);

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            checkAuthStatus();
        }
    }, []);

    return useMemo(() => ({
        isAuthenticated: () => isAuthenticated,
        isLoading,
        user,
        login,
        register,
        logout,
        updateAuthStatus: checkAuthStatus
    }), [
        isAuthenticated,
        isLoading,
        user,
        login,
        register,
        logout,
        checkAuthStatus
    ]);
};

export type AuthContext = ReturnType<typeof useAuth>;
