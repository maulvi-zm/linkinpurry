import { api } from "@/lib/axios";
import { LoginRequest, LoginResponse, RegisterRequest } from "@/types/auth.type";
import { handleApiError } from "./api.error";
import { ApiResponse } from "@/types/general.type";



export const authService = {
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
        try {
            const response: ApiResponse<LoginResponse> = await api.post("/login", credentials);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Login failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Login failed');
        }
    },

    register: async (userInfo: RegisterRequest): Promise<LoginResponse> => {
        try {
            const response: ApiResponse<LoginResponse> = await api.post("/register", userInfo);

            const data = response.data;
            if (!data.success || !data.body) {
                throw new Error(data.message || 'Registration failed');
            }

            return data.body;
        } catch (error) {
            throw handleApiError(error, 'Registration failed');
        }
    },

    logout: async () => {
        try {
            const response = await api.post('/logout');

            const data = response.data;
            if (!data.success) {
                throw new Error(data.message || 'Logout failed');
            }

            return true
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    getSelf: async () => {
        try {
            const data = await api.get('/me');
            if (!data) {
                throw new Error('Failed to fetch user');
            }
            return data;
        } catch (error) {
            throw handleApiError(error, 'Failed to fetch user');
        }
    }
}
