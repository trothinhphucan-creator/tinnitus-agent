import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '@tinnitus-agent/shared';
import { useAppStore } from '@/stores/useAppStore';
import { useEffect } from 'react';

export default function RootLayout() {
    const { hasCompletedOnboarding } = useAppStore();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        const inTabsGroup = segments[0] === '(tabs)';

        if (!hasCompletedOnboarding && inTabsGroup) {
            router.replace('/onboarding');
        } else if (hasCompletedOnboarding && !inTabsGroup) {
            router.replace('/(tabs)');
        }
    }, [hasCompletedOnboarding, segments, router]);

    return (
        <>
            <StatusBar style="light" backgroundColor={COLORS.background} />
            <Stack screenOptions={{
                headerShown: false, // Tabs layout manages its own header
                contentStyle: { backgroundColor: COLORS.background },
            }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="onboarding" options={{ presentation: 'fullScreenModal' }} />
            </Stack>
        </>
    );
}
