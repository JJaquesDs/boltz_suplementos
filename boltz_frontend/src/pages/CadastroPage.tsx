import {useState} from "react";
import type { SubmitEvent } from "react";
import {createUser} from "../features/users/apiUsers.ts";
import {getErrorMessage} from "../api/getErrorMessage.ts";


export const CadastroPage = () => {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [erro, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event?.preventDefault();
        setError('');
        setLoading(true);


        try {
            await createUser({name, email, password})

            alert("Cadastrado com sucesso"); // provisório
        } catch (err) {
            getErrorMessage(err);
        } finally {
            setLoading(false); // roda sempre, se deu certo ou não
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
            <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />

            {erro && <p>{erro}</p>}

            <button type="submit" disabled={loading}>
                {loading ? 'Enviando...' : 'Cadastrar'}
            </button>
        </form>
    )





}