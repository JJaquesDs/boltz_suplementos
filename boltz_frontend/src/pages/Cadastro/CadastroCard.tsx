import { useState, type SubmitEvent } from "react";
import {AuthCard} from "../../components/layouts/AuthCard.tsx";
import {FormCampos} from "../../components/layouts/FormCampos.tsx";
import EnviarButton from "../../components/ui/EnviarButton.tsx";

export interface CadastroCardProps {
    noEnvio: (
        nome: string,
        email: string,
        contato: string,
        password: string,
    ) => Promise<void>;
    errosServidor: string[];
}

export function CadastroCard({
        noEnvio,
        errosServidor,
    }: CadastroCardProps) {

    {/* use states */}
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [contato, setContato] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');

    const [tentouEnviar, setTentouEnviar] = useState(false);
    const [loading, setLoading] = useState(false);

    const senhasDiferentes =
        confirmarPassword.length > 0 && password !== confirmarPassword;

    const erroConfirmacaoSenha =
        senhasDiferentes || (tentouEnviar && password !== confirmarPassword)
            ? "As senhas não coincidem."
            : null;

    const todosOsErros: string[] = [
        ...(erroConfirmacaoSenha ? [erroConfirmacaoSenha] : []),
        ...errosServidor,
    ];

    async function processarFormEnvio(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setTentouEnviar(true);

        if (password !== confirmarPassword) {
            return;
        }

        setLoading(true)

        try {
            await noEnvio(
                nome,
                email,
                contato,
                password,
            )
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="flex justify-center mt-8">
            <AuthCard title="Cadastrar" subtitle="Cadastrar sua conta">
                <form onSubmit={processarFormEnvio}
                      className="flex flex-col gap-y-1 font-semibold text-sm"
                >
                    <FormCampos
                        id="nome"
                        label="Nome"
                        type="text"
                        autoComplete="off"
                        placeholder="Digite seu nome"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                    />

                    <FormCampos
                        id="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        placeholder="seu-email@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <FormCampos
                        id="contato"
                        label="Contato"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Digite seu contato (com DDD)"
                        value={contato}
                        onChange={(e) => setContato(e.target.value)}
                    />

                    <FormCampos
                        id="password"
                        label="Senha"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Senha (min. 8 dígitos)"
                        value={password}
                        onChange={
                            (e) =>
                                setPassword(e.target.value)
                        }
                    />

                    <FormCampos
                        id="confirmPassword"
                        label="Confirmar senha"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Digite a senha novamente"
                        value={confirmarPassword}
                        onChange={
                            (e) =>
                                setConfirmarPassword(e.target.value)
                        }
                    />

                    {todosOsErros.length > 0 && (
                        <ul
                            role="alert"
                            className="text-danger text-xs mt-1 space-y-0.5 list-disc pl-4"
                        >
                            {todosOsErros.map((msg, index) => (
                                <li key={`${index}-${msg}`}>{msg}</li>
                            ))}
                        </ul>
                    )}

                    <div className="flex flex-col items-center my-2 text-lg font-semibold text-brand-ink">
                        <EnviarButton
                            loading={loading}
                            disabled={loading}
                            className="
                                cursor-pointer bg-focus
                                rounded-sm
                                h-10 w-full
                        ">
                            Enviar
                        </EnviarButton>
                    </div>


                </form>
            </AuthCard>
        </section>
    )

}

export default CadastroCard;