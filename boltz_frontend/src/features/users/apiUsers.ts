import { http } from "../../api/http.ts";

export type UserInput = {
    name: string;
    email: string;
    contato: string;
    password: string;
}

export type User = UserInput & { id: string, role: 'SUPERUSER' | 'ADMIN' | 'MANAGER' | 'USER'
};


export type UserResumo = Pick<User, 'id' | 'name' | 'email' | 'contato' | 'password' | 'role'> & { contato: string };

export const getAllUsers = async () => (
    await http.get<UserResumo[]>('users/all')
).data;

export type LoginInput = {
    email: string;
    password: string;
}

export const createUser = async (data: UserInput) => (
    await http.post<User>('users/create', data)
).data;


export const updateUser = async (id: string, data: UserInput): Promise<User> => (
    await http.patch<User>(`users/update/${id}`, data)
).data
