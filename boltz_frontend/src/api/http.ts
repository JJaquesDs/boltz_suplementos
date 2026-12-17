import axios, {type InternalAxiosRequestConfig} from 'axios';
import { tokenStore } from '../lib/tokenStore';
import { refreshSession } from './refreshSession'
import { emitirSessaoExpirada } from '../lib/authEvents.ts'

const ROTAS_SEM_TOKEN = ['/auth/login', '/auth/refresh', '/auth/logout'];
type ConfigComRetry = InternalAxiosRequestConfig & { _retry?: boolean };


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

http.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {

        if (!axios.isAxiosError(error)) return Promise.reject(error);

        const original = error.config as ConfigComRetry | undefined;
        const isRotaDeAuth = ROTAS_SEM_TOKEN.includes(original?.url ?? '');

        if (error.response?.status !== 401 || !original || original._retry || isRotaDeAuth) {
            return Promise.reject(error);
        }

        original._retry = true;

        // Se outra requisição interceptou enquanto estava no ar, só repete
        const tokenEnviado = original.headers.Authorization;
        const tokenAtual = tokenStore.get()

        if (tokenAtual && tokenEnviado !== `Bearer ${tokenAtual}`) {
            return http(original);
        }

        try {
            await refreshSession();
        } catch (refreshError){

            // só 401 do refresh significa 'sessão acabou'.
            if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
                tokenStore.set(null);
                emitirSessaoExpirada();
            }
            return Promise.reject(error);
        }

        return http(original);
    }
);