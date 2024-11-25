import axios from 'axios';
import { authService } from "@/services/auth.service";
import { redirect } from '@tanstack/react-router';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use((config) => {
    const token = authService.getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            await authService.logout()
            // Redirect ke login menggunakan router
            throw redirect({ to: '/' })
        }
        return Promise.reject(error);
    }
);
