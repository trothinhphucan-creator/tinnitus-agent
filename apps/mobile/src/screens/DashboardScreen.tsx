import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { COLORS } from '@tinnitus-agent/shared';
import { useCheckinStore } from '@/stores/useCheckinStore';
import { useQuizStore } from '@/stores/useQuizStore';
import { useHearingTestStore } from '@/stores/useHearingTestStore';
import { AudiogramChart } from '@/components/hearing-test/AudiogramChart';

const screenWidth = Dimensions.get('window').width;

export function DashboardScreen() {
    const { currentStreak, getWeeklyData } = useCheckinStore();
    const { totalScore: thiScore, activeQuizType } = useQuizStore();
    const { latestLeftEarData, latestRightEarData } = useHearingTestStore();

    const weeklyCheckins = getWeeklyData();

    // Transform check-in data for the charts
    const weekLabels = weeklyCheckins.length > 0
        ? weeklyCheckins.map(c => c.date.slice(5)) // MM-DD
        : ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

    const tinnitusData = weeklyCheckins.length > 0
        ? weeklyCheckins.map(c => c.tinnitus_level)
        : [0, 0, 0, 0, 0, 0, 0];

    // Default chart config
    const chartConfig = {
        backgroundGradientFrom: COLORS.surface,
        backgroundGradientTo: COLORS.surface,
        color: (opacity = 1) => `rgba(0, 188, 212, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(156, 163, 175, ${opacity})`,
        strokeWidth: 2,
        barPercentage: 0.5,
        useShadowColorFromDataset: false,
        propsForDots: {
            r: "4",
            strokeWidth: "2",
            stroke: COLORS.primaryDark
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.pageTitle}>Tiến Độ Trị Liệu</Text>

            {/* 1. At a Glance Stats */}
            <View style={styles.statsRow}>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>🔥 {currentStreak}</Text>
                    <Text style={styles.statLabel}>Báo danh liên tiếp</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statValue}>
                        {activeQuizType === 'thi' && thiScore > 0 ? thiScore : '--'}
                    </Text>
                    <Text style={styles.statLabel}>Điểm THI gần nhất</Text>
                </View>
            </View>

            {/* 2. Tinnitus Level Trend (Line Chart) */}
            <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Mức độ ù tai trong tuần (0-10)</Text>
                <LineChart
                    data={{
                        labels: weekLabels,
                        datasets: [
                            {
                                data: tinnitusData
                            }
                        ]
                    }}
                    width={screenWidth - 64} // padding
                    height={220}
                    yAxisLabel=""
                    yAxisSuffix=""
                    chartConfig={{
                        ...chartConfig,
                        color: (opacity = 1) => `rgba(244, 67, 54, ${opacity})`, // Red for tinnitus
                        propsForDots: { r: "4", strokeWidth: "2", stroke: "#D32F2F" }
                    }}
                    bezier
                    style={styles.chartStyle}
                    fromZero
                />
            </View>

            {/* 3. Sleep & Mood (Bar Chart) */}
            <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Chất lượng giấc ngủ & Tâm trạng</Text>
                <BarChart
                    data={{
                        labels: weekLabels,
                        datasets: [
                            {
                                data: weeklyCheckins.length > 0 ? weeklyCheckins.map(c => c.sleep_quality) : [0, 0, 0, 0, 0, 0, 0]
                            }
                        ]
                    }}
                    width={screenWidth - 64}
                    height={220}
                    yAxisLabel=""
                    yAxisSuffix=""
                    chartConfig={{
                        ...chartConfig,
                        color: (opacity = 1) => `rgba(139, 195, 74, ${opacity})`, // Green
                    }}
                    style={styles.chartStyle}
                    fromZero
                />
            </View>

            {/* 4. Latest Audiogram Snapshot */}
            <View style={styles.chartCard}>
                <Text style={styles.chartTitle}>Thính Lực Đồ Gần Nhất</Text>
                {(latestLeftEarData && latestLeftEarData.length > 0) || (latestRightEarData && latestRightEarData.length > 0) ? (
                    <View style={{ alignItems: 'center' }}>
                        <AudiogramChart
                            leftEarData={latestLeftEarData || []}
                            rightEarData={latestRightEarData || []}
                            width={screenWidth - 80}
                            height={280}
                        />
                    </View>
                ) : (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>Bạn chưa thực hiện bài đo thính lực nào.</Text>
                    </View>
                )}
            </View>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    pageTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 24,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 24,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.primaryDark,
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontWeight: '500',
        textAlign: 'center',
    },
    chartCard: {
        backgroundColor: COLORS.surface,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginBottom: 24,
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 16,
    },
    chartStyle: {
        borderRadius: 12,
    },
    emptyState: {
        padding: 24,
        backgroundColor: COLORS.background,
        borderRadius: 12,
        alignItems: 'center',
    },
    emptyText: {
        color: COLORS.textMuted,
        fontSize: 14,
    }
});
