// mobile/src/shared/theme/tokens.ts
export const colors = {
    background: '#0A0F1D',
    surface: '#252936',
    surfaceElevated: '#2F3545',
    surfaceDisabled: '#181C26',
    tabBar: '#121622',

    white: '#FFFFFF',
    textPrimary: '#FFFFFF',
    textSecondary: '#94A3B8',
    textDisabled: '#64748B',

    primary: '#1675E8',
    primaryLight: 'rgba(22, 117, 232, 0.16)',

    premium: '#FACC15',
    premiumText: '#0F172A',

    border: 'rgba(255, 255, 255, 0.08)',
    borderDisabled: 'rgba(255, 255, 255, 0.04)',

    error: '#F87171',
    errorLight: 'rgba(248, 113, 113, 0.14)',

    protein: '#38BDF8',
    fat: '#FACC15',
    carbs: '#A78BFA',
} as const;

export const gradients = {
    screen: ['#111B33', '#0B101D', '#05070B'] as const,
};

export const spacing = {
    sm: 8,
    md: 16,
    lg: 24,
} as const;

export const radius = {
    md: 14,
    lg: 20,
} as const;