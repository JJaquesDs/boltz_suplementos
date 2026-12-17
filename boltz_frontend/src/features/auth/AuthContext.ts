import { createContext } from 'react';
import type {User} from "../users/apiUsers.ts";


export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export type AuthContextValue = {
    user: User | null;
    status: AuthStatus;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    sessaoExpirada: boolean;
};

export const AuthContext = createContext<AuthContextValue | null>(null);