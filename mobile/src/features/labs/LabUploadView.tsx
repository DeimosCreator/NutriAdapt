import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuthErrorMessage } from '@/features/auth/authApi';
import {
    isTaskFinished,
    LAB_TASK_STATUS,
    UploadFilePayload,
    useTaskPolling,
} from '@/shared/api/tasks';
import { ScreenGradient } from '@/shared/components/ScreenGradient';
import { colors, radius, spacing } from '@/shared/theme/tokens';
import { useLabReport, useLabUpload } from './useLabUpload';

interface LabUploadViewProps {
    onClose: () => void;
}

interface SelectedLabFile extends UploadFilePayload {
    sizeBytes?: number;
    isImage: boolean;
}

function formatBytes(bytes?: number): string {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) {
        return `${Math.round(bytes / 1024)} КБ`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

export function LabUploadView({ onClose }: LabUploadViewProps) {
    const [selectedFile, setSelectedFile] = useState<SelectedLabFile | null>(null);
    const [pickerError, setPickerError] = useState<string | null>(null);
    const [taskId, setTaskId] = useState<string | null>(null);

    const {
        mutateAsync: uploadLab,
        isPending: isUploading,
        error: uploadError,
        reset: resetUpload,
    } = useLabUpload();

    const { data: taskData, isFetching: isPolling } = useTaskPolling(taskId);
    const isProcessingTask = Boolean(taskId) && !isTaskFinished(taskData);

    const { data: reportData, isLoading: isReportLoading } = useLabReport(
        taskData?.status === LAB_TASK_STATUS.COMPLETED
            ? taskData.reportId
            : undefined,
    );

    const handlePickDocument = async () => {
        setPickerError(null);
        resetUpload();
        setTaskId(null);

        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'image/*'],
                copyToCacheDirectory: true,
                multiple: false,
            });

            if (result.canceled || !result.assets[0]) return;

            const asset = result.assets[0];
            const mimeType = asset.mimeType ?? 'application/pdf';

            setSelectedFile({
                uri: asset.uri,
                name: asset.name,
                mimeType,
                sizeBytes: asset.size,
                isImage: mimeType.startsWith('image/'),
            });
        } catch {
            setPickerError('Не удалось открыть проводник файлов');
        }
    };

    const handlePickImage = async () => {
        setPickerError(null);
        resetUpload();
        setTaskId(null);

        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                quality: 0.9,
            });

            if (result.canceled || !result.assets[0]) return;

            const asset = result.assets[0];
            const rawMime = asset.mimeType?.trim();
            const mimeType =
                rawMime && rawMime.includes('/') ? rawMime : 'image/jpeg';
            const rawName = asset.fileName?.trim();
            const fileName = rawName
                ? rawName.includes('.')
                    ? rawName
                    : `${rawName}.jpg`
                : `lab-${Date.now()}.jpg`;

            setSelectedFile({
                uri: asset.uri,
                name: fileName,
                mimeType,
                sizeBytes: asset.fileSize,
                isImage: true,
            });
        } catch {
            setPickerError('Не удалось открыть галерею');
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        try {
            const response = await uploadLab({
                uri: selectedFile.uri,
                name: selectedFile.name,
                mimeType: selectedFile.mimeType,
            });
            setTaskId(response.taskId);
        } catch {
            // Ошибка отображается через uploadError
        }
    };

    return (
        <ScreenGradient>
            <SafeAreaView style={styles.safeArea}>
                {/* Верхняя панель */}
                <View style={styles.header}>
                    <Pressable style={styles.closeButton} onPress={onClose}>
                        <Ionicons name="close" size={24} color={colors.white} />
                    </Pressable>
                    <Text style={styles.headerTitle}>Загрузка анализов</Text>
                    <View style={styles.spacer42} />
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoTitle}>Бланк анализа крови</Text>
                        <Text style={styles.infoText}>
                            Загрузите PDF из лаборатории (Инвитро, Гемотест, Хеликс и др.)
                            или чёткое фото бланка. Мы распознаем показатели и скорректируем
                            ваши нормы питания.
                        </Text>
                    </View>

                    {/* Кнопки выбора файла */}
                    <View style={styles.pickersGroup}>
                        <Pressable
                            onPress={() => void handlePickDocument()}
                            disabled={isUploading || isProcessingTask}
                            style={({ pressed }) => [
                                styles.pickerCard,
                                pressed && styles.pressed,
                            ]}
                        >
                            <View style={styles.pickerIconBox}>
                                <Ionicons
                                    name="document-text-outline"
                                    size={24}
                                    color={colors.primary}
                                />
                            </View>
                            <View style={styles.pickerText}>
                                <Text style={styles.pickerTitle}>Выбрать PDF-файл</Text>
                                <Text style={styles.pickerSubtitle}>
                                    Из папки «Загрузки» или проводника
                                </Text>
                            </View>
                            <Ionicons
                                name="chevron-forward"
                                size={20}
                                color={colors.textSecondary}
                            />
                        </Pressable>

                        <Pressable
                            onPress={() => void handlePickImage()}
                            disabled={isUploading || isProcessingTask}
                            style={({ pressed }) => [
                                styles.pickerCard,
                                pressed && styles.pressed,
                            ]}
                        >
                            <View style={styles.pickerIconBox}>
                                <Ionicons
                                    name="images-outline"
                                    size={24}
                                    color={colors.primary}
                                />
                            </View>
                            <View style={styles.pickerText}>
                                <Text style={styles.pickerTitle}>Выбрать фото из галереи</Text>
                                <Text style={styles.pickerSubtitle}>
                                    Если бланк сфотографирован на телефон
                                </Text>
                            </View>
                            <Ionicons
                                name="chevron-forward"
                                size={20}
                                color={colors.textSecondary}
                            />
                        </Pressable>
                    </View>

                    {/* Выбранный файл */}
                    {selectedFile ? (
                        <View style={styles.selectedCard}>
                            <View style={styles.selectedHeader}>
                                <Text style={styles.selectedLabel}>Выбранный файл</Text>
                                <Pressable
                                    onPress={() => {
                                        setSelectedFile(null);
                                        setTaskId(null);
                                        resetUpload();
                                    }}
                                >
                                    <Text style={styles.clearText}>Очистить</Text>
                                </Pressable>
                            </View>

                            {selectedFile.isImage ? (
                                <Image
                                    source={{ uri: selectedFile.uri }}
                                    style={styles.previewImage}
                                    contentFit="cover"
                                />
                            ) : null}

                            <View style={styles.fileMetaRow}>
                                <Ionicons
                                    name={
                                        selectedFile.isImage ? 'image-outline' : 'document-outline'
                                    }
                                    size={20}
                                    color={colors.primary}
                                />
                                <Text style={styles.fileName} numberOfLines={1}>
                                    {selectedFile.name}
                                </Text>
                                {selectedFile.sizeBytes ? (
                                    <Text style={styles.fileSize}>
                                        {formatBytes(selectedFile.sizeBytes)}
                                    </Text>
                                ) : null}
                            </View>
                        </View>
                    ) : null}

                    {pickerError ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{pickerError}</Text>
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
                            <Text style={styles.infoTitle}>
                                {taskData.status === LAB_TASK_STATUS.COMPLETED
                                    ? 'Анализ расшифрован!'
                                    : taskData.status === LAB_TASK_STATUS.FAILED
                                        ? 'Ошибка расшифровки'
                                        : 'Оцифровываем показатели крови...'}
                            </Text>

                            {isPolling || isProcessingTask || isReportLoading ? (
                                <ActivityIndicator color={colors.primary} />
                            ) : taskData.errorMessage ? (
                                <Text style={styles.errorText}>{taskData.errorMessage}</Text>
                            ) : reportData ? (
                                <View style={styles.reportBlock}>
                                    {reportData.biomarkers.map((item) => {
                                        const isOutOfRange =
                                            item.value < item.referenceMin ||
                                            item.value > item.referenceMax;
                                        return (
                                            <View key={item.name} style={styles.biomarkerRow}>
                                                <View style={styles.biomarkerLeft}>
                                                    <Text style={styles.biomarkerName}>{item.name}</Text>
                                                    <Text style={styles.biomarkerRef}>
                                                        Норма: {item.referenceMin}–{item.referenceMax}{' '}
                                                        {item.unit}
                                                    </Text>
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.biomarkerValue,
                                                        isOutOfRange && styles.biomarkerAlert,
                                                    ]}
                                                >
                                                    {item.value} {item.unit}
                                                </Text>
                                            </View>
                                        );
                                    })}

                                    {reportData.recommendations.length > 0 ? (
                                        <View style={styles.recommendationsBox}>
                                            <Text style={styles.recommendationsTitle}>
                                                Рекомендации
                                            </Text>
                                            {reportData.recommendations.map((rec) => (
                                                <Text key={rec} style={styles.infoText}>
                                                    • {rec}
                                                </Text>
                                            ))}
                                        </View>
                                    ) : null}
                                </View>
                            ) : (
                                <Text style={styles.infoText}>
                                    Показатели добавлены в вашу медкарту.
                                </Text>
                            )}
                        </View>
                    ) : null}
                </ScrollView>

                {/* Кнопка отправки */}
                {selectedFile ? (
                    <View style={styles.footer}>
                        <Pressable
                            onPress={() => void handleUpload()}
                            disabled={isUploading || isProcessingTask}
                            style={({ pressed }) => [
                                styles.submitButton,
                                pressed && styles.pressed,
                                (isUploading || isProcessingTask) && styles.disabled,
                            ]}
                        >
                            {isUploading || isProcessingTask ? (
                                <ActivityIndicator color={colors.white} />
                            ) : (
                                <Text style={styles.submitButtonText}>
                                    Отправить на расшифровку
                                </Text>
                            )}
                        </Pressable>
                    </View>
                ) : null}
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
        padding: spacing.md,
        gap: spacing.md,
    },
    infoCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 6,
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    infoText: {
        fontSize: 13,
        lineHeight: 19,
        color: colors.textSecondary,
    },
    pickersGroup: {
        gap: 12,
    },
    pickerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
    },
    pickerIconBox: {
        width: 46,
        height: 46,
        borderRadius: 12,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pickerText: {
        flex: 1,
        gap: 2,
    },
    pickerTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    pickerSubtitle: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    selectedCard: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.primary,
        padding: spacing.md,
        gap: 12,
    },
    selectedHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectedLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    clearText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.error,
    },
    previewImage: {
        width: '100%',
        height: 180,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceDisabled,
    },
    fileMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    fileName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    fileSize: {
        fontSize: 12,
        color: colors.textSecondary,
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
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 8,
    },
    footer: {
        padding: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.tabBar,
    },
    submitButton: {
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
    },
    pressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.6,
    },
    reportBlock: {
        gap: 10,
        marginTop: 4,
    },
    biomarkerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    biomarkerLeft: {
        flex: 1,
        gap: 2,
    },
    biomarkerName: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    biomarkerRef: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    biomarkerValue: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.primary,
    },
    biomarkerAlert: {
        color: colors.error,
    },
    recommendationsBox: {
        marginTop: 4,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        gap: 4,
    },
    recommendationsTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.textPrimary,
    },
});