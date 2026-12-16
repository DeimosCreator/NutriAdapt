// mobile/src/features/auth/authApi.ts
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { apiClient } from '@/shared/api/client';
import { useAuthStore } from '@/shared/store/authStore';
import { LoginFormValues, RegisterFormValues } from './authSchemas';

interface ExtractedTokens {
    accessToken: string;
    refreshToken: string | null;
}

function readStringField(
    obj: Record<string, unknown>,
    keys: readonly string[],
): string | null {
    for (const key of keys) {
        const val = obj[key];
        if (typeof val === 'string' && val.length > 0) {
            return val;
        }
    }
    return null;
}

function extractValidationErrors(
    record: Record<string, unknown>,
): string | null {
    const errorsObj = record.errors;
    if (typeof errorsObj !== 'object' || errorsObj === null) {
        return null;
    }

    const messages: string[] = [];
    for (const [field, value] of Object.entries(
        errorsObj as Record<string, unknown>,
    )) {
        if (Array.isArray(value)) {
            const text = value
                .filter((item): item is string => typeof item === 'string')
                .join(', ');
            if (text) messages.push(`${field}: ${text}`);
        } else if (typeof value === 'string' && value.length > 0) {
            messages.push(`${field}: ${value}`);
        }
    }

    return messages.length > 0 ? messages.join('\n') : null;
}

function extractTokens(data: unknown): ExtractedTokens | null {
    if (typeof data === 'string' && data.length > 0) {
        return { accessToken: data, refreshToken: null };
    }

    if (typeof data === 'object' && data !== null) {
        const record = data as Record<string, unknown>;
        const accessToken = readStringField(record, [
            'accessToken',
            'access_token',
            'token',
        ]);
        if (!accessToken) return null;

        const refreshToken = readStringField(record, [
            'refreshToken',
            'refresh_token',
        ]);
        return { accessToken, refreshToken };
    }

    return null;
}

export function getAuthErrorMessage(error: unknown): string {
    if (isAxiosError(error)) {
        const data: unknown = error.response?.data;

        if (typeof data === 'string' && data.length > 0) {
            return data;
        }

        if (typeof data === 'object' && data !== null) {
            const record = data as Record<string, unknown>;
            const validationMsg = extractValidationErrors(record);
            if (validationMsg) return validationMsg;

            const msg = readStringField(record, [
                'detail',
                'message',
                'title',
                'error_description',
                'error',
            ]);
            if (msg) return msg;
        }

        if (error.response?.status === 401) {
            return 'Неверный логин или пароль';
        }
        if (error.response?.status === 409) {
            return 'Пользователь с таким логином или email уже существует';
        }
        if (!error.response) {
            return 'Нет связи с сервером. Проверьте сеть и адрес API';
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Произошла ошибка. Попробуйте ещё раз';
}

export async function loginUser(
    payload: LoginFormValues,
): Promise<ExtractedTokens> {
    const { data } = await apiClient.post<unknown>('/api/users/login', payload);
    const tokens = extractTokens(data);

    if (!tokens) {
        throw new Error('Сервер не вернул токен доступа');
    }

    return tokens;
}

export async function registerUser(
    payload: RegisterFormValues,
): Promise<ExtractedTokens | null> {
    const { data } = await apiClient.post<unknown>('/api/users/register', payload);
    const tokens = extractTokens(data);

    if (tokens) {
        return tokens;
    }

    return loginUser({
        username: payload.userName,
        password: payload.password,
    });
}

export function useLoginMutation() {
    const setTokens = useAuthStore((s) => s.setTokens);

    return useMutation({
        mutationFn: loginUser,
        onSuccess: async (tokens) => {
            await setTokens(tokens.accessToken, tokens.refreshToken);
        },
    });
}

export function useRegisterMutation() {
    const setTokens = useAuthStore((s) => s.setTokens);

    return useMutation({
        mutationFn: registerUser,
        onSuccess: async (tokens) => {
            if (tokens) {
                await setTokens(tokens.accessToken, tokens.refreshToken);
            }
        },
    });
}