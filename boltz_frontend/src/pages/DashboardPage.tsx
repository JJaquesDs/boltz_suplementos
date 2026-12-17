import {useAuth} from "../features/auth/useAuth.ts";
import {useNavigate} from "react-router-dom";
import { getMe } from "../features/auth/apiAuth.ts"

export function DashboardPage() {
    const { user, logout } = useAuth();

    return (
        <main>
            <h1>Olá, {user?.name}</h1>
            <p>{user?.email} . {user?.role}</p>

            <button onClick={() => getMe().then((u) => console.log('ok', u.name))}>
                Testar chamada protegida
            </button>

            <button onClick={ () => logout() }>Sair</button>
        </main>
    );
}