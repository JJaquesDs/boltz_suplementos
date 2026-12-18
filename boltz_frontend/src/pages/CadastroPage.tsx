import axios from 'axios';
import { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/getErrorMessage'
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { createUser } from '../features/users/apiUsers';
import { cadastroSchema } from '../features/users/schemas/cadastroSchema'
import type { CadastroForm } from '../features/users/schemas/cadastroSchema'

export function CadastroPage() {
    const navigate = useNavigate();
    const [erroGeral, setErroGeral] = useState('');

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<CadastroForm>({
        resolver: zodResolver(cadastroSchema),
        defaultValues: { name: '', email: '', contato: '', password: '', confirmarSenha: '' },
    });

    async function onSubmit(dados: CadastroForm) {
        setErroGeral('');
        try {
            await createUser({
                name: dados.name,
                email: dados.email,
                contato: dados.contato.replace(/\D/g, ''),   // só dígitos
                password: dados.password,                    // confirmarSenha NÃO vai
            });
            navigate('/login', { state: { cadastroOk: true } });
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                setError('email', { message: 'Este email já está cadastrado' });
                return;
            }
            setErroGeral(getErrorMessage(error));
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <h1>Criar conta</h1>

            <label htmlFor="name">Nome</label>
            <input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register('name')} />
            {errors.name && <p role="alert">{errors.name.message}</p>}

            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
            {errors.email && <p role="alert">{errors.email.message}</p>}

            <label htmlFor="contato">Contato</label>
            <input id="contato" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.contato} {...register('contato')} />
            {errors.contato && <p role="alert">{errors.contato.message}</p>}

            <label htmlFor="password">Senha</label>
            <input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')}/>
            {errors.password && <p role="alert">{errors.password.message}</p>}

            <label htmlFor="confirmar-senha">Confirmar Senha</label>
            <input id="confirmar-senha" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmarSenha} {...register('confirmarSenha')}/>
            {errors.confirmarSenha && <p role="alert">{errors.confirmarSenha.message}</p>}

            {erroGeral && <p role="alert">{erroGeral}</p>}

            <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Criando...' : 'Criar conta'}
            </button>

            <p>Já tem conta? <Link to="/login">Entrar</Link></p>
        </form>
    );
}