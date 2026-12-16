// mobile/src/features/meals/useAudioMealUpload.ts
import { useMutation } from '@tanstack/react-query';
import {
    LabTaskState,
    UploadFilePayload,
    uploadMultipartFile,
} from '@/shared/api/tasks';

async function uploadMealAudio(
    file: UploadFilePayload,
): Promise<LabTaskState> {
    return uploadMultipartFile<LabTaskState>('/api/meals/audio', file);
}

export function useAudioMealUpload() {
    return useMutation({
        mutationFn: uploadMealAudio,
    });
}