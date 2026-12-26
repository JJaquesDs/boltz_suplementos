import {http} from "../../api/http.ts";
import type {LoginInput} from "./types.ts";
import type {User} from "../users/types.ts";

export type AuthResponse = { accessToken: string };

export async function loginUser(data: LoginInput): Promise<AuthResponse> {
    const response = await http.post<AuthResponse>('/auth/login', data);
    return response.data;
}

export async function getMe(): Promise<User> {
    const response = await http.get<User>('/auth/me');
    return response.data;
}

export async function logoutUser(): Promise<void> {
    await http.post('/auth/logout');
}