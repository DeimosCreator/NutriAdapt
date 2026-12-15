// mobile/src/features/nutrition/DailyMacrosCard.tsx
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/shared/theme/tokens';
import { DailyNutrition } from './useDailyNutrition';

interface DailyMacrosCardProps {
    data: DailyNutrition;
}

function getProgressPercent(consumed: number, target: number): `${number}%` {
    if (target <= 0) return '0%';
    const ratio = Math.min(Math.max(consumed / target, 0), 1);
    return `${Math.round(ratio * 100)}%`;
}

function formatNumber(num: number): string {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

interface MacroItemProps {
    label: string;
    consumed: number;
    target: number;
    barColor: string;
}

function MacroItem({ label, consumed, target, barColor }: MacroItemProps) {
    const widthPercent = getProgressPercent(consumed, target);

    return (
        <View style={styles.macroCol}>
            <Text style={styles.macroLabel}>{label}</Text>
            <Text style={styles.macroValue}>
                {consumed}
                <Text style={styles.macroTarget}> / {target} г</Text>
            </Text>
            <View style={styles.macroTrack}>
                <View
                    style={[
                        styles.macroFill,
                        { width: widthPercent, backgroundColor: barColor },
                    ]}
                />
            </View>
        </View>
    );
}

export function DailyMacrosCard({ data }: DailyMacrosCardProps) {
    const remaining = data.calories.target - data.calories.consumed;
    const isOver = remaining < 0;
    const caloriesWidth = getProgressPercent(
        data.calories.consumed,
        data.calories.target,
    );

    return (
        <View style={styles.card}>
            {/* Верхняя строка: "Калории" слева, "Осталось" справа */}
            <View style={styles.topRow}>
                <Text style={styles.title}>Калории</Text>

                <View style={styles.remainingBlock}>
                    <Text style={styles.remainingLabel}>
                        {isOver ? 'Превышение' : 'Осталось'}
                    </Text>
                    <Text
                        style={[styles.remainingValue, isOver && styles.remainingOver]}
                    >
                        {formatNumber(Math.abs(remaining))} ккал
                    </Text>
                </View>
            </View>

            {/* Крупное отображение потреблённых калорий и нормы */}
            <View style={styles.caloriesRow}>
                <Text style={styles.consumedValue}>
                    {formatNumber(data.calories.consumed)}
                </Text>
                <Text style={styles.targetValue}>
                    / {formatNumber(data.calories.target)} ккал
                </Text>
            </View>

            {/* Горизонтальный прогресс-бар с закруглёнными краями */}
            <View style={styles.progressTrack}>
                <View
                    style={[
                        styles.progressFill,
                        {
                            width: caloriesWidth,
                            backgroundColor: isOver ? colors.error : colors.primary,
                        },
                    ]}
                />
            </View>

            <View style={styles.divider} />

            {/* БЖУ в том же минималистичном стиле */}
            <View style={styles.macrosRow}>
                <MacroItem
                    label="Белки"
                    consumed={data.protein.consumed}
                    target={data.protein.target}
                    barColor={colors.protein}
                />
                <MacroItem
                    label="Жиры"
                    consumed={data.fat.consumed}
                    target={data.fat.target}
                    barColor={colors.fat}
                />
                <MacroItem
                    label="Углеводы"
                    consumed={data.carbs.consumed}
                    target={data.carbs.target}
                    barColor={colors.carbs}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 20,
        gap: 14,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    remainingBlock: {
        alignItems: 'flex-end',
        gap: 2,
    },
    remainingLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    remainingValue: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    remainingOver: {
        color: colors.error,
    },
    caloriesRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
    },
    consumedValue: {
        fontSize: 38,
        fontWeight: '700',
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    targetValue: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.textSecondary,
    },
    progressTrack: {
        height: 10,
        borderRadius: 999,
        backgroundColor: colors.surfaceDisabled,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 999,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 2,
    },
    macrosRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    macroCol: {
        flex: 1,
        gap: 6,
    },
    macroLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: colors.textSecondary,
    },
    macroValue: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    macroTarget: {
        fontSize: 11,
        fontWeight: '400',
        color: colors.textSecondary,
    },
    macroTrack: {
        height: 5,
        borderRadius: 999,
        backgroundColor: colors.surfaceDisabled,
        overflow: 'hidden',
    },
    macroFill: {
        height: '100%',
        borderRadius: 999,
    },
});