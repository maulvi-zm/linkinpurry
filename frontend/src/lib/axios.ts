import axios from 'axios';
import { redirect } from '@tanstack/react-router';

export const api = axios.create({
    withCredentials: true,
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json',
    }
});
