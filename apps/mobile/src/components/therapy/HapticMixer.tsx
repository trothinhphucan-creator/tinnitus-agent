import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';
import { Activity, X, Smartphone, Waves } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useHapticStore } from '@/stores/useHapticStore';
import { AVAILABLE_HAPTICS, HapticPatternType } from '@/services/haptic/haptic-service';

export function HapticMixer() {
    const { activePattern, intensity, setPattern, setIntensity, stop } = useHapticStore();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <Text style={styles.title}>📳 Haptic Sync</Text>
                    {activePattern && (
                        <TouchableOpacity style={styles.stopBtn} onPress={stop}>
                            <X color={COLORS.error} size={16} />
                            <Text style={styles.stopText}>Tắt rung</Text>
                        </TouchableOpacity>
                    )}
                </View>
                <Text style={styles.subtitle}>Phản hồi xúc giác giúp phân tán sự chú ý khỏi tiếng ù tai.</Text>
            </View>

            <View style={styles.patternGrid}>
                {AVAILABLE_HAPTICS.map((pattern) => {
                    const isActive = activePattern === pattern.id;
                    return (
                        <TouchableOpacity
                            key={pattern.id}
                            style={[styles.patternBtn, isActive && styles.patternBtnActive]}
                            onPress={() => setPattern(pattern.id)}
                        >
                            <Text style={styles.patternIcon}>{pattern.icon}</Text>
                            <View style={styles.patternTexts}>
                                <Text style={[styles.patternName, isActive && styles.patternNameActive]}>
                                    {pattern.name}
                                </Text>
                                <Text style={[styles.patternDesc, isActive && styles.patternDescActive]} numberOfLines={1}>
                                    {pattern.description}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {activePattern && (
                <View style={styles.intensitySection}>
                    <View style={styles.intensityHeader}>
                        <Activity color={COLORS.primaryLight} size={16} />
                        <Text style={styles.intensityLabel}>Cường độ rung ({(intensity * 100).toFixed(0)}%)</Text>
                    </View>
                    <Slider
                        style={styles.slider}
                        minimumValue={0}
                        maximumValue={1}
                        value={intensity}
                        onSlidingComplete={setIntensity}
                        minimumTrackTintColor={COLORS.primaryLight}
                        maximumTrackTintColor={COLORS.border}
                        thumbTintColor={COLORS.primary}
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        marginTop: 12,
    },
    header: {
        marginBottom: 16,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        lineHeight: 18,
    },
    stopBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(244, 67, 54, 0.2)',
        gap: 4,
    },
    stopText: {
        color: COLORS.error,
        fontSize: 12,
        fontWeight: '600',
    },
    patternGrid: {
        gap: 8,
    },
    patternBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        borderRadius: 12,
    },
    patternBtnActive: {
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        borderColor: COLORS.primaryDark,
    },
    patternIcon: {
        fontSize: 24,
        marginRight: 12,
    },
    patternTexts: {
        flex: 1,
    },
    patternName: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 2,
    },
    patternNameActive: {
        color: COLORS.primaryLight,
    },
    patternDesc: {
        color: COLORS.textMuted,
        fontSize: 13,
    },
    patternDescActive: {
        color: COLORS.textSecondary,
    },
    intensitySection: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    intensityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    intensityLabel: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '500',
    },
    slider: {
        width: '100%',
        height: 40,
    },
});
