import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    getAuthErrorMessage,
    useLoginMutation,
} from '@/features/auth/authApi';
import { LoginFormValues, loginSchema } from '@/features/auth/authSchemas';
import { AppInput } from '@/shared/components/AppInput';
import { useAuthStore } from '@/shared/store/authStore';
import { colors, radius, spacing } from '@/shared/theme/tokens';

export default function LoginScreen() {
    const router = useRouter();
    const setTokens = useAuthStore((s) => s.setTokens);
    const { mutateAsync, isPending, error } = useLoginMutation();

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: '',
            password: '',
        },
    });

    const onSubmit = async (values: LoginFormValues) => {
        try {
            await mutateAsync(values);
        } catch {
            // Ошибка отображается через error из useLoginMutation
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Бренд-блок */}
                    <View style={styles.brandSection}>
                        <View style={styles.logoBadge}>
                            <Ionicons
                                name="nutrition-outline"
                                size={34}
                                color={colors.primary}
                            />
                        </View>
                        <Text style={styles.title}>NutriAdapt</Text>
                        <Text style={styles.subtitle}>
                            Войдите в аккаунт, чтобы видеть свой рацион и анализы
                        </Text>
                    </View>

                    {/* Форма входа */}
                    <View style={styles.card}>
                        <Controller
                            control={control}
                            name="username"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <AppInput
                                    label="Логин"
                                    placeholder="Введите логин"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    error={errors.username?.message}
                                    disabled={isPending}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="password"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <AppInput
                                    label="Пароль"
                                    placeholder="Введите пароль"
                                    isPassword
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    error={errors.password?.message}
                                    disabled={isPending}
                                />
                            )}
                        />

                        {error ? (
                            <View style={styles.errorBox}>
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={18}
                                    color={colors.error}
                                />
                                <Text style={styles.errorText}>
                                    {getAuthErrorMessage(error)}
                                </Text>
                            </View>
                        ) : null}

                        <Pressable
                            onPress={() => void handleSubmit(onSubmit)()}
                            disabled={isPending}
                            style={({ pressed }) => [
                                styles.primaryButton,
                                pressed && styles.pressed,
                                isPending && styles.disabled,
                            ]}
                        >
                            {isPending ? (
                                <ActivityIndicator color={colors.surface} />
                            ) : (
                                <Text style={styles.primaryButtonText}>Войти</Text>
                            )}
                        </Pressable>

                        {__DEV__ ? (
                            <Pressable
                                onPress={() => void setTokens('dev-demo-access-token', null)}
                                disabled={isPending}
                                style={({ pressed }) => [
                                    styles.secondaryButton,
                                    pressed && styles.pressed,
                                ]}
                            >
                                <Text style={styles.secondaryButtonText}>
                                    Тестовый вход (для разработки)
                                </Text>
                            </Pressable>
                        ) : null}
                    </View>

                    {/* Переход к регистрации */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Нет аккаунта?</Text>
                        <Pressable
                            onPress={() => router.push('/(auth)/register')}
                            disabled={isPending}
                        >
                            <Text style={styles.footerLink}>Зарегистрироваться</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.background,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        gap: spacing.lg,
    },
    brandSection: {
        alignItems: 'center',
        gap: spacing.sm,
    },
    logoBadge: {
        width: 68,
        height: 68,
        borderRadius: 20,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.textSecondary,
        textAlign: 'center',
        paddingHorizontal: spacing.sm,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: spacing.md,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.errorLight,
        borderWidth: 1,
        borderColor: colors.error,
        borderRadius: radius.md,
        padding: 12,
    },
    errorText: {
        flex: 1,
        fontSize: 13,
        color: colors.error,
    },
    primaryButton: {
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    primaryButtonText: {
        color: colors.surface,
        fontSize: 16,
        fontWeight: '600',
    },
    secondaryButton: {
        height: 46,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryButtonText: {
        color: colors.textPrimary,
        fontSize: 14,
        fontWeight: '500',
    },
    pressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    footerText: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    footerLink: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.primary,
    },
});