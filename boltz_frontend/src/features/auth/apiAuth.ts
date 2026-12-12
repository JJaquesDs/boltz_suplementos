import {http} from "../../api/http.ts";

export type LoginInput = {
    email: string,
    password: string,
}

export type AuthResponse = {
    accessToken: string;
}

export async function loginUser(data: LoginInput): Promise<AuthResponse>{

    const response = await http.post<AuthResponse>('auth/login', data);
    return response.data;

}