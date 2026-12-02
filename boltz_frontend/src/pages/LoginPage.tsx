import type { SubmitEvent } from "react";
import {useState} from "react";
import {loginUser} from "../features/auth/apiAuth.ts";
import {getErrorMessage} from "../api/getErrorMessage.ts";

export const LoginPage = () => {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event?.preventDefault();
        setError('')
        setLoading(true);

        try{
            await loginUser({ email, password })

            alert('Login com sucesso')
        } catch (error) {
            getErrorMessage(error)
        } finally {
            setLoading(false);
        }



    }

    return (
        <form onSubmit={handleSubmit}>

            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)}/>

            {error && <p>{error}</p>}

            <button type="submit" disabled={loading}>
                {loading ? 'Enviando...' : 'Entrar'}
            </button>

        </form>
    )

}