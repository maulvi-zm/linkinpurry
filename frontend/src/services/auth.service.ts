import { api } from "@/lib/axios";
import { ApiResponse, LoginRequest, LoginResponse, RegisterRequest } from "@/types/type";
import { handleApiError } from "./api.error";
import Cookies from 'js-cookie';
import { createRouter, redirect } from "@tanstack/react-router";
import { jwtDecode } from "jwt-decode";

const AUTH_TOKEN_KEY = 'auth_token';

export const authService = {
    getToken: (): string | null => {
        return Cookies.get(AUTH_TOKEN_KEY) || null;
    },   /**
     * Authenticates a user with their credentials
     * @param credentials User login credentials
     * @returns LoginResponse if successful
     * @throws Error if login fails
     */
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        console.log('process.env.VITE_API_URL', import.meta.env.VITE_API_URL);
        try {
            const response: ApiResponse<LoginResponse> = await api.post("/auth/login", credentials);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Login failed');
            }

            if (data.body.token) {
                Cookies.set(AUTH_TOKEN_KEY, data.body.token, {
                    expires: 1, // 1 day
                    secure: true,
                    sameSite: 'strict'
                });
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Login failed');
        }
    },

    /**
     * Registers a new user
     * @param userInfo User registration information
     * @returns LoginResponse if successful
     * @throws Error if registration fails
     */
    register: async (userInfo: RegisterRequest): Promise<LoginResponse> => {
        try {
            const response: ApiResponse<LoginResponse> = await api.post("/auth/register", userInfo);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Registration failed');
            }

            if (data.body.token) {
                Cookies.set(AUTH_TOKEN_KEY, data.body.token, {
                    expires: 1,
                    secure: true,
                    sameSite: 'strict'
                });
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Registration failed');
        }
    },

    getSelf: () => {
        try {
            const token = Cookies.get(AUTH_TOKEN_KEY);
            if (!token) {
                throw new Error('User not found');
            }

            const decoded: any = jwtDecode(token);
            if (!decoded) {
                throw new Error('User not found');
            }

            return decoded;
        } catch (error) {
            throw new Error('Invalid token');
        }
    },
    /**
     * Logs out the current user
     * @returns Promise<void>
     */
    logout: () => {
        try {
            Cookies.remove(AUTH_TOKEN_KEY);

            return true
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

};
