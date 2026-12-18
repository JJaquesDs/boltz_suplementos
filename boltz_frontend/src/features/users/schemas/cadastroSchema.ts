import { z } from 'zod';

export const cadastroSchema = z
    .object({
        name: z.string().trim().min(2, 'Informe seu nome').max(100, 'Nome muito longo'),
        email: z.string().trim().email('Email inválido').max(254, 'Email muito longo'),
        contato: z
            .string()
            .refine((v) => /^\d{11}$/.test(v.replace(/\D/g, '')), 'Informe DDD e número'),
        password: z.string().min(8, 'Mínimo de 8 caracteres').max(72, 'Máximo de 72 caracteres'),
        confirmarSenha: z.string(),
    })
    .refine((d) => d.password === d.confirmarSenha, {
        path: ['confirmarSenha'],
        message: 'As senhas não conferem',
    });

export type CadastroForm = z.infer<typeof cadastroSchema>;