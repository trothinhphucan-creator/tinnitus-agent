import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Sparkles, ArrowRight } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useAppStore } from '@/stores/useAppStore';
import { useChatStore } from '@/stores/useChatStore';

export function OnboardingScreen() {
    const { completeOnboarding } = useAppStore();
    const { addMessage } = useChatStore();

    const [step, setStep] = useState(1);
    const [name, setName] = useState('');
    const [duration, setDuration] = useState<'< 3 tháng' | '3-6 tháng' | '6-12 tháng' | '> 1 năm' | ''>('');

    const handleNext = () => {
        if (step === 1 && name.trim()) {
            setStep(2);
        } else if (step === 2 && duration) {
            // Complete Onboarding
            completeOnboarding(name, duration);

            // Inject the first welcome message into the Chat Store so Tinni greets them by name
            addMessage({
                role: 'assistant',
                content: `Chào ${name}! Mình là Tinni, bạn đồng hành của bạn trong hành trình kiểm soát tiếng ù tai. Mình thấy bạn đã bị ù tai ${duration}. Hãy kể cho mình nghe cảm giác hiện tại của bạn nhé?`,
                timestamp: new Date().toISOString()
            });
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>

                <View style={styles.iconContainer}>
                    <Sparkles color={COLORS.primary} size={48} />
                </View>

                {step === 1 ? (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>Xin chào!</Text>
                        <Text style={styles.subtitle}>Để Tinni có thể xưng hô và cá nhân hoá lộ trình trị liệu hiệu quả nhất, bạn tên là gì?</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Nhập tên của bạn"
                            placeholderTextColor={COLORS.textMuted}
                            value={name}
                            onChangeText={setName}
                            autoFocus
                        />
                    </View>
                ) : (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>Tinni cần biết thêm một chút</Text>
                        <Text style={styles.subtitle}>Tiếng ù tai này đã làm phiền bạn bao lâu rồi?</Text>

                        <View style={styles.optionsGrid}>
                            {['< 3 tháng', '3-6 tháng', '6-12 tháng', '> 1 năm'].map((opt) => (
                                <TouchableOpacity
                                    key={opt}
                                    style={[
                                        styles.optionBtn,
                                        duration === opt && styles.optionBtnSelected
                                    ]}
                                    onPress={() => setDuration(opt as any)}
                                >
                                    <Text style={[
                                        styles.optionText,
                                        duration === opt && styles.optionTextSelected
                                    ]}>{opt}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.primaryBtn,
                        ((step === 1 && !name.trim()) || (step === 2 && !duration)) && styles.primaryBtnDisabled
                    ]}
                    onPress={handleNext}
                    disabled={(step === 1 && !name.trim()) || (step === 2 && !duration)}
                >
                    <Text style={styles.primaryBtnText}>Tiếp tục</Text>
                    <ArrowRight color="#fff" size={20} />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 24,
        justifyContent: 'center',
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
    },
    stepContainer: {
        width: '100%',
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textMuted,
        marginBottom: 32,
        lineHeight: 24,
    },
    input: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 16,
        padding: 20,
        fontSize: 18,
        color: COLORS.text,
    },
    optionsGrid: {
        gap: 12,
    },
    optionBtn: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
    },
    optionBtnSelected: {
        borderColor: COLORS.primaryDark,
        backgroundColor: 'rgba(0, 188, 212, 0.05)',
    },
    optionText: {
        fontSize: 16,
        color: COLORS.text,
        fontWeight: '600',
    },
    optionTextSelected: {
        color: COLORS.primaryDark,
        fontWeight: '700',
    },
    footer: {
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    primaryBtn: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        borderRadius: 16,
        gap: 8,
    },
    primaryBtnDisabled: {
        backgroundColor: COLORS.border,
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    }
});
