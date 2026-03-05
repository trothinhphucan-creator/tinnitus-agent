import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';
import { Sun, CheckCircle2, Flame } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useCheckinStore } from '@/stores/useCheckinStore';

export function MorningCheckin() {
    const { submitCheckin, hasCheckedInToday, currentStreak } = useCheckinStore();

    const [sleep, setSleep] = useState(3);
    const [tinnitus, setTinnitus] = useState(5);
    const [mood, setMood] = useState(3);

    const isCompleted = hasCheckedInToday();

    const handleSave = () => {
        submitCheckin(sleep, mood, tinnitus);
    };

    const renderEmoji = (val: number, type: 'sleep' | 'mood') => {
        if (type === 'sleep') {
            if (val <= 2) return '🥱';
            if (val === 3) return '😐';
            return '😌';
        } else {
            if (val <= 2) return '🌧';
            if (val === 3) return '⛅️';
            return '☀️';
        }
    };

    if (isCompleted) {
        return (
            <View style={[styles.container, styles.completedContainer]}>
                <CheckCircle2 color={COLORS.primary} size={48} />
                <Text style={styles.title}>Đã báo danh hôm nay</Text>
                <Text style={styles.subtitle}>Cảm ơn bạn đã cập nhật tình hình!</Text>

                <View style={styles.streakBadge}>
                    <Flame color="#FF9800" size={20} fill="#FF9800" />
                    <Text style={styles.streakText}>{currentStreak} ngày liên tiếp</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Sun color="#FFB300" size={24} />
                <Text style={styles.title}>Buổi sáng tốt lành!</Text>
            </View>
            <Text style={styles.subtitle}>Cùng Tinni điểm tâm trạng hôm nay nhé.</Text>

            {/* Sleep Scale */}
            <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                    <Text style={styles.label}>Giấc ngủ đêm qua</Text>
                    <Text style={styles.valueText}>{renderEmoji(sleep, 'sleep')}</Text>
                </View>
                <Slider
                    style={styles.slider}
                    minimumValue={1}
                    maximumValue={5}
                    step={1}
                    value={sleep}
                    onValueChange={setSleep}
                    minimumTrackTintColor={COLORS.primary}
                    maximumTrackTintColor={COLORS.border}
                    thumbTintColor={COLORS.primaryDark}
                />
                <View style={styles.scaleLabels}>
                    <Text style={styles.scaleText}>Rất tệ</Text>
                    <Text style={styles.scaleText}>Tuyệt vời</Text>
                </View>
            </View>

            {/* Tinnitus Scale */}
            <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                    <Text style={styles.label}>Âm lượng ù tai lúc thức dậy</Text>
                    <Text style={styles.valueText}>{tinnitus}/10</Text>
                </View>
                <Slider
                    style={styles.slider}
                    minimumValue={1}
                    maximumValue={10}
                    step={1}
                    value={tinnitus}
                    onValueChange={setTinnitus}
                    minimumTrackTintColor="#F44336"
                    maximumTrackTintColor={COLORS.border}
                    thumbTintColor="#D32F2F"
                />
                <View style={styles.scaleLabels}>
                    <Text style={styles.scaleText}>Gần như không nghe</Text>
                    <Text style={styles.scaleText}>Rất chói tai</Text>
                </View>
            </View>

            {/* Mood Scale */}
            <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                    <Text style={styles.label}>Tâm trạng hiện tại</Text>
                    <Text style={styles.valueText}>{renderEmoji(mood, 'mood')}</Text>
                </View>
                <Slider
                    style={styles.slider}
                    minimumValue={1}
                    maximumValue={5}
                    step={1}
                    value={mood}
                    onValueChange={setMood}
                    minimumTrackTintColor={COLORS.primaryLight}
                    maximumTrackTintColor={COLORS.border}
                    thumbTintColor={COLORS.primary}
                />
                <View style={styles.scaleLabels}>
                    <Text style={styles.scaleText}>Chán nản</Text>
                    <Text style={styles.scaleText}>Tích cực</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.btn} onPress={handleSave}>
                <Text style={styles.btnText}>Hoàn tất báo danh</Text>
            </TouchableOpacity>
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
    completedContainer: {
        alignItems: 'center',
        paddingVertical: 32,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textMuted,
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 20,
    },
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.text,
    },
    valueText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primaryDark,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    scaleLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
    },
    scaleText: {
        fontSize: 12,
        color: COLORS.textMuted,
    },
    btn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
    },
    btnText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 152, 0, 0.1)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 16,
        gap: 6,
    },
    streakText: {
        color: '#FF9800',
        fontWeight: '700',
        fontSize: 15,
    }
});
