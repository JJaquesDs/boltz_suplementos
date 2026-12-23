import { http } from "../../api/http.ts";

export type User = {
    id: string;
    name: string;
    email: string;
    password: string;
    role: 'SUPERUSER' | 'ADMIN' | 'MANAGER' | 'USER';
}

export type CreateUserInput = {
    name: string;
    email: string;
    password: string;
};

export type UpdateUserInput = {
    name: string;
    email: string;
    password: string;
}

export type UserResumo = Pick<User, 'id' | 'name' | 'email' | 'role'> & { contato: string };

export const getAllUsers = async () => (await http.get<UserResumo[]>('users/all')).data;

export type LoginInput = {
    email: string;
    password: string;
}

export async function createUser(data: { name: string; email: any; contato: any; password: any }): Promise<User> {

    const response = await http.post<User>('users/create', data);
    return response.data;

}

export async function updateUser(data: UpdateUserInput): Promise<User>{

    const response = await http.patch<User>('users/update/:id', data);
    return response.data;

}