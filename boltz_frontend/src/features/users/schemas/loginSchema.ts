import { z } from 'zod';

export const loginSchema = z
    .object({
        email: z.string().trim().email('Email inválido')
            .max(254, 'Email muito longo.'),
        password: z.string().min(8, 'Mínimo de 8 caracteres.')
            .max(72, 'Máximo de 72 caracteres.')
    });

export type LoginForm = z.infer<typeof loginSchema>;
