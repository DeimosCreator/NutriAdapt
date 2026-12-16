import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import { useAuthStore } from '../store/authStore';
import { Platform } from 'react-native';

export const LAB_TASK_STATUS = {
    PENDING: 0,
    PROCESSING: 1,
    COMPLETED: 2,
    FAILED: 3,
} as const;

export interface LabTaskState {
    taskId: string;
    userId: string;
    status: number;
    reportId?: number | string | null;
    errorMessage?: string | null;
}

export interface UploadFilePayload {
    uri: string;
    name: string;
    mimeType: string;
}

function normalizeFilePayload(file: UploadFilePayload): UploadFilePayload {
    const name = file.name.trim() || `file-${Date.now()}.jpg`;
    const mimeType = file.mimeType.includes('/')
        ? file.mimeType.trim()
        : 'application/octet-stream';

    return {
        uri: file.uri,
        name,
        mimeType,
    };
}

export function buildFileFormData(file: UploadFilePayload): FormData {
    const normalized = normalizeFilePayload(file);
    const formData = new FormData();
    const rnFile = {
        uri: normalized.uri,
        name: normalized.name,
        type: normalized.mimeType,
    };
    formData.append('file', rnFile as unknown as Blob);
    return formData;
}

function extractUploadErrorMessage(data: unknown, status: number): string {
    if (typeof data === 'string' && data.length > 0) {
        return data;
    }

    if (typeof data === 'object' && data !== null) {
        const record = data as Record<string, unknown>;
        const errorsObj = record.errors;
        if (typeof errorsObj === 'object' && errorsObj !== null) {
            const parts: string[] = [];
            for (const [field, value] of Object.entries(
                errorsObj as Record<string, unknown>,
            )) {
                if (Array.isArray(value)) {
                    const msg = value
                        .filter((item): item is string => typeof item === 'string')
                        .join(', ');
                    if (msg) parts.push(`${field}: ${msg}`);
                } else if (typeof value === 'string' && value.length > 0) {
                    parts.push(`${field}: ${value}`);
                }
            }
            if (parts.length > 0) return parts.join('\n');
        }

        for (const key of ['detail', 'message', 'title', 'error']) {
            const val = record[key];
            if (typeof val === 'string' && val.length > 0) return val;
        }
    }

    return `Ошибка загрузки (${status})`;
}

function parseUploadResponse(rawText: string): unknown {
    if (!rawText) return null;
    try {
        return JSON.parse(rawText) as unknown;
    } catch {
        return rawText;
    }
}

function uploadViaXhr<T>(
    url: string,
    formData: FormData,
    token: string | null,
): Promise<T> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url);
        xhr.timeout = 30000;
        xhr.setRequestHeader('Accept', 'application/json');
        if (token) {
            xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        }

        xhr.onload = () => {
            const parsed = parseUploadResponse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(parsed as T);
                return;
            }
            reject(new Error(extractUploadErrorMessage(parsed, xhr.status)));
        };

        xhr.onerror = () => {
            reject(new Error('Нет связи с сервером. Проверьте сеть и адрес API'));
        };

        xhr.ontimeout = () => {
            reject(new Error('Превышено время ожидания загрузки файла'));
        };

        xhr.send(formData);
    });
}

export async function uploadMultipartFile<T>(
    endpoint: string,
    file: UploadFilePayload,
): Promise<T> {
    const baseUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
    if (!baseUrl) {
        throw new Error('EXPO_PUBLIC_API_URL не задан в .env');
    }

    const normalizedFile = normalizeFilePayload(file);
    const token = useAuthStore.getState().accessToken;
    const url = `${baseUrl}${endpoint}`;

    if (Platform.OS !== 'web') {
        const formData = buildFileFormData(normalizedFile);
        return uploadViaXhr<T>(url, formData, token);
    }

    const fileResponse = await fetch(normalizedFile.uri);
    const blob = await fileResponse.blob();
    const formData = new FormData();
    formData.append('file', blob, normalizedFile.name);

    const headers: Record<string, string> = {
        Accept: 'application/json',
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
    });

    const parsed = parseUploadResponse(await response.text());
    if (!response.ok) {
        throw new Error(extractUploadErrorMessage(parsed, response.status));
    }

    return parsed as T;
}

export async function fetchTaskStatus(taskId: string): Promise<LabTaskState> {
    const { data } = await apiClient.get<LabTaskState>(`/api/tasks/${taskId}`);
    return data;
}

export function isTaskFinished(task?: LabTaskState): boolean {
    if (!task) return false;
    return (
        task.status === LAB_TASK_STATUS.COMPLETED ||
        task.status === LAB_TASK_STATUS.FAILED ||
        Boolean(task.errorMessage)
    );
}

export function useTaskPolling(taskId: string | null) {
    return useQuery({
        queryKey: ['task', taskId],
        queryFn: () => fetchTaskStatus(taskId ?? ''),
        enabled: Boolean(taskId),
        refetchInterval: (query) => {
            if (isTaskFinished(query.state.data)) {
                return false;
            }
            return 2000;
        },
    });
}