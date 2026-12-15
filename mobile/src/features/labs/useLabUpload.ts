// mobile/src/features/labs/useLabUpload.ts
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import {
    buildFileFormData,
    UploadFilePayload,
    UploadTaskStartResponse,
} from '@/shared/api/tasks';

async function uploadLabDocument(
    file: UploadFilePayload,
): Promise<UploadTaskStartResponse> {
    const formData = buildFileFormData(file);
    const { data } = await apiClient.post<UploadTaskStartResponse>(
        '/api/labs/upload',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        },
    );
    return data;
}

export function useLabUpload() {
    return useMutation({
        mutationFn: uploadLabDocument,
    });
}