// mobile/app/voice-modal.tsx
import { useRouter } from 'expo-router';
import React from 'react';
import { VoiceMealView } from '@/features/meals/VoiceMealView';

export default function VoiceModalScreen() {
    const router = useRouter();
    return <VoiceMealView onClose={() => router.back()} />;
}