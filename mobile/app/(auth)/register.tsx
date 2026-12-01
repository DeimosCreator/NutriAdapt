// mobile/app/(auth)/register.tsx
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
    useRegisterMutation,
} from '@/features/auth/authApi';
import {
    RegisterFormValues,
    registerSchema,
} from '@/features/auth/authSchemas';
import { AppInput } from '@/shared/components/AppInput';
import { colors, radius, spacing } from '@/shared/theme/tokens';

export default function RegisterScreen() {
    const router = useRouter();
    const { mutateAsync, isPending, error } = useRegisterMutation();

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            firstName: '',
            lastName: '',
            userName: '',
            email: '',
            password: '',
        },
    });

    const onSubmit = async (values: RegisterFormValues) => {
        try {
            await mutateAsync(values);
            // Если токены сохранились в authStore, Stack.Protected сам откроет главный экран
        } catch {
            // Ошибка отображается через error из useRegisterMutation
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
                    {/* Кнопка возврата */}
                    <Pressable
                        onPress={() => router.back()}
                        style={styles.backButton}
                        hitSlop={8}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={22}
                            color={colors.textPrimary}
                        />
                    </Pressable>

                    {/* Заголовок экрана */}
                    <View style={styles.header}>
                        <View style={styles.badge}>
                            <Ionicons
                                name="person-add-outline"
                                size={24}
                                color={colors.primary}
                            />
                        </View>
                        <Text style={styles.title}>Создать аккаунт</Text>
                        <Text style={styles.subtitle}>
                            Заполните профиль, чтобы начать отслеживать питание и анализы
                        </Text>
                    </View>

                    {/* Карточка формы */}
                    <View style={styles.card}>
                        {/* Имя и Фамилия в одной строке */}
                        <View style={styles.nameRow}>
                            <View style={styles.nameCol}>
                                <Controller
                                    control={control}
                                    name="firstName"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <AppInput
                                            label="Имя"
                                            placeholder="Иван"
                                            autoCapitalize="words"
                                            value={value}
                                            onChangeText={onChange}
                                            onBlur={onBlur}
                                            error={errors.firstName?.message}
                                            disabled={isPending}
                                        />
                                    )}
                                />
                            </View>

                            <View style={styles.nameCol}>
                                <Controller
                                    control={control}
                                    name="lastName"
                                    render={({ field: { onChange, onBlur, value } }) => (
                                        <AppInput
                                            label="Фамилия"
                                            placeholder="Петров"
                                            autoCapitalize="words"
                                            value={value}
                                            onChangeText={onChange}
                                            onBlur={onBlur}
                                            error={errors.lastName?.message}
                                            disabled={isPending}
                                        />
                                    )}
                                />
                            </View>
                        </View>

                        <Controller
                            control={control}
                            name="userName"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <AppInput
                                    label="Логин"
                                    placeholder="ivan_petrov"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    error={errors.userName?.message}
                                    disabled={isPending}
                                />
                            )}
                        />

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <AppInput
                                    label="Email"
                                    placeholder="ivan@example.com"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    error={errors.email?.message}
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
                                    placeholder="Не менее 6 символов"
                                    isPassword
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={value}
                                    onChangeText={onChange}
                                    onBlur={onBlur}
                                    error={errors.password?.message}
                                    helperText="Используйте буквы и цифры для надёжности"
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
                                styles.submitButton,
                                pressed && styles.pressed,
                                isPending && styles.disabled,
                            ]}
                        >
                            {isPending ? (
                                <ActivityIndicator color={colors.surface} />
                            ) : (
                                <Text style={styles.submitButtonText}>Зарегистрироваться</Text>
                            )}
                        </Pressable>
                    </View>

                    {/* Переход ко входу */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Уже есть аккаунт?</Text>
                        <Pressable
                            onPress={() => router.replace('/(auth)/login')}
                            disabled={isPending}
                        >
                            <Text style={styles.footerLink}>Войти</Text>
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
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.sm,
        paddingBottom: spacing.lg,
        gap: spacing.lg,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: {
        gap: 6,
    },
    badge: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
        color: colors.textSecondary,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        gap: spacing.md,
    },
    nameRow: {
        flexDirection: 'row',
        gap: 12,
    },
    nameCol: {
        flex: 1,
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
    submitButton: {
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    submitButtonText: {
        color: colors.surface,
        fontSize: 16,
        fontWeight: '600',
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