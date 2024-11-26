import { api } from "@/lib/axios";
import { LoginRequest, LoginResponse, RegisterRequest } from "@/types/auth.type";
import { handleApiError } from "./api.error";
import { ApiResponse } from "@/types/general.type";


export const authService = {
    /**
    * Authenticates a user with their credentials
    * @param credentials User login credentials
    * @returns LoginResponse if successful
    * @throws Error if login fails
    */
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

    /**
     * Registers a new user
     * @param userInfo User registration information
     * @returns LoginResponse if successful
     * @throws Error if registration fails
     */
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

    /**
     * Logs out the current user
     * @returns Promise<void>
     */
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

};
