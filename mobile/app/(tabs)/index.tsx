// mobile/app/(tabs)/index.tsx
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DailyMacrosCard } from '@/features/nutrition/DailyMacrosCard';
import { useDailyNutrition } from '@/features/nutrition/useDailyNutrition';
import {
    WeeklyActivityStrip,
    WeekDayItem,
} from '@/features/nutrition/WeeklyActivityStrip';
import { ScreenGradient } from '@/shared/components/ScreenGradient';
import { colors, radius, spacing } from '@/shared/theme/tokens';

const WEEK_DAYS: WeekDayItem[] = [
    { id: 'mon', letter: 'П', label: 'Понедельник', status: 'done', isToday: false },
    { id: 'tue', letter: 'В', label: 'Вторник', status: 'done', isToday: false },
    { id: 'wed', letter: 'С', label: 'Среда', status: 'partial', isToday: false },
    { id: 'thu', letter: 'Ч', label: 'Четверг', status: 'done', isToday: false },
    { id: 'fri', letter: 'П', label: 'Пятница', status: 'partial', isToday: true },
    { id: 'sat', letter: 'С', label: 'Суббота', status: 'empty', isToday: false },
    { id: 'sun', letter: 'В', label: 'Воскресенье', status: 'empty', isToday: false },
];

export default function TodayScreen() {
    const router = useRouter();
    const [selectedDay, setSelectedDay] = useState<WeekDayItem>(WEEK_DAYS[4]);

    const {
        data: nutrition,
        isLoading,
        isRefetching,
        refetch,
    } = useDailyNutrition();

    const handleCycleDay = () => {
        const currentIndex = WEEK_DAYS.findIndex((d) => d.id === selectedDay.id);
        const nextDay = WEEK_DAYS[(currentIndex + 1) % WEEK_DAYS.length];
        setSelectedDay(nextDay);
    };

    return (
        <ScreenGradient>
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                {/* Закреплённая верхняя панель */}
                <View style={styles.header}>
                    <Pressable
                        onPress={handleCycleDay}
                        style={({ pressed }) => [
                            styles.dateSelector,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text style={styles.headerTitle}>
                            {selectedDay.isToday ? 'Сегодня' : selectedDay.label}
                        </Text>
                        <Ionicons
                            name="chevron-down"
                            size={18}
                            color={colors.textSecondary}
                        />
                    </Pressable>

                    <View style={styles.headerRight}>
                        <Pressable
                            onPress={() =>
                                Alert.alert(
                                    'Бонусные баллы',
                                    'У вас 240 баллов за регулярный трекинг питания!',
                                )
                            }
                            style={({ pressed }) => [
                                styles.pointsPill,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Ionicons name="flash" size={14} color={colors.premium} />
                            <Text style={styles.pointsText}>240</Text>
                        </Pressable>

                        <Pressable
                            onPress={() => router.push('/(tabs)/profile')}
                            style={({ pressed }) => [
                                styles.premiumButton,
                                pressed && styles.pressed,
                            ]}
                        >
                            <Text style={styles.premiumButtonText}>Стать Premium</Text>
                        </Pressable>
                    </View>
                </View>

                {/* Прокручиваемое содержимое */}
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={() => void refetch()}
                            tintColor={colors.primary}
                        />
                    }
                >
                    {/* Недельный индикатор активности */}
                    <WeeklyActivityStrip
                        days={WEEK_DAYS}
                        selectedDayId={selectedDay.id}
                        onSelectDay={setSelectedDay}
                    />

                    {/* Карточка калорий и БЖУ */}
                    {isLoading || !nutrition ? (
                        <View style={styles.loadingCard}>
                            <ActivityIndicator color={colors.primary} />
                        </View>
                    ) : (
                        <DailyMacrosCard data={nutrition} />
                    )}

                    {/* Быстрый вход в камеру с главного экрана */}
                    <Pressable
                        onPress={() => router.push('/meal-modal')}
                        style={({ pressed }) => [
                            styles.scanCard,
                            pressed && styles.cardPressed,
                        ]}
                    >
                        <View style={styles.scanIconBox}>
                            <Ionicons name="camera" size={24} color={colors.white} />
                        </View>
                        <View style={styles.scanTextBlock}>
                            <Text style={styles.scanTitle}>Сканировать блюдо</Text>
                            <Text style={styles.scanSubtitle}>
                                Сфотографируйте тарелку — КБЖУ добавится автоматически
                            </Text>
                        </View>
                        <Ionicons
                            name="chevron-forward"
                            size={20}
                            color={colors.textSecondary}
                        />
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: 12,
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 4,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    pointsPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: 10,
        paddingVertical: 7,
        borderRadius: 999,
    },
    pointsText: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    premiumButton: {
        backgroundColor: colors.premium,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
    },
    premiumButtonText: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.premiumText,
    },
    scrollContent: {
        paddingHorizontal: spacing.md,
        paddingTop: 8,
        paddingBottom: 28,
        gap: spacing.md,
    },
    loadingCard: {
        height: 220,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scanCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
    },
    scanIconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    scanTextBlock: {
        flex: 1,
        gap: 3,
    },
    scanTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    scanSubtitle: {
        fontSize: 13,
        lineHeight: 18,
        color: colors.textSecondary,
    },
    pressed: {
        opacity: 0.8,
    },
    cardPressed: {
        opacity: 0.88,
        transform: [{ scale: 0.99 }],
    },
});