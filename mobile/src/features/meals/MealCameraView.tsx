// mobile/src/features/meals/MealCameraView.tsx
import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import React, { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/shared/theme/tokens';

interface MealCameraViewProps {
    onClose: () => void;
    onPhotoConfirmed: (photoUri: string) => void;
}

export function MealCameraView({
                                   onClose,
                                   onPhotoConfirmed,
                               }: MealCameraViewProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const [facing, setFacing] = useState<CameraType>('back');
    const [torchOn, setTorchOn] = useState(false);
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [isCapturing, setIsCapturing] = useState(false);
    const [capturedUri, setCapturedUri] = useState<string | null>(null);

    const cameraRef = useRef<CameraView>(null);

    // 1. Загрузка статуса разрешений
    if (!permission) {
        return (
            <View style={styles.centeredDark}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    // 2. Экран запроса доступа к камере
    if (!permission.granted) {
        return (
            <SafeAreaView style={styles.permissionContainer}>
                <Pressable style={styles.permissionClose} onPress={onClose}>
                    <Ionicons name="close" size={26} color={colors.textPrimary} />
                </Pressable>

                <View style={styles.permissionContent}>
                    <View style={styles.permissionIcon}>
                        <Ionicons name="camera-outline" size={36} color={colors.primary} />
                    </View>
                    <Text style={styles.permissionTitle}>Нужен доступ к камере</Text>
                    <Text style={styles.permissionText}>
                        Чтобы сфотографировать тарелку и определить КБЖУ блюда, разрешите
                        приложению использовать камеру.
                    </Text>

                    <Pressable
                        style={styles.permissionButton}
                        onPress={() => void requestPermission()}
                    >
                        <Text style={styles.permissionButtonText}>Разрешить камеру</Text>
                    </Pressable>
                </View>
            </SafeAreaView>
        );
    }

    // 3. Предпросмотр сделанного фото
    if (capturedUri) {
        return (
            <View style={styles.fullScreenDark}>
                <Image
                    source={{ uri: capturedUri }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                />

                <SafeAreaView style={styles.overlay}>
                    <View style={styles.topBar}>
                        <Pressable style={styles.circleIconButton} onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.white} />
                        </Pressable>
                        <Text style={styles.previewTitle}>Проверьте фото</Text>
                        <View style={styles.spacer44} />
                    </View>

                    <View style={styles.previewActions}>
                        <Pressable
                            style={styles.retakeButton}
                            onPress={() => {
                                setIsCameraReady(false);
                                setCapturedUri(null);
                            }}
                        >
                            <Ionicons name="refresh" size={20} color={colors.white} />
                            <Text style={styles.retakeButtonText}>Переснять</Text>
                        </Pressable>

                        <Pressable
                            style={styles.confirmButton}
                            onPress={() => onPhotoConfirmed(capturedUri)}
                        >
                            <Ionicons name="checkmark" size={20} color={colors.white} />
                            <Text style={styles.confirmButtonText}>Распознать</Text>
                        </Pressable>
                    </View>
                </SafeAreaView>
            </View>
        );
    }

    const handleTakePhoto = async () => {
        if (!cameraRef.current || !isCameraReady || isCapturing) return;
        setIsCapturing(true);
        try {
            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.8,
            });
            if (photo?.uri) {
                setCapturedUri(photo.uri);
            }
        } finally {
            setIsCapturing(false);
        }
    };

    // 4. Активный видоискатель камеры
    return (
        <View style={styles.fullScreenDark}>
            <CameraView
                ref={cameraRef}
                style={StyleSheet.absoluteFill}
                facing={facing}
                enableTorch={torchOn}
                onCameraReady={() => setIsCameraReady(true)}
            />

            {/* Кнопки управления вынесены отдельным слоем поверх CameraView */}
            <SafeAreaView style={styles.overlay}>
                <View style={styles.topBar}>
                    <Pressable style={styles.circleIconButton} onPress={onClose}>
                        <Ionicons name="close" size={24} color={colors.white} />
                    </Pressable>

                    <View style={styles.topRightActions}>
                        <Pressable
                            style={styles.circleIconButton}
                            onPress={() => setTorchOn((prev) => !prev)}
                        >
                            <Ionicons
                                name={torchOn ? 'flash' : 'flash-off'}
                                size={22}
                                color={torchOn ? colors.fat : colors.white}
                            />
                        </Pressable>

                        <Pressable
                            style={styles.circleIconButton}
                            onPress={() =>
                                setFacing((prev) => (prev === 'back' ? 'front' : 'back'))
                            }
                        >
                            <Ionicons
                                name="camera-reverse-outline"
                                size={22}
                                color={colors.white}
                            />
                        </Pressable>
                    </View>
                </View>

                <View style={styles.guideContainer} pointerEvents="none">
                    <View style={styles.guideFrame} />
                    <Text style={styles.guideText}>Поместите блюдо в центр кадра</Text>
                </View>

                <View style={styles.bottomBar}>
                    <Pressable
                        onPress={() => void handleTakePhoto()}
                        disabled={!isCameraReady || isCapturing}
                        style={({ pressed }) => [
                            styles.shutterOuter,
                            pressed && styles.shutterPressed,
                            !isCameraReady && styles.shutterDisabled,
                        ]}
                    >
                        <View style={styles.shutterInner}>
                            {isCapturing ? (
                                <ActivityIndicator color={colors.primary} />
                            ) : null}
                        </View>
                    </Pressable>
                </View>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    fullScreenDark: {
        flex: 1,
        backgroundColor: '#000000',
    },
    centeredDark: {
        flex: 1,
        backgroundColor: '#000000',
        alignItems: 'center',
        justifyContent: 'center',
    },
    permissionContainer: {
        flex: 1,
        backgroundColor: colors.background,
        padding: spacing.lg,
    },
    permissionClose: {
        alignSelf: 'flex-end',
        padding: 8,
    },
    permissionContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.md,
    },
    permissionIcon: {
        width: 72,
        height: 72,
        borderRadius: 20,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    permissionTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
        textAlign: 'center',
    },
    permissionText: {
        fontSize: 15,
        lineHeight: 22,
        color: colors.textSecondary,
        textAlign: 'center',
    },
    permissionButton: {
        marginTop: spacing.sm,
        width: '100%',
        height: 50,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    permissionButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    overlay: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    topRightActions: {
        flexDirection: 'row',
        gap: 10,
    },
    circleIconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    spacer44: {
        width: 44,
    },
    previewTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.white,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
        overflow: 'hidden',
    },
    guideContainer: {
        alignItems: 'center',
        gap: 12,
    },
    guideFrame: {
        width: 260,
        height: 260,
        borderRadius: 28,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.75)',
        borderStyle: 'dashed',
    },
    guideText: {
        color: colors.white,
        fontSize: 14,
        fontWeight: '500',
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
        overflow: 'hidden',
    },
    bottomBar: {
        alignItems: 'center',
        paddingBottom: spacing.md,
    },
    shutterOuter: {
        width: 78,
        height: 78,
        borderRadius: 39,
        borderWidth: 4,
        borderColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterPressed: {
        transform: [{ scale: 0.94 }],
    },
    shutterDisabled: {
        opacity: 0.5,
    },
    shutterInner: {
        width: 62,
        height: 62,
        borderRadius: 31,
        backgroundColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewActions: {
        flexDirection: 'row',
        gap: 12,
        paddingBottom: spacing.md,
    },
    retakeButton: {
        flex: 1,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    retakeButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    confirmButton: {
        flex: 1,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    confirmButtonText: {
        color: colors.white,
        fontSize: 16,
        fontWeight: '600',
    },
});