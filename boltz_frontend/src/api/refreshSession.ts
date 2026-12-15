import axios from 'axios';
import { tokenStore } from '../lib/tokenStore';

let emAndamento: Promise<string> | null = null;

export function refreshSession(): Promise<string> {

    // fila única para evitar pedido de renovação com dois tokens
    emAndamento ??= axios
        .post<{ accessToken: string }>(
            `${import.meta.env.VITE_API_URL}/auth/refresh`,
            null,
            { withCredentials: true, timeout: 10_000 }, //time-out para se o backend ficar fora do ar a tela n ficar carregando para smp
        )
        .then((res) => {
            tokenStore.set(res.data.accessToken);
            return res.data.accessToken;
        })
        .finally(() => {
            emAndamento = null;
        });

    return emAndamento;
}