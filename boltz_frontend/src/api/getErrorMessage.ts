import axios from "axios";

export function getErrorMessage(error: unknown): string[] {

    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        //se os erros forem mais de um (array) devolve juntando todos
        if (Array.isArray(message)) {
            return message.map((item) => String(item).trim()).filter(Boolean);
        }
        if (typeof message === 'string' && message.trim()) {
            return [message.trim()];
        }
    }

    return ['Erro inesperado.'];

}