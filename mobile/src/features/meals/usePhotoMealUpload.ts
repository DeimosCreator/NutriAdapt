// mobile/src/features/meals/usePhotoMealUpload.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UploadFilePayload, uploadMultipartFile } from '@/shared/api/tasks';

async function uploadMealPhoto(file: UploadFilePayload): Promise<unknown> {
    return uploadMultipartFile<unknown>('/api/meals/photo', file);
}

export function usePhotoMealUpload() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: uploadMealPhoto,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['nutrition', 'today'] });
        },
    });
}