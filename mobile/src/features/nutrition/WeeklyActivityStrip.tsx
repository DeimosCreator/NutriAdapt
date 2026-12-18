import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/theme/tokens';
import { formatLocalIsoDate } from './useDailyNutrition';

export interface WeekDayItem {
    id: string;
    date: string;
    letter: string;
    label: string;
    status: 'done' | 'partial' | 'empty';
    isToday: boolean;
}

const WEEK_META = [
    { id: 'mon', letter: 'П', label: 'Понедельник' },
    { id: 'tue', letter: 'В', label: 'Вторник' },
    { id: 'wed', letter: 'С', label: 'Среда' },
    { id: 'thu', letter: 'Ч', label: 'Четверг' },
    { id: 'fri', letter: 'П', label: 'Пятница' },
    { id: 'sat', letter: 'С', label: 'Суббота' },
    { id: 'sun', letter: 'В', label: 'Воскресенье' },
] as const;

export function buildCurrentWeekDays(referenceDate: Date = new Date()): WeekDayItem[] {
    const todayIso = formatLocalIsoDate(referenceDate);
    const dayOfWeek = referenceDate.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(referenceDate);
    monday.setDate(referenceDate.getDate() + diffToMonday);

    return WEEK_META.map((meta, index) => {
        const current = new Date(monday);
        current.setDate(monday.getDate() + index);
        const dateIso = formatLocalIsoDate(current);

        return {
            id: meta.id,
            date: dateIso,
            letter: meta.letter,
            label: meta.label,
            status: 'empty',
            isToday: dateIso === todayIso,
        };
    });
}

interface WeeklyActivityStripProps {
    days: WeekDayItem[];
    selectedDayId: string;
    onSelectDay: (day: WeekDayItem) => void;
}

export function WeeklyActivityStrip({
                                        days,
                                        selectedDayId,
                                        onSelectDay,
                                    }: WeeklyActivityStripProps) {
    return (
        <View style={styles.container}>
            {days.map((day) => {
                const isSelected = day.id === selectedDayId;
                const isMarked = isSelected || day.status === 'done';

                return (
                    <Pressable
                        key={day.id}
                        onPress={() => onSelectDay(day)}
                        style={({ pressed }) => [
                            styles.dayItem,
                            pressed && styles.pressed,
                        ]}
                    >
                        <Text
                            style={[
                                styles.dayLetter,
                                (isSelected || day.isToday) && styles.dayLetterActive,
                            ]}
                        >
                            {day.letter}
                        </Text>

                        <View
                            style={[
                                styles.circle,
                                day.status === 'partial' && styles.circlePartial,
                                day.isToday && !isSelected && styles.circleTodayDashed,
                                isMarked && styles.circleDone,
                            ]}
                        >
                            {isMarked ? (
                                <Ionicons name="checkmark" size={14} color={colors.white} />
                            ) : day.status === 'partial' ? (
                                <View style={styles.partialDot} />
                            ) : null}
                        </View>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        paddingVertical: 12,
        paddingHorizontal: 10,
    },
    dayItem: {
        alignItems: 'center',
        gap: 8,
        paddingVertical: 6,
        paddingHorizontal: 6,
        borderRadius: 14,
    },
    dayLetter: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    dayLetterActive: {
        color: colors.textPrimary,
    },
    circle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.surfaceDisabled,
        borderWidth: 1.5,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleDone: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    circlePartial: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryLight,
    },
    circleTodayDashed: {
        borderStyle: 'dashed',
        borderWidth: 2,
        borderColor: colors.primary,
        backgroundColor: 'transparent',
    },
    partialDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
    },
    pressed: {
        opacity: 0.75,
        transform: [{ scale: 0.96 }],
    },
});