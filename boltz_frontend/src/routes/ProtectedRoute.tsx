import {useAuth} from "../features/auth/useAuth.ts";
import {Navigate, Outlet, useLocation} from "react-router-dom";
import {TelaCarregando} from "../components/TelaCarregando.tsx";

export function ProtectedRoute() {

    const { status } = useAuth()
    const location = useLocation()

    if(status === 'loading') return <TelaCarregando/>

    if(status === 'unauthenticated') {
        return <Navigate to="/login" replace state={
            {origem: location.pathname}
        }/>
    }

    return <Outlet/>


}