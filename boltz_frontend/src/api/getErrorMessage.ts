import axios from "axios";

export function getErrorMessage(error: unknown): string {

    if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        //se os erros forem mais de um (array) devolve juntando todos
        if (Array.isArray(message)) return message.join(', ')
        if (typeof message === 'string') return message;
    }

    return 'Erro inesperado.';

}