// mobile/app/meal-modal.tsx
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert } from 'react-native';
import { MealCameraView } from '@/features/meals/MealCameraView';

export default function MealModalScreen() {
    const router = useRouter();

    const handlePhotoConfirmed = (photoUri: string) => {
        // Позже здесь отправим фото на бэкенд и запустим polling по taskId
        Alert.alert('Фото готово', `Снимок сохранён: ${photoUri}`, [
            {
                text: 'Ок',
                onPress: () => router.back(),
            },
        ]);
    };

    return (
        <MealCameraView
            onClose={() => router.back()}
            onPhotoConfirmed={handlePhotoConfirmed}
        />
    );
}