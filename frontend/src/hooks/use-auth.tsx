import { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';

interface DecodedToken {
    exp: number;
}

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const TOKEN_COOKIE_NAME = 'auth_token'; // Update this to match your cookie name

    const isTokenExpired = (token: string): boolean => {
        try {
            const decoded = jwtDecode<DecodedToken>(token);
            return decoded.exp * 1000 <= Date.now();
        } catch {
            return true;
        }
    };

    const checkAuthStatus = (): boolean => {
        const token = Cookies.get(TOKEN_COOKIE_NAME);
        if (!token) return false;
        return !isTokenExpired(token);
    };

    useEffect(() => {
        setIsAuthenticated(checkAuthStatus());

        const cookieCheckInterval = setInterval(() => {
            const currentStatus = checkAuthStatus();
            setIsAuthenticated(currentStatus);
        }, 1000); // Check every second

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                setIsAuthenticated(checkAuthStatus());
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        const cookieListener = (event: Event) => {
            if ((event as CustomEvent).detail.key === TOKEN_COOKIE_NAME) {
                setIsAuthenticated(checkAuthStatus());
            }
        };
        window.addEventListener('cookieChange', cookieListener);

        // Cleanup
        return () => {
            clearInterval(cookieCheckInterval);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('cookieChange', cookieListener);
        };
    }, []);

    const dispatchCookieChange = () => {
        window.dispatchEvent(
            new CustomEvent('cookieChange', {
                detail: { key: TOKEN_COOKIE_NAME }
            })
        );
    };

    return {
        isAuthenticated: () => isAuthenticated,
        updateAuthState: () => {
            setIsAuthenticated(checkAuthStatus());
            dispatchCookieChange();
        }
    };
};

export type AuthContext = ReturnType<typeof useAuth>;
