import { authService } from '@/services/auth.service';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
    exp: number;
}

export const useAuth = () => {
    const isTokenExpired = (token: string): boolean => {
        try {
            const decoded = jwtDecode<DecodedToken>(token);
            return decoded.exp * 1000 <= Date.now();
        } catch {
            return true;
        }
    };

    const isAuthenticated = (): boolean => {
        const token = authService.getToken();
        if (!token) return false;

        return !isTokenExpired(token);
    };


    return isAuthenticated;
};

export type AuthContext = ReturnType<typeof useAuth>
