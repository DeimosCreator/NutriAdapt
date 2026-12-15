// mobile/app/(tabs)/profile.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHealthCheck } from '@/shared/api/health';
import { ScreenGradient } from '@/shared/components/ScreenGradient';
import { useAuthStore } from '@/shared/store/authStore';
import { colors, radius, spacing } from '@/shared/theme/tokens';

export default function ProfileScreen() {
    const logout = useAuthStore((s) => s.logout);
    const { isError, isFetching, refetch } = useHealthCheck();

    return (
        <ScreenGradient>
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <View style={styles.header}>
                    <Text style={styles.title}>Подробнее</Text>
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    {/* Карточка подписки */}
                    <View style={styles.card}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.cardTitle}>NutriAdapt Premium</Text>
                            <Ionicons name="star" size={20} color={colors.premium} />
                        </View>
                        <Text style={styles.cardText}>
                            Персональный расчёт норм по анализам крови и безлимитное
                            распознавание блюд по фото и голосу.
                        </Text>
                        <Pressable
                            onPress={() =>
                                Alert.alert('Оплата ЮKassa', 'Подключим на следующем этапе!')
                            }
                            style={({ pressed }) => [
                                styles.premiumButton,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text style={styles.premiumButtonText}>Оформить Premium</Text>
                        </Pressable>
                    </View>

                    {/* Статус сервера */}
                    <Pressable
                        onPress={() => void refetch()}
                        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
                    >
                        <View style={styles.rowBetween}>
                            <Text style={styles.cardTitle}>Подключение к серверу</Text>
                            <View
                                style={[
                                    styles.statusDot,
                                    {
                                        backgroundColor: isFetching
                                            ? colors.fat
                                            : isError
                                                ? colors.error
                                                : colors.primary,
                                    },
                                ]}
                            />
                        </View>
                        <Text style={styles.cardText}>
                            {isFetching
                                ? 'Проверяем соединение...'
                                : isError
                                    ? 'Сервер не отвечает (нажмите, чтобы повторить)'
                                    : 'Бэкенд работает стабильно'}
                        </Text>
                    </Pressable>

                    {/* Выход */}
                    <Pressable
                        onPress={() => void logout()}
                        style={({ pressed }) => [
                            styles.logoutButton,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Ionicons name="log-out-outline" size={20} color={colors.error} />
                        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
                    </Pressable>
                </ScrollView>
            </SafeAreaView>
        </ScreenGradient>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    header: {
        paddingHorizontal: spacing.md,
        paddingVertical: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    content: {
        padding: spacing.md,
        gap: spacing.md,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: 10,
    },
    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    cardText: {
        fontSize: 13,
        lineHeight: 19,
        color: colors.textSecondary,
    },
    premiumButton: {
        marginTop: 4,
        height: 46,
        borderRadius: radius.md,
        backgroundColor: colors.premium,
        alignItems: 'center',
        justifyContent: 'center',
    },
    premiumButtonText: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.premiumText,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    logoutButton: {
        height: 50,
        borderRadius: radius.md,
        backgroundColor: colors.errorLight,
        borderWidth: 1,
        borderColor: 'rgba(248, 113, 113, 0.3)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.error,
    },
    pressed: {
        opacity: 0.82,
    },
});