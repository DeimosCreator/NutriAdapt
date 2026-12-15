// mobile/app/_layout.tsx
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuthStore } from '@/shared/store/authStore';
import { colors } from '@/shared/theme/tokens';

const queryClient = new QueryClient();

function RootNavigator() {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const isHydrated = useAuthStore((s) => s.isHydrated);
    const hydrate = useAuthStore((s) => s.hydrate);

    useEffect(() => {
        void hydrate();
    }, [hydrate]);

    if (!isHydrated) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={isAuthenticated}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="meal-modal"
                    options={{ presentation: 'fullScreenModal' }}
                />
                <Stack.Screen
                    name="voice-modal"
                    options={{ presentation: 'fullScreenModal' }}
                />
                <Stack.Screen
                    name="labs-upload-modal"
                    options={{ presentation: 'fullScreenModal' }}
                />
            </Stack.Protected>
            <Stack.Protected guard={!isAuthenticated}>
                <Stack.Screen name="(auth)/login" />
                <Stack.Screen name="(auth)/register" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <QueryClientProvider client={queryClient}>
            <StatusBar style="light" />
            <RootNavigator />
        </QueryClientProvider>
    );
}

const styles = StyleSheet.create({
    loaderContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
    },
});