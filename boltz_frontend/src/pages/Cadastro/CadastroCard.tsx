import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cadastroSchema, type CadastroForm } from '../../features/users/schemas/cadastroSchema.ts';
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

export function CadastroCard({ noEnvio, errosServidor }: CadastroCardProps) {

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(cadastroSchema),
        defaultValues: { name: '', email: '', contato: '', password: '', confirmarSenha: '' },
    });

    async function aoEnviar(dados: CadastroForm) {
        await noEnvio(dados.name, dados.email, dados.contato.replace(/\D/g, ''), dados.password);
    }



    return (
        <section className="flex justify-center mt-8">
            <AuthCard title="Cadastrar" subtitle="Cadastrar sua conta">
                <form onSubmit={handleSubmit(aoEnviar)} noValidate
                      className="flex flex-col gap-y-1 font-semibold text-sm"
                >
                    <FormCampos
                        id="nome"
                        label="Nome"
                        type="text"
                        autoComplete="off"
                        placeholder="Digite seu nome"
                        error={errors.name?.message}
                        {...register('name')}
                    />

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
                        id="contato"
                        label="Contato"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Digite seu contato (com DDD)"
                        error={errors.contato?.message}
                        {...register('contato')}
                    />

                    <FormCampos
                        id="password"
                        label="Senha"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Senha (min. 8 dígitos)"
                        error={errors.password?.message}
                        {...register('password')}
                    />

                    <FormCampos
                        id="confirmPassword"
                        label="Confirmar senha"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Digite a senha novamente"
                        error={errors.confirmarSenha?.message}
                        {...register('confirmarSenha')}
                    />

                    {errosServidor?.length > 0 && (
                        <ul role="alert" className="text-red-500 text-xs mt-1">
                            {errosServidor.map((erro, i) => (
                                <li key={`${erro}-${i}`}>{erro}</li>
                            ))}
                        </ul>
                    )}

                    <div className="flex flex-col items-center my-2 text-lg font-semibold text-brand-ink">
                        <EnviarButton
                            type="submit"
                            size="lg"
                            text="Enviar"
                            loading={isSubmitting}
                            disabled={isSubmitting}
                            className="bg-brand"
                        />
                    </div>


                </form>
            </AuthCard>
        </section>
    )

}

export default CadastroCard;