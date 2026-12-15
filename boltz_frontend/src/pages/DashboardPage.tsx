import {useAuth} from "../features/auth/useAuth.ts";
import {useNavigate} from "react-router-dom";

export function DashboardPage() {
    const { user, logout } = useAuth();

    return (
        <main>
            <h1>Olá, {user?.name}</h1>
            <p>{user?.email} . {user?.role}</p>
            <button onClick={ () => logout() }>Sair</button>
        </main>
    );
}