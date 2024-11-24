import { api } from "@/lib/axios";
import { ApiResponse, LoginRequest, LoginResponse, RegisterRequest } from "@/types/type";
import { handleApiError } from "./api.error";

const AUTH_TOKEN_KEY = 'auth_token';

export const authService = {
    /**
     * Authenticates a user with their credentials
     * @param credentials User login credentials
     * @returns LoginResponse if successful
     * @throws Error if login fails
     */
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        try {
            const response: ApiResponse<LoginResponse> = await api.post("/api/auth/login", credentials);

            if (!response.success || !response.body) {
                throw new Error(response.message || 'Login failed');
            }

            if (response.body.token) {
                localStorage.setItem(AUTH_TOKEN_KEY, response.body.token);
            }

            return response.body;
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
            const response: ApiResponse<LoginResponse> = await api.post("/api/auth/register", userInfo);

            if (!response.success || !response.body) {
                throw new Error(response.message || 'Registration failed');
            }

            if (response.body.token) {
                localStorage.setItem(AUTH_TOKEN_KEY, response.body.token);
            }

            return response.body;
        } catch (error) {
            throw handleApiError(error, 'Registration failed');
        }
    },

    /**
     * Logs out the current user
     * @returns Promise<void>
     */
    logout: async (): Promise<void> => {
        try {
            await api.post('/api/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
            // Continue with logout even if API call fails
        } finally {
            localStorage.removeItem(AUTH_TOKEN_KEY);
        }
    },

    /**
     * Checks if a user is currently authenticated
     * @returns boolean indicating if user is authenticated
     */
    isAuthenticated: (): boolean => {
        return !!localStorage.getItem(AUTH_TOKEN_KEY);
    },
};
