// mobile/src/shared/api/tasks.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';

export type AsyncTaskStatus =
    | 'pending'
    | 'processing'
    | 'completed'
    | 'failed';

export interface AsyncTaskResponse {
    taskId: string;
    status: AsyncTaskStatus;
    result: Record<string, unknown> | null;
    error: string | null;
}

export interface UploadTaskStartResponse {
    taskId: string;
}

export interface UploadFilePayload {
    uri: string;
    name: string;
    mimeType: string;
}

export function buildFileFormData(file: UploadFilePayload): FormData {
    const formData = new FormData();
    const rnFile = {
        uri: file.uri,
        name: file.name,
        type: file.mimeType,
    };
    formData.append('file', rnFile as unknown as Blob);
    return formData;
}

export async function fetchTaskStatus(
    taskId: string,
): Promise<AsyncTaskResponse> {
    const { data } = await apiClient.get<AsyncTaskResponse>(
        `/api/tasks/${taskId}`,
    );
    return data;
}

export function useTaskPolling(taskId: string | null) {
    return useQuery({
        queryKey: ['task', taskId],
        queryFn: () => fetchTaskStatus(taskId ?? ''),
        enabled: Boolean(taskId),
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            if (status === 'completed' || status === 'failed') {
                return false; // Останавливаем опрос, когда задача завершена
            }
            return 2000;
        },
    });
}