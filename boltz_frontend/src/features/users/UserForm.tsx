import { updateUser, type User } from "./apiUsers.ts";
import {useState, type SubmitEvent} from "react";
import {getErrorMessage} from "../../api/getErrorMessage.ts";
import {FormCampos} from "../../components/layouts/FormCampos.tsx";
import EnviarButton from "../../components/ui/EnviarButton.tsx";
import SecondaryButton from "../../components/ui/SecondaryButton.tsx";


const CAMPOS = [
    ['name', 'Nome'], ['email', 'Email'],
    ['contato', 'Contato'], ['password', 'Senha']
] as const

type Props = {
    user: User | null;
    aoSalvar: () => void;
    aoCancelar: () => void
};

export function UserForm(
    { user, aoSalvar, aoCancelar }: Props
) {

    const [valores, setValores] = useState<Record<string, string>>(() =>
        Object.fromEntries(CAMPOS.map(([k]) => [k, String(user?.[k] ?? '')])));
    const [erros, setErros] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    async function salvar(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setErros([]);

        const dados = {
            name: valores.name,
            email: valores.email,
            contato: valores.contato,
            password: valores.password,
        };

        try {
            if(user){
                await updateUser(user.id, dados);
                aoSalvar();
            }
        } catch (error)  {
            setErros(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={salvar} className="rounded-card border border-line bg-surface p-5 text-sm">

            <h2 className="text-xl font-black">{'Alterar usuário'}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {CAMPOS.map(([k, rotulo]) => {
                    const texto =
                        k === 'name' ||
                        k === 'email' ||
                        k === 'contato' ||
                        k === 'password'

                    return (
                        <FormCampos key={k} id={k} label={rotulo}
                                    type={texto ? 'text' : 'password'} min={texto ? undefined : 0}
                                    value={valores[k]}
                                    onChange={
                            (e) => setValores({ ...valores, [k]: e.target.value })
                        } />
                    )
                })}
            </div>

            {erros.map((m) => <p key={m} role="alert" className="text-danger">{m}</p>)}
            <div className="mt-4 flex gap-2">
                <EnviarButton loading={loading} className="bg-brand" text="Enviar" type="submit" />

                <SecondaryButton text="Cancelar" onClick={aoCancelar}/>
            </div>
        </form>
    );
}