import axios from 'axios';
import { tokenStore } from '../lib/tokenStore';

const ROTAS_SEM_TOKEN = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const http = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});


http.interceptors.request.use((config) => {
    const token = tokenStore.get();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;

});

http.interceptors.request.use((config) => {
    const token = tokenStore.get();
    if (token && !ROTAS_SEM_TOKEN.includes(config.url ?? '')) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});