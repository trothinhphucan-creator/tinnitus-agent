import { Tabs } from 'expo-router';
import { MessageCircle, Activity, Star } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { TouchableOpacity, Text, View, Modal, StyleSheet } from 'react-native';
import { useState } from 'react';
import { PaywallScreen } from '@/screens/PaywallScreen';

export default function TabLayout() {
    const [isPaywallVisible, setIsPaywallVisible] = useState(false);

    return (
        <>
            <Tabs screenOptions={{
                tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border },
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                headerShown: true,
                headerStyle: { backgroundColor: COLORS.surface },
                headerTintColor: COLORS.text,
                headerShadowVisible: false,
            }}>
                <Tabs.Screen
                    name="index"
                    options={{
                        title: 'Tinni',
                        tabBarIcon: ({ color, size }) => <MessageCircle color={color} size={size} />,
                        headerRight: () => (
                            <TouchableOpacity style={styles.premiumBtn} onPress={() => setIsPaywallVisible(true)}>
                                <Star color={COLORS.primaryLight} size={14} fill={COLORS.primaryLight} />
                                <Text style={styles.premiumText}>PRO</Text>
                            </TouchableOpacity>
                        ),
                        headerLeft: () => <View style={{ width: 16 }} /> // balance spacing
                    }}
                />
                <Tabs.Screen
                    name="dashboard"
                    options={{
                        title: 'Tiến Độ',
                        tabBarIcon: ({ color, size }) => <Activity color={color} size={size} />,
                    }}
                />
            </Tabs>

            <Modal
                visible={isPaywallVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setIsPaywallVisible(false)}
            >
                <PaywallScreen onClose={() => setIsPaywallVisible(false)} />
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    premiumBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 188, 212, 0.15)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        marginRight: 16,
        gap: 6,
    },
    premiumText: {
        color: COLORS.primaryLight,
        fontWeight: '800',
        fontSize: 12,
    }
});
