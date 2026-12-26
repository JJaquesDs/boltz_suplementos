import { Link } from 'react-router-dom';
import { AuthCard } from '../../components/layouts/AuthCard.tsx';
import EnviarButton from '../../components/ui/EnviarButton';
import { FormCampos } from '../../components/layouts/FormCampos.tsx';
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {type LoginForm, loginSchema} from "../../features/users/schemas/loginSchema.ts";

export interface LoginCardProps {
    noEnvio: (email: string, password: string) => Promise<void>;
    sessaoExpirada?: boolean;
    cadastroOk?: boolean;
    errosServidor: string[];
}

export function LoginCard({
                              noEnvio,
                              sessaoExpirada,
                              cadastroOk,
                              errosServidor
}: LoginCardProps) {

     const {
         register,
         handleSubmit,
         formState: { errors, isSubmitting }
     } = useForm({
         resolver: zodResolver(loginSchema),
         defaultValues: { email: '', password: '' }
     });

     async function aoEnviar(dados: LoginForm){
         await noEnvio(dados.email, dados.password)
     }

    return (
        <section className="flex justify-center mt-8">

            {/* Card componente*/}
            <AuthCard title="Entrar" subtitle="Acesse sua conta">
                <form
                    onSubmit={handleSubmit(aoEnviar)}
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
                        error={errors.email?.message}
                        {...register('email')}
                    />

                    <FormCampos
                        id="password"
                        label="Senha"
                        type="password"
                        autoComplete="current-password"
                        placeholder="*******"
                        error={errors.password?.message}
                        {...register('password')}
                    />

                    {errosServidor?.length > 0 && (
                        <ul role="alert" className="text-red-500 text-xs mt-1">
                            {errosServidor.map((erro, i) => (
                                <li key={`${erro}-${i}`}>{erro}</li>
                            ))}
                        </ul>
                    )}

                    {/* div botão enviar e criar conta */}
                    <div className="flex flex-col items-center my-2 text-brand-ink">
                        <EnviarButton
                            size="lg"
                            loading={isSubmitting}
                            className="bg-brand"
                            text="Enviar"
                            type="submit"
                        />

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