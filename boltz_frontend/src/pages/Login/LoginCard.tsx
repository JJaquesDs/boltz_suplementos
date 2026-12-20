import { useState, type SubmitEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard } from '../../components/layouts/AuthCard.tsx';
import EnviarButton from '../../components/ui/EnviarButton';
import { FormCampos } from '../../components/layouts/FormCampos.tsx';

export interface LoginCardProps {
    noEnvio: (email: string, password: string) => Promise<void>;
    error: string[];
    sessaoExpirada?: boolean;
    cadastroOk?: boolean;
}

export function LoginCard({
                              noEnvio,
                              error,
                              sessaoExpirada,
                              cadastroOk,
                          }: LoginCardProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function processarFormEnvio(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);

        try {
            await noEnvio(email, password);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="flex justify-center mt-8">

            {/* Card componente*/}
            <AuthCard title="Entrar" subtitle="Acesse sua conta">
                <form
                    onSubmit={processarFormEnvio}
                    className="flex flex-col gap-y-1 font-semibold text-sm
                    "
                >
                    {sessaoExpirada && (
                        <p role="alert">Sua sessão expirou. Entre novamente.</p>
                    )}

                    {cadastroOk && (
                        <p role="status">Conta criada! Entre com seu email e senha.</p>
                    )}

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
                        id="password"
                        label="Senha"
                        type="password"
                        autoComplete="current-password"
                        placeholder="*******"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error.length > 0 && (
                        <ul className="mt-3 space-y-1 text-sm text-danger">
                            {error.map((msg, index) => (
                                <li key={`${index}-${msg}`}>• {msg}</li>
                            ))}
                        </ul>
                    )}

                    {/* div botão enviar e criar conta */}
                    <div className="flex flex-col items-center my-2 text-lg font-semibold text-brand-ink">
                        <EnviarButton
                            loading={loading}
                            className="
                            cursor-pointer bg-focus
                            rounded-sm
                            h-10 w-full
                        "
                        >
                            Entrar
                        </EnviarButton>

                        <p className="text-sm text-ink mt-2">
                            Não tem conta?
                            <Link to="/cadastro" className="text-focus underline ml-1" >
                                Criar conta
                            </Link>
                        </p>

                    </div>
                </form>
            </AuthCard>
        </section>

    );
}

export default LoginCard;