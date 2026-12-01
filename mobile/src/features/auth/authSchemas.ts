// mobile/src/features/auth/authSchemas.ts
import * as z from 'zod';

export const registerSchema = z.object({
    firstName: z.string().trim().min(1, 'Введите имя'),
    lastName: z.string().trim().min(1, 'Введите фамилию'),
    userName: z
        .string()
        .trim()
        .min(3, 'Минимум 3 символа')
        .regex(/^[a-zA-Z0-9._-]+$/, 'Только латиница, цифры и . _ -'),
    email: z
        .string()
        .trim()
        .min(1, 'Введите email')
        .pipe(z.email('Некорректный формат email')),
    password: z.string().min(6, 'Минимум 6 символов'),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
    username: z.string().trim().min(1, 'Введите логин'),
    password: z.string().min(1, 'Введите пароль'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;