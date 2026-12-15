// mobile/src/features/meals/useAudioMealUpload.ts
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import {
    buildFileFormData,
    UploadFilePayload,
    UploadTaskStartResponse,
} from '@/shared/api/tasks';

async function uploadMealAudio(
    file: UploadFilePayload,
): Promise<UploadTaskStartResponse> {
    const formData = buildFileFormData(file);
    const { data } = await apiClient.post<UploadTaskStartResponse>(
        '/api/meals/audio',
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        },
    );
    return data;
}

export function useAudioMealUpload() {
    return useMutation({
        mutationFn: uploadMealAudio,
    });
}