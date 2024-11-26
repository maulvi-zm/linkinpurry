import axios from 'axios';
import { redirect } from '@tanstack/react-router';

export const api = axios.create({
    withCredentials: true,
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            throw redirect({ to: '/login' })
        }
        return Promise.reject(error);
    }
);
