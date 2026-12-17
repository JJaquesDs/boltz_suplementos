import type { SubmitEvent } from "react";
import {useState} from "react";
import {getErrorMessage} from "../api/getErrorMessage.ts";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../features/auth/useAuth.ts";

export const LoginPage = () => {

    // estados
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, sessaoExpirada } = useAuth();
    const navigate = useNavigate();


    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event?.preventDefault();
        setError('')
        setLoading(true);

        try{
            await login(email, password);
            navigate('/dashboard');
        } catch (error) {
            getErrorMessage(error)
        } finally {
            setLoading(false);
        }



    }

    return (
        <form onSubmit={handleSubmit}>

            { sessaoExpirada && <p role="alert">Sua sessão expirou, Entre novamente.</p> }

            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)}/>

            {error && <p>{error}</p>}

            <button type="submit" disabled={loading}>
                {loading ? 'Enviando...' : 'Entrar'}
            </button>

        </form>
    )

}