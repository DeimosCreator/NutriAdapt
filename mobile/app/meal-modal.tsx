import { useRouter } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { getAuthErrorMessage } from '@/features/auth/authApi';
import { MealCameraView } from '@/features/meals/MealCameraView';
import { usePhotoMealUpload } from '@/features/meals/usePhotoMealUpload';

export default function MealModalScreen() {
    const router = useRouter();
    const { mutateAsync: uploadPhoto, isPending } = usePhotoMealUpload();

    const handlePhotoConfirmed = async (photoUri: string) => {
        try {
            await uploadPhoto({
                uri: photoUri,
                name: `meal-${Date.now()}.jpg`,
                mimeType: 'image/jpeg',
            });

            Alert.alert('Готово', 'Блюдо добавлено в дневник питания!', [
                {
                    text: 'Ок',
                    onPress: () => router.back(),
                },
            ]);
        } catch (error: unknown) {
            Alert.alert('Ошибка отправки', getAuthErrorMessage(error));
        }
    };

    return (
        <MealCameraView
            onClose={() => router.back()}
            onPhotoConfirmed={(uri) => void handlePhotoConfirmed(uri)}
            isUploading={isPending}
        />
    );
}