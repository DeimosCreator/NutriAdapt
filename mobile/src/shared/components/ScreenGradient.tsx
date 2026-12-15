// mobile/src/shared/components/ScreenGradient.tsx
import { LinearGradient } from 'expo-linear-gradient';
import React, { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { gradients } from '../theme/tokens';

export function ScreenGradient({ children }: PropsWithChildren) {
    return (
        <LinearGradient
            colors={gradients.screen}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.container}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});