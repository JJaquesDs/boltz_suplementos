import { http } from "../../api/http.ts";

export type UserInput = {
    name: string;
    email: string;
    contato: string;
    password: string;
}

export type LoginInput = {
    email: string;
    password: string;
}

export type User = UserInput & {
    id: string,
    role: 'SUPERUSER' | 'ADMIN' | 'MANAGER' | 'USER'
};

export type UserResumo =
    Pick<User,'id' | 'name' | 'email' | 'contato' | 'role'>
    & { contato: string };

// usuários não podem atualizar email no momento.
export type UpdateUserInput = Partial<Omit<UserInput, 'email'>>;


// função que chama a rota getAll
export const getAllUsers = async () => (
    await http.get<UserResumo[]>('users/all')
).data;


export const createUser = async (data: UserInput) => (
    await http.post<User>('users/create', data)
).data;


export const updateUser = async (id: string, data: UpdateUserInput): Promise<User> => (
    await http.patch<User>(`users/update/${id}`, data)
).data
