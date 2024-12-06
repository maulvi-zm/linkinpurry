import React, { createContext, useContext, ReactNode } from 'react';
import { useState, useEffect } from 'react';
import { authService } from '@/services/auth.service';
import { LoginRequest, RegisterRequest } from '@/types/auth.type';

type User = {
    name: string;
    userId: string;
    email: string;
    iat: number;
    exp: number;
} | null;

export type AuthContextType = {
    isAuthenticated: boolean;
    user: User;
    login: (credentials: LoginRequest) => Promise<any>;
    register: (userInfo: RegisterRequest) => Promise<any>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        const token = localStorage.getItem('token');
        const expiry = localStorage.getItem('tokenExpiry');
        return !!token && (expiry ? Date.now() < parseInt(expiry) : true);
    });

    const [user, setUser] = useState<User>(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const login = async (credentials: LoginRequest) => {
        try {
            const response = await authService.login(credentials);
            const userData = await authService.getSelf();
            const expiryTime = Date.now() + 60 * 60 * 1000; // 1 hour from now

            localStorage.setItem('token', response.token);
            localStorage.setItem('tokenExpiry', expiryTime.toString());
            localStorage.setItem('user', JSON.stringify(userData.data));

            setIsAuthenticated(true);
            setUser(userData.data);

            console.log('User logged in', userData.data);
            return response;
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const register = async (userInfo: RegisterRequest) => {
        try {
            const response = await authService.register(userInfo);
            const userData = await authService.getSelf();
            const expiryTime = Date.now() + 60 * 60 * 1000; // 1 hour from now

            localStorage.setItem('token', response.token);
            localStorage.setItem('tokenExpiry', expiryTime.toString());
            localStorage.setItem('user', JSON.stringify(userData.data));

            setIsAuthenticated(true);
            setUser(userData.data);

            return response;
        } catch (error) {
            logout();
            throw error;
        }
    };

    const logout = async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('tokenExpiry');
            localStorage.removeItem('user');

            // Update state
            setIsAuthenticated(false);
            setUser(null);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const expiry = localStorage.getItem('tokenExpiry');

        if (token) {
            if (expiry && Date.now() >= parseInt(expiry)) {
                logout();
            }
        }
    }, []);

    return (
        <AuthContext.Provider value={{
            isAuthenticated,
            user,
            login,
            register,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
};

export default AuthContext;
