// mobile/src/features/nutrition/WeeklyActivityStrip.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/shared/theme/tokens';

export interface WeekDayItem {
    id: string;
    letter: string;
    label: string;
    status: 'done' | 'partial' | 'empty';
    isToday: boolean;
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

                return (
                    <Pressable
                        key={day.id}
                        onPress={() => onSelectDay(day)}
                        style={({ pressed }) => [
                            styles.dayItem,
                            isSelected && styles.dayItemSelected,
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
                                day.status === 'done' && styles.circleDone,
                                day.status === 'partial' && styles.circlePartial,
                                day.isToday && styles.circleTodayDashed,
                            ]}
                        >
                            {day.status === 'done' ? (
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
    dayItemSelected: {
        backgroundColor: 'rgba(255, 255, 255, 0.06)',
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