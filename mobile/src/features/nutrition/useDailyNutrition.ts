import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import { useAuthStore } from '@/shared/store/authStore';

export interface MacroProgress {
    consumed: number;
    target: number;
}

export interface MealItemResponse {
    id: number | string;
    name: string;
    weightGrams: number | string;
    calories: number | string;
    protein: number | string;
    fat: number | string;
    carbs: number | string;
}

export interface MealResponse {
    id: number | string;
    consumedAt: string;
    source: string;
    recognizedText: string | null;
    totalCalories: number | string;
    totalProtein: number | string;
    totalFat: number | string;
    totalCarbs: number | string;
    items: MealItemResponse[];
}

export interface DailyNutritionResponse {
    date: string;
    totalCalories: number | string;
    totalProtein: number | string;
    totalFat: number | string;
    totalCarbs: number | string;
    meals: MealResponse[];
}

export interface DailyNutrition {
    calories: MacroProgress;
    protein: MacroProgress;
    fat: MacroProgress;
    carbs: MacroProgress;
    meals: MealResponse[];
}

const DEFAULT_TARGETS = {
    calories: 2100,
    protein: 130,
    fat: 70,
    carbs: 230,
};

const MOCK_DAILY_NUTRITION: DailyNutrition = {
    calories: { consumed: 1420, target: DEFAULT_TARGETS.calories },
    protein: { consumed: 84, target: DEFAULT_TARGETS.protein },
    fat: { consumed: 46, target: DEFAULT_TARGETS.fat },
    carbs: { consumed: 158, target: DEFAULT_TARGETS.carbs },
    meals: [],
};

function getTodayIsoDate(): string {
    return new Date().toISOString().slice(0, 10);
}

async function fetchDailyNutrition(date: string): Promise<DailyNutrition> {
    const token = useAuthStore.getState().accessToken;
    if (token === 'dev-demo-access-token') {
        return MOCK_DAILY_NUTRITION;
    }

    const { data } = await apiClient.get<DailyNutritionResponse>(
        '/api/nutrition/today',
        { params: { date } },
    );

    return {
        calories: {
            consumed: Math.round(Number(data.totalCalories) || 0),
            target: DEFAULT_TARGETS.calories,
        },
        protein: {
            consumed: Math.round(Number(data.totalProtein) || 0),
            target: DEFAULT_TARGETS.protein,
        },
        fat: {
            consumed: Math.round(Number(data.totalFat) || 0),
            target: DEFAULT_TARGETS.fat,
        },
        carbs: {
            consumed: Math.round(Number(data.totalCarbs) || 0),
            target: DEFAULT_TARGETS.carbs,
        },
        meals: data.meals ?? [],
    };
}

export function useDailyNutrition(date: string = getTodayIsoDate()) {
    return useQuery({
        queryKey: ['nutrition', 'today', date],
        queryFn: () => fetchDailyNutrition(date),
    });
}