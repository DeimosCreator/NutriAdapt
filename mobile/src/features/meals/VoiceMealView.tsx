// mobile/src/features/meals/VoiceMealView.tsx
import { Ionicons } from '@expo/vector-icons';
import {
    AudioModule,
    RecordingPresets,
    setAudioModeAsync,
    useAudioRecorder,
    useAudioRecorderState,
} from 'expo-audio';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuthErrorMessage } from '@/features/auth/authApi';
import {
    isTaskFinished,
    LAB_TASK_STATUS,
    useTaskPolling,
} from '@/shared/api/tasks';
import { ScreenGradient } from '@/shared/components/ScreenGradient';
import { colors, radius, spacing } from '@/shared/theme/tokens';
import { useAudioMealUpload } from './useAudioMealUpload';

interface VoiceMealViewProps {
    onClose: () => void;
}

function formatDuration(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function VoiceMealView({ onClose }: VoiceMealViewProps) {
    const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
    const recorderState = useAudioRecorderState(audioRecorder, 250);

    const [recordedUri, setRecordedUri] = useState<string | null>(null);
    const [recordedDurationMs, setRecordedDurationMs] = useState(0);
    const [permissionError, setPermissionError] = useState<string | null>(null);
    const [taskId, setTaskId] = useState<string | null>(null);

    const {
        mutateAsync: uploadAudio,
        isPending: isUploading,
        error: uploadError,
        reset: resetUpload,
    } = useAudioMealUpload();

    const { data: taskData, isFetching: isPolling } = useTaskPolling(taskId);

    const isRecording = recorderState.isRecording;
    const isProcessingTask = Boolean(taskId) && !isTaskFinished(taskData);

    const handleStartRecording = async () => {
        setPermissionError(null);
        resetUpload();
        setTaskId(null);

        const status = await AudioModule.requestRecordingPermissionsAsync();
        if (!status.granted) {
            setPermissionError(
                'Нужен доступ к микрофону, чтобы записать приём пищи.',
            );
            return;
        }

        await setAudioModeAsync({
            playsInSilentMode: true,
            allowsRecording: true,
        });

        setRecordedUri(null);
        setRecordedDurationMs(0);
        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
    };

    const handleStopRecording = async () => {
        const durationSnapshot = recorderState.durationMillis;
        await audioRecorder.stop();
        if (audioRecorder.uri) {
            setRecordedUri(audioRecorder.uri);
            setRecordedDurationMs(durationSnapshot);
        }
    };

    const handleReset = () => {
        setRecordedUri(null);
        setRecordedDurationMs(0);
        setTaskId(null);
        resetUpload();
    };

    const handleSendAudio = async () => {
        if (!recordedUri) return;
        try {
            const response = await uploadAudio({
                uri: recordedUri,
                name: `meal-${Date.now()}.m4a`,
                mimeType: 'audio/m4a',
            });
            setTaskId(response.taskId);
        } catch {
            // Ошибка отображается через uploadError
        }
    };

    const activeDuration = isRecording
        ? recorderState.durationMillis
        : recordedDurationMs;

    return (
        <ScreenGradient>
            <SafeAreaView style={styles.safeArea}>
                {/* Верхняя панель */}
                <View style={styles.header}>
                    <Pressable style={styles.closeButton} onPress={onClose}>
                        <Ionicons name="close" size={24} color={colors.white} />
                    </Pressable>
                    <Text style={styles.headerTitle}>Голосовой ввод</Text>
                    <View style={styles.spacer42} />
                </View>

                <View style={styles.content}>
                    {/* Подсказка */}
                    <View style={styles.hintCard}>
                        <Text style={styles.hintTitle}>Скажите, что вы съели</Text>
                        <Text style={styles.hintSubtitle}>
                            Например: «На обед съел 200 грамм гречки, куриную грудку и салат
                            из огурцов»
                        </Text>
                    </View>

                    {/* Центр с кнопкой микрофона и таймером */}
                    <View style={styles.recorderCenter}>
                        <Text style={styles.timerText}>
                            {formatDuration(activeDuration)}
                        </Text>

                        <Pressable
                            onPress={() => {
                                if (isRecording) {
                                    void handleStopRecording();
                                } else if (!recordedUri) {
                                    void handleStartRecording();
                                }
                            }}
                            disabled={Boolean(recordedUri) || isUploading || isProcessingTask}
                            style={({ pressed }) => [
                                styles.micOuter,
                                isRecording && styles.micOuterRecording,
                                recordedUri && styles.micOuterDone,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Ionicons
                                name={
                                    isRecording
                                        ? 'stop'
                                        : recordedUri
                                            ? 'checkmark'
                                            : 'mic'
                                }
                                size={40}
                                color={colors.white}
                            />
                        </Pressable>

                        <Text style={styles.statusHint}>
                            {isRecording
                                ? 'Идёт запись... Нажмите, чтобы остановить'
                                : recordedUri
                                    ? 'Запись готова к отправке'
                                    : 'Нажмите на микрофон для начала'}
                        </Text>
                    </View>

                    {/* Ошибки или результат распознавания */}
                    {permissionError ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{permissionError}</Text>
                        </View>
                    ) : null}

                    {uploadError ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>
                                {getAuthErrorMessage(uploadError)}
                            </Text>
                        </View>
                    ) : null}

                    {taskData ? (
                        <View style={styles.resultCard}>
                            <Text style={styles.resultTitle}>
                                {taskData.status === LAB_TASK_STATUS.COMPLETED
                                    ? 'Блюдо распознано!'
                                    : taskData.status === LAB_TASK_STATUS.FAILED
                                        ? 'Не удалось распознать'
                                        : 'Распознаём речь и считаем КБЖУ...'}
                            </Text>
                            {isPolling || isProcessingTask ? (
                                <ActivityIndicator color={colors.primary} />
                            ) : taskData.errorMessage ? (
                                <Text style={styles.errorText}>
                                    {taskData.errorMessage}
                                </Text>
                            ) : (
                                <Text style={styles.resultSubtitle}>
                                    {`Задача выполнена (ID отчёта: ${taskData.reportId ?? '—'})`}
                                </Text>
                            )}
                        </View>
                    ) : null}

                    {/* Нижние кнопки после записи */}
                    {recordedUri ? (
                        <View style={styles.actionsRow}>
                            <Pressable
                                onPress={handleReset}
                                disabled={isUploading || isProcessingTask}
                                style={({ pressed }) => [
                                    styles.secondaryButton,
                                    pressed && styles.pressed,
                                ]}
                            >
                                <Ionicons name="refresh" size={18} color={colors.white} />
                                <Text style={styles.secondaryButtonText}>Перезаписать</Text>
                            </Pressable>

                            <Pressable
                                onPress={() => void handleSendAudio()}
                                disabled={isUploading || isProcessingTask}
                                style={({ pressed }) => [
                                    styles.primaryButton,
                                    pressed && styles.pressed,
                                    (isUploading || isProcessingTask) && styles.disabled,
                                ]}
                            >
                                {isUploading || isProcessingTask ? (
                                    <ActivityIndicator color={colors.white} />
                                ) : (
                                    <>
                                        <Ionicons
                                            name="cloud-upload-outline"
                                            size={18}
                                            color={colors.white}
                                        />
                                        <Text style={styles.primaryButtonText}>Распознать</Text>
                                    </>
                                )}
                            </Pressable>
                        </View>
                    ) : (
                        <View style={styles.actionsPlaceholder} />
                    )}
                </View>
            </SafeAreaView>
        </ScreenGradient>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: 12,
    },
    closeButton: {
        width: 42,
        height: 42,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    spacer42: {
        width: 42,
    },
    content: {
        flex: 1,
        padding: spacing.lg,
        justifyContent: 'space-between',
    },
    hintCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 6,
    },
    hintTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    hintSubtitle: {
        fontSize: 13,
        lineHeight: 19,
        color: colors.textSecondary,
    },
    recorderCenter: {
        alignItems: 'center',
        gap: 18,
    },
    timerText: {
        fontSize: 38,
        fontWeight: '700',
        color: colors.textPrimary,
        fontVariant: ['tabular-nums'],
    },
    micOuter: {
        width: 112,
        height: 112,
        borderRadius: 56,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 12,
    },
    micOuterRecording: {
        backgroundColor: colors.error,
        shadowColor: colors.error,
    },
    micOuterDone: {
        backgroundColor: '#10B981',
        shadowColor: '#10B981',
    },
    statusHint: {
        fontSize: 14,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    errorBox: {
        backgroundColor: colors.errorLight,
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: radius.md,
        padding: 12,
    },
    errorText: {
        fontSize: 13,
        color: colors.error,
    },
    resultCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 8,
    },
    resultTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    resultSubtitle: {
        fontSize: 13,
        color: colors.textSecondary,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    actionsPlaceholder: {
        height: 52,
    },
    secondaryButton: {
        flex: 1,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    secondaryButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.white,
    },
    primaryButton: {
        flex: 1,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    primaryButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.white,
    },
    pressed: {
        opacity: 0.85,
        transform: [{ scale: 0.97 }],
    },
    disabled: {
        opacity: 0.6,
    },
});