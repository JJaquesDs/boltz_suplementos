import { useAuth } from "../features/auth/useAuth.ts";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { TelaCarregando } from "../components/TelaCarregando.tsx";

export function VisitanteRoute() {

    const { status } = useAuth()
    const location = useLocation()

    if (status === 'loading') return <TelaCarregando />

    if (status === 'authenticated'){

        const origem = (location.state as { origem?: string } | null)?.origem;
        const destino = origem?.startsWith('/') && !origem?.startsWith('//') ? origem : '/dashboard';

        return <Navigate to={destino} replace />
    }

    return <Outlet />

}