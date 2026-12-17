import type {User} from "../users/apiUsers.ts";
import {type ReactNode, useCallback, useEffect, useMemo, useState} from "react";
import {AuthContext, type AuthStatus} from "./AuthContext.ts";
import {refreshSession} from "../../api/refreshSession.ts";
import {getMe, loginUser, logoutUser} from "./apiAuth.ts";
import {tokenStore} from "../../lib/tokenStore.ts";
import { aoExpirarSessao } from "../../lib/authEvents.ts"

export function AuthProvider({children}: { children: ReactNode }) {

    // estados
    const [user, setUser] = useState<User | null>(null);
    const [status, setStatus] = useState<AuthStatus>('loading');
    const [sessaoExpirada, setSessaoExpirada] = useState(false);


    // Ao abrir o app: tenta restaurar a sessão pelo cookie
    useEffect(() => {
        let cancelado = false;

        refreshSession()
            .then(() => getMe())
            .then((me) => {
                if (cancelado) return;
                setUser(me);
                setStatus('authenticated');
            })
            .catch(() => {
                if (!cancelado) setStatus('unauthenticated');
                tokenStore.set(null);
            });

        return () => {
            cancelado = true;
        };
    }, []);

    useEffect(() => {
        return aoExpirarSessao(() => {
            setUser(null);
            setStatus('unauthenticated');
            setSessaoExpirada(true);
        });
    }, []);

    //
    const login = useCallback(async (email: string, password: string) => {
        const {accessToken} = await loginUser({email, password});
        tokenStore.set(accessToken);
        try {
            setUser(await getMe());
            setStatus('authenticated');
            setSessaoExpirada(false);
        } catch (error) {
            tokenStore.set(null);   // não deixa um token "órfão" se o /me falhar
            throw error;
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } catch {
            // mesmo se a rede falhar, o usuário sai localmente
        }
        tokenStore.set(null);
        setUser(null);
        setStatus('unauthenticated');
    }, []);

    const value = useMemo(
        () => ({user, status, login, logout}),
        [user, status, login, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}