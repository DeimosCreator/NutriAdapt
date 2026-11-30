import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
} from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface AppInputProps extends Omit<TextInputProps, 'editable'> {
    label: string;
    disabled?: boolean;
    helperText?: string;
    error?: string;
    isPassword?: boolean;
}

export function AppInput({
                             label,
                             disabled = false,
                             helperText,
                             error,
                             isPassword = false,
                             secureTextEntry,
                             style,
                             onFocus,
                             onBlur,
                             ...rest
                         }: AppInputProps) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const hasError = Boolean(error);

    return (
        <View style={styles.container}>
            <Text style={[styles.label, disabled && styles.labelDisabled]}>
                {label}
            </Text>

            <View
                style={[
                    styles.inputWrapper,
                    isFocused && !disabled && !hasError && styles.inputFocused,
                    hasError && !disabled && styles.inputError,
                    disabled && styles.inputDisabled,
                ]}
            >
                <TextInput
                    {...rest}
                    editable={!disabled}
                    selectTextOnFocus={!disabled}
                    secureTextEntry={isPassword ? !isPasswordVisible : secureTextEntry}
                    placeholderTextColor={colors.textDisabled}
                    onFocus={(e) => {
                        setIsFocused(true);
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setIsFocused(false);
                        onBlur?.(e);
                    }}
                    style={[
                        styles.input,
                        disabled && styles.inputTextDisabled,
                        style,
                    ]}
                />

                {isPassword && !disabled ? (
                    <Pressable
                        onPress={() => setIsPasswordVisible((prev) => !prev)}
                        hitSlop={8}
                        style={styles.eyeButton}
                    >
                        <Ionicons
                            name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={20}
                            color={colors.textSecondary}
                        />
                    </Pressable>
                ) : null}
            </View>

            {error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : helperText ? (
                <Text style={styles.helperText}>{helperText}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        gap: 6,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    labelDisabled: {
        color: colors.textDisabled,
    },
    inputWrapper: {
        height: 48,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    input: {
        flex: 1,
        height: '100%',
        fontSize: 16,
        color: colors.textPrimary,
    },
    inputFocused: {
        borderColor: colors.primary,
    },
    inputError: {
        borderColor: colors.error,
    },
    inputDisabled: {
        backgroundColor: colors.surfaceDisabled,
        borderColor: colors.borderDisabled,
    },
    inputTextDisabled: {
        color: colors.textDisabled,
    },
    eyeButton: {
        marginLeft: spacing.sm,
    },
    helperText: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    errorText: {
        fontSize: 12,
        color: colors.error,
    },
});