// mobile/app/labs-upload-modal.tsx
import { useRouter } from 'expo-router';
import React from 'react';
import { LabUploadView } from '@/features/labs/LabUploadView';

export default function LabsUploadModalScreen() {
    const router = useRouter();
    return <LabUploadView onClose={() => router.back()} />;
}