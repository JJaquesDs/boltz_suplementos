import axios, { type InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from '../lib/tokenStore';
import { refreshSession } from './refreshSession';
import { emitirSessaoExpirada } from '../lib/authEvents.ts';

const ROTAS_PUBLICAS = new Set(['/auth/login', '/auth/refresh', '/auth/logout']);
const PREFIXOS_PUBLICOS = ['/auth/register/'];

type ConfigComRetry = InternalAxiosRequestConfig & { _retry?: boolean };

// cobre chamadas escritas sem a barra inicial
function normalizarCaminho(url?: string): string {
    if (!url) return '';
    const semQuery = url.split('?')[0];
    return semQuery.startsWith('/') ? semQuery : `/${semQuery}`;
}

function isRotaSemToken(url?: string): boolean {
    const caminho = normalizarCaminho(url);
    return ROTAS_PUBLICAS.has(caminho) || PREFIXOS_PUBLICOS.some((p) => caminho.startsWith(p));
}

export const http = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});

http.interceptors.request.use((config) => {
    const token = tokenStore.get();
    if (token && !isRotaSemToken(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

http.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error)) return Promise.reject(error);

        const original = error.config as ConfigComRetry | undefined;
        const isRotaDeAuth = isRotaSemToken(original?.url);

        if (
            error.response?.status !== 401 ||
            !original ||
            original._retry ||
            isRotaDeAuth
        ) {
            return Promise.reject(error);
        }

        original._retry = true;

        const tokenEnviado = original.headers.Authorization;
        const tokenAtual = tokenStore.get();

        if (tokenAtual && tokenEnviado !== `Bearer ${tokenAtual}`) {
            return http(original);
        }

        try {
            await refreshSession();
        } catch (refreshError) {
            if (
                axios.isAxiosError(refreshError) &&
                refreshError.response?.status === 401
            ) {
                tokenStore.set(null);
                emitirSessaoExpirada();
            }
            return Promise.reject(error);
        }

        return http(original);
    },
);