// mobile/src/features/meals/QuickAddModal.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/shared/theme/tokens';

interface QuickAddModalProps {
    visible: boolean;
    onClose: () => void;
    onOpenCamera: () => void;
    onOpenVoice: () => void;
    onOpenLabs: () => void;
}

export function QuickAddModal({
                                  visible,
                                  onClose,
                                  onOpenCamera,
                                  onOpenVoice,
                                  onOpenLabs
                              }: QuickAddModalProps) {
    const insets = useSafeAreaInsets();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.backdrop} onPress={onClose}>
                <Pressable
                    style={[
                        styles.sheet,
                        { paddingBottom: Math.max(insets.bottom, 16) + 12 },
                    ]}
                    onPress={(e) => e.stopPropagation()}
                >
                    <View style={styles.handle} />
                    <Text style={styles.sheetTitle}>Добавить запись</Text>

                    <Pressable
                        onPress={() => {
                            onClose();
                            onOpenCamera();
                        }}
                        style={({ pressed }) => [
                            styles.actionRow,
                            styles.actionRowPrimary,
                            pressed && styles.pressed,
                        ]}
                    >
                        <View style={styles.iconCircleBlue}>
                            <Ionicons name="camera" size={22} color={colors.white} />
                        </View>
                        <View style={styles.actionText}>
                            <Text style={styles.actionTitle}>Сфотографировать еду</Text>
                            <Text style={styles.actionSubtitle}>
                                Распознавание тарелки и расчёт КБЖУ
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={colors.textSecondary}
                        />
                    </Pressable>

                    <Pressable
                        onPress={() => {
                            onClose();
                            onOpenVoice();
                        }}
                        style={({ pressed }) => [
                            styles.actionRow,
                            styles.actionRowPrimary,
                            pressed && styles.pressed,
                        ]}
                    >
                        <View style={styles.iconCircleBlue}>
                            <Ionicons name="mic" size={22} color={colors.white} />
                        </View>
                        <View style={styles.actionText}>
                            <Text style={styles.actionTitle}>Голосовой ввод еды</Text>
                            <Text style={styles.actionSubtitle}>
                                Продиктуйте блюда — КБЖУ запишется автоматически
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={colors.textSecondary}
                        />
                    </Pressable>

                    <Pressable
                        onPress={() => {
                            onClose();
                            onOpenLabs();
                        }}
                        style={({ pressed }) => [
                            styles.actionRow,
                            styles.actionRowPrimary,
                            pressed && styles.pressed,
                        ]}
                    >
                        <View style={styles.iconCircleBlue}>
                            <Ionicons name="document-text" size={22} color={colors.white} />
                        </View>
                        <View style={styles.actionText}>
                            <Text style={styles.actionTitle}>Загрузить анализы</Text>
                            <Text style={styles.actionSubtitle}>
                                PDF-бланк или фото результатов крови
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={colors.textSecondary}
                        />
                    </Pressable>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderTopWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.lg,
        paddingTop: 12,
        gap: 12,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignSelf: 'center',
        marginBottom: 4,
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 4,
    },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 14,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
    },
    actionRowPrimary: {
        backgroundColor: colors.surfaceElevated,
    },
    actionRowDisabled: {
        backgroundColor: colors.surfaceDisabled,
        opacity: 0.65,
    },
    iconCircleBlue: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconCircleMuted: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionText: {
        flex: 1,
        gap: 2,
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    actionTitleMuted: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    actionSubtitle: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    pressed: {
        opacity: 0.85,
        transform: [{ scale: 0.98 }],
    },
});