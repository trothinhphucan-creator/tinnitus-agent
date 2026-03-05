import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Line, Circle, Path, G, Text as SvgText } from 'react-native-svg';
import { COLORS } from '@tinnitus-agent/shared';

// Clinical Audiogram Standard Frequencies (Hz)
export const AUDIOGRAM_FREQUENCIES = [250, 500, 1000, 2000, 4000, 8000];

// Standard Volume levels in dB HL (typical test range: -10 to 120)
// For our MVP, we map this from 0 (normal) to 100 (severe loss) for visual simplicity
export const AUDIOGRAM_VOLUMES = [0, 20, 40, 60, 80, 100];

export interface AudiogramDataPoint {
    frequency: number;
    volumeDB: number; // dB HL
}

interface Props {
    leftEarData?: AudiogramDataPoint[];
    rightEarData?: AudiogramDataPoint[];
    width?: number;
    height?: number;
}

export function AudiogramChart({
    leftEarData = [],
    rightEarData = [],
    width = 300,
    height = 300
}: Props) {

    const padding = 30;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Chart axes limits
    const minFreqIndex = 0;
    const maxFreqIndex = AUDIOGRAM_FREQUENCIES.length - 1;
    const minVol = 0;   // Top of graph (Normal hearing)
    const maxVol = 100; // Bottom of graph (Profound loss)

    // Coordinate mappers
    const getX = (freq: number) => {
        // Clinical audiograms use logarithmic spacing on the X-axis for octaves.
        const index = AUDIOGRAM_FREQUENCIES.indexOf(freq);
        if (index === -1) return padding; // Fallback
        return padding + (index / maxFreqIndex) * graphWidth;
    };

    const getY = (db: number) => {
        // Clinical audiograms invert the Y-axis (lower dB is higher up)
        const normalized = Math.max(minVol, Math.min(maxVol, db));
        const ratio = (normalized - minVol) / (maxVol - minVol);
        return padding + ratio * graphHeight;
    };

    // Generate SVG Path for a line connecting data points
    const generatePath = (data: AudiogramDataPoint[]) => {
        if (data.length === 0) return '';
        // Sort array by frequency just in case
        const sorted = [...data].sort((a, b) => a.frequency - b.frequency);
        return sorted.reduce((path, point, i) => {
            const x = getX(point.frequency);
            const y = getY(point.volumeDB);
            return path + (i === 0 ? 'M' : 'L') + ' ' + x + ' ' + y;
        }, '');
    };

    return (
        <View style={styles.container}>
            <Svg width={width} height={height}>
                {/* Helper/Background Grid */}
                <G>
                    {/* Horizontal lines (Volume dB) */}
                    {AUDIOGRAM_VOLUMES.map((vol) => {
                        const y = getY(vol);
                        return (
                            <G key={"vol-" + vol}>
                                <Line
                                    x1={padding}
                                    y1={y}
                                    x2={width - padding}
                                    y2={y}
                                    stroke={COLORS.border}
                                    strokeWidth="1"
                                    strokeDasharray={vol === 20 ? undefined : "4"}
                                />
                                <SvgText
                                    x={padding - 5}
                                    y={y + 4}
                                    fill={COLORS.textMuted}
                                    fontSize="10"
                                    textAnchor="end"
                                >
                                    {vol}
                                </SvgText>
                            </G>
                        );
                    })}

                    {/* Vertical lines (Frequencies) */}
                    {AUDIOGRAM_FREQUENCIES.map((freq) => {
                        const x = getX(freq);
                        return (
                            <G key={"freq-" + freq}>
                                <Line
                                    x1={x}
                                    y1={padding}
                                    x2={x}
                                    y2={height - padding}
                                    stroke={COLORS.border}
                                    strokeWidth="1"
                                    strokeDasharray="4"
                                />
                                <SvgText
                                    x={x}
                                    y={height - padding + 15}
                                    fill={COLORS.textMuted}
                                    fontSize="10"
                                    textAnchor="middle"
                                >
                                    {freq >= 1000 ? (freq / 1000 + "k") : freq}
                                </SvgText>
                            </G>
                        );
                    })}
                </G>

                {/* Right Ear (Red Circle, solid line) */}
                {rightEarData.length > 0 && (
                    <G>
                        <Path
                            d={generatePath(rightEarData)}
                            fill="none"
                            stroke="#F44336"
                            strokeWidth="2"
                        />
                        {rightEarData.map((pt, i) => (
                            <Circle
                                key={"re-" + i}
                                cx={getX(pt.frequency)}
                                cy={getY(pt.volumeDB)}
                                r="4"
                                fill="#F44336"
                            />
                        ))}
                    </G>
                )}

                {/* Left Ear (Blue X, dashed line) */}
                {leftEarData.length > 0 && (
                    <G>
                        <Path
                            d={generatePath(leftEarData)}
                            fill="none"
                            stroke="#2196F3"
                            strokeWidth="2"
                            strokeDasharray="5"
                        />
                        {leftEarData.map((pt, i) => {
                            const x = getX(pt.frequency);
                            const y = getY(pt.volumeDB);
                            return (
                                <G key={"le-" + i}>
                                    <Line x1={x - 4} y1={y - 4} x2={x + 4} y2={y + 4} stroke="#2196F3" strokeWidth="2" />
                                    <Line x1={x + 4} y1={y - 4} x2={x - 4} y2={y + 4} stroke="#2196F3" strokeWidth="2" />
                                </G>
                            );
                        })}
                    </G>
                )}
            </Svg>

            {/* Legend */}
            <View style={styles.legendContainer}>
                <View style={styles.legendItem}>
                    <View style={[styles.legendIconWrapper, { borderColor: '#2196F3' }]}>
                        <Text style={[styles.legendX, { color: '#2196F3' }]}>✕</Text>
                    </View>
                    <Text style={styles.legendText}>Tai trái (Left)</Text>
                </View>
                <View style={styles.legendItem}>
                    <View style={[styles.legendIconWrapper, { borderColor: '#F44336' }]}>
                        <View style={[styles.legendCircle, { backgroundColor: '#F44336' }]} />
                    </View>
                    <Text style={styles.legendText}>Tai phải (Right)</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 12,
    },
    legendContainer: {
        flexDirection: 'row',
        marginTop: 16,
        gap: 24,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendIconWrapper: {
        width: 20,
        height: 20,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 4,
        backgroundColor: COLORS.background,
    },
    legendX: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    legendCircle: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    legendText: {
        color: COLORS.text,
        fontSize: 12,
    },
});
