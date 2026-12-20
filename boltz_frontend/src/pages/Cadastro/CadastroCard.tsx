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
    error: string;
}

export function CadastroCard(
    {
        noEnvio,
        error,
    }: CadastroCardProps) {

    {/* use states */}
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [contato, setContato] = useState('');
    const [password, setPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [desacordoEnviado, setDesacordoEnviado] = useState(false);
    const [loading, setLoading] = useState(false);

    const desacordoTempoReal =
        confirmarPassword.length > 0 && password !== confirmarPassword;

    const mensagemDesacordo =
        desacordoTempoReal || desacordoEnviado ? "As senhas não coincidem." : "";

    const mensagemErro = mensagemDesacordo || error;

    async function processarFormEnvio(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (password !== confirmarPassword) {
            setDesacordoEnviado(true);
            return;
        }

        setDesacordoEnviado(false);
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
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (desacordoEnviado) setDesacordoEnviado(false);
                        }}
                    />

                    <FormCampos
                        id="confirmPassword"
                        label="Confirmar senha"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Digite a senha novamente"
                        value={confirmarPassword}
                        onChange={(e) => {
                            setConfirmarPassword(e.target.value);
                            if (desacordoEnviado) setDesacordoEnviado(false);
                        }}
                    />

                    {mensagemErro && (
                        <p role="alert" className="text-danger text-xs mt-1">
                            {mensagemErro}
                        </p>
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