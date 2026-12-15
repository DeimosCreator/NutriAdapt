// mobile/src/features/nutrition/useDailyNutrition.ts
import { useQuery } from '@tanstack/react-query';

export interface MacroProgress {
    consumed: number;
    target: number;
}

export interface DailyNutrition {
    calories: MacroProgress;
    protein: MacroProgress;
    fat: MacroProgress;
    carbs: MacroProgress;
}

const MOCK_DAILY_NUTRITION: DailyNutrition = {
    calories: { consumed: 1420, target: 2100 },
    protein: { consumed: 84, target: 130 },
    fat: { consumed: 46, target: 70 },
    carbs: { consumed: 158, target: 230 },
};

async function fetchDailyNutrition(): Promise<DailyNutrition> {
    // TODO: заменить на apiClient.get<DailyNutrition>('/api/nutrition/today')
    return MOCK_DAILY_NUTRITION;
}

export function useDailyNutrition() {
    return useQuery({
        queryKey: ['nutrition', 'today'],
        queryFn: fetchDailyNutrition,
    });
}