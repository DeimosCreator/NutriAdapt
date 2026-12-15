// mobile/app/(tabs)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import React, { ComponentProps, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { QuickAddModal } from '@/features/meals/QuickAddModal';
import { colors } from '@/shared/theme/tokens';

type TabBarProps = Parameters<
    NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

interface TabMeta {
    label: string;
    activeIcon: keyof typeof Ionicons.glyphMap;
    inactiveIcon: keyof typeof Ionicons.glyphMap;
}

const TAB_META: Record<string, TabMeta> = {
    index: {
        label: 'Сегодня',
        activeIcon: 'home',
        inactiveIcon: 'home-outline',
    },
    labs: {
        label: 'Динамика',
        activeIcon: 'stats-chart',
        inactiveIcon: 'stats-chart-outline',
    },
    profile: {
        label: 'Подробнее',
        activeIcon: 'ellipsis-horizontal',
        inactiveIcon: 'ellipsis-horizontal',
    },
};

function CustomTabBar({ state, emitter, navigateToTab }: TabBarProps) {
    const insets = useSafeAreaInsets();
    const router = useRouter();
    const [isAddOpen, setIsAddOpen] = useState(false);

    const renderTab = (
        route: TabBarProps['state']['routes'][number],
        index: number,
    ) => {
        const isFocused = state.index === index;
        const meta = TAB_META[route.name] ?? {
            label: route.name,
            activeIcon: 'ellipse',
            inactiveIcon: 'ellipse-outline',
        };

        const onPress = () => {
            const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
            }
        };

        return (
            <Pressable
                key={route.key}
                onPress={onPress}
                style={({ pressed }) => [
                    styles.tabButton,
                    pressed && styles.pressed,
                ]}
            >
                <Ionicons
                    name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                    size={22}
                    color={isFocused ? colors.white : colors.textDisabled}
                />
                <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                    {meta.label}
                </Text>
            </Pressable>
        );
    };
    const todayIndex = state.routes.findIndex((r) => r.name === 'index');
    const profileIndex = state.routes.findIndex((r) => r.name === 'profile');
    return (
        <>
            <View
                style={[
                    styles.tabBar,
                    { paddingBottom: Math.max(insets.bottom, 10) },
                ]}
            >
                <View style={styles.sideGroup}>
                    {todayIndex !== -1
                        ? renderTab(state.routes[todayIndex], todayIndex)
                        : null}
                </View>

                {/* Большая круглая синяя кнопка "+" строго по центру */}
                <Pressable
                    onPress={() => setIsAddOpen(true)}
                    accessibilityLabel="Добавить"
                    style={({ pressed }) => [
                        styles.plusButton,
                        pressed && styles.plusPressed,
                    ]}
                >
                    <Ionicons name="add" size={28} color={colors.white} />
                </Pressable>

                <View style={styles.sideGroup}>
                    {profileIndex !== -1
                        ? renderTab(state.routes[profileIndex], profileIndex)
                        : null}
                </View>
            </View>

            <QuickAddModal
                visible={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onOpenCamera={() => router.push('/meal-modal')}
                onOpenVoice={() => router.push('/voice-modal')}
                onOpenLabs={() => router.push('/labs-upload-modal')}
            />
        </>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={(props) => <CustomTabBar {...props} />}
        >
            <Tabs.Screen name="index" />
            <Tabs.Screen name="profile" />
            <Tabs.Screen name="labs" options={{ href: null }} />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.tabBar,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 10,
        paddingHorizontal: 8,
    },
    sideGroup: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    tabButton: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 4,
        minWidth: 64,
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '500',
        color: colors.textDisabled,
    },
    tabLabelActive: {
        color: colors.white,
        fontWeight: '600',
    },
    plusButton: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        marginHorizontal: 8,
    },
    pressed: {
        opacity: 0.75,
    },
    plusPressed: {
        opacity: 0.88,
        transform: [{ scale: 0.94 }],
    },
});