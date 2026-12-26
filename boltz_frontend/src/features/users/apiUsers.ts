import { http } from "../../api/http.ts";
import type {User} from "./types.ts";

export type CreateUserInput  = {
    name: string;
    email: string;
    contato: string;
    password: string;
}


// usuários não podem atualizar email no momento.
export type UpdateUserInput = Partial<Omit<CreateUserInput , 'email'>>;


// função que chama a rota getAll
export const getAllUsers = async () => (
    await http.get<User[]>('users/all')
).data;


export const createUser = async (data: CreateUserInput ) => (
    await http.post<User>('users/create', data)
).data;


export async function updateUser(id: string, data: UpdateUserInput): Promise<User> {
    const response = await http.patch<User>(`/users/update/${encodeURIComponent(id)}`, data);
    return response.data;
}
