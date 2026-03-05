import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Volume2, VolumeX, Save, Play, RefreshCcw } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { ToneGenerator, ToneGeneratorRef } from './ToneGenerator';
import { AudiogramChart, AudiogramDataPoint, AUDIOGRAM_FREQUENCIES } from './AudiogramChart';
import { useHearingTestStore } from '@/stores/useHearingTestStore';

type TestStage = 'intro' | 'testing' | 'results';

export function HearingTest() {
    const toneGenRef = useRef<ToneGeneratorRef>(null);
    const { saveAudiogramData } = useHearingTestStore();

    // State for overall flow
    const [stage, setStage] = useState<TestStage>('intro');
    const [testEar, setTestEar] = useState<'left' | 'right'>('right'); // Clinical standard: start right ear
    const [freqIndex, setFreqIndex] = useState(0);

    // State for audiometer
    const [currentVolume, setCurrentVolume] = useState(0); // dB HL (mapped mathematically from 0-1)
    const [isPlaying, setIsPlaying] = useState(false);

    // Results
    const [leftEarData, setLeftEarData] = useState<AudiogramDataPoint[]>([]);
    const [rightEarData, setRightEarData] = useState<AudiogramDataPoint[]>([]);

    // Derived state
    const currentFrequency = AUDIOGRAM_FREQUENCIES[freqIndex];

    // Sync Audio Engine
    useEffect(() => {
        if (isPlaying) {
            // Very basic linear mapping for MVP: 0dB = 0.01 volume, 100dB = 1.0 volume
            const engineVol = Math.max(0.01, currentVolume / 100);
            toneGenRef.current?.playTone(currentFrequency, engineVol, testEar);
        } else {
            toneGenRef.current?.stopTone();
        }
    }, [isPlaying, currentFrequency, currentVolume, testEar]);

    const startTest = () => {
        setStage('testing');
        setTestEar('right');
        setFreqIndex(0);
        setCurrentVolume(30); // Start at standard safe 30dB
        setLeftEarData([]);
        setRightEarData([]);
    };

    const handleLevelDetected = () => {
        // Save data point
        const point: AudiogramDataPoint = {
            frequency: currentFrequency,
            volumeDB: currentVolume
        };

        if (testEar === 'right') {
            setRightEarData(prev => [...prev, point]);
        } else {
            setLeftEarData(prev => [...prev, point]);
        }

        setIsPlaying(false);

        // Progress to next frequency
        if (freqIndex < AUDIOGRAM_FREQUENCIES.length - 1) {
            setFreqIndex(prev => prev + 1);
            setCurrentVolume(30); // Reset volume for next pitch
        } else if (testEar === 'right') {
            // Start left ear
            setTestEar('left');
            setFreqIndex(0);
            setCurrentVolume(30);
        } else {
            // Done
            const finalLeftData = [...leftEarData, point];
            const finalRightData = rightEarData;

            saveAudiogramData(finalLeftData, finalRightData);
            setStage('results');
        }
    };

    const increaseVolume = () => setCurrentVolume(Math.min(100, currentVolume + 5)); // +5dB
    const decreaseVolume = () => setCurrentVolume(Math.max(0, currentVolume - 5));   // -5dB
    const togglePlay = () => setIsPlaying(!isPlaying);

    if (stage === 'intro') {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Đo Thính Lực Đồ</Text>
                <Text style={styles.subtitle}>
                    Bài kiểm tra này sẽ khảo sát ngưỡng nghe của bạn qua 6 dải tần số chuẩn lâm sàng.
                    Vui lòng đeo tai nghe ở nơi yên tĩnh.
                </Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={startTest}>
                    <Play color="#fff" size={18} />
                    <Text style={styles.primaryBtnText}>Bắt đầu đo</Text>
                </TouchableOpacity>
                <ToneGenerator ref={toneGenRef} />
            </View>
        );
    }

    if (stage === 'results') {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>Kết quả Thính Lực Đồ</Text>
                <Text style={styles.subtitle}>Bản ghi nhận diện ngưỡng nghe hiện tại của bạn.</Text>

                <AudiogramChart
                    leftEarData={leftEarData}
                    rightEarData={rightEarData}
                    width={280} // fit inside chat bubble
                    height={280}
                />

                <TouchableOpacity style={styles.secondaryBtn} onPress={startTest}>
                    <RefreshCcw color={COLORS.primaryLight} size={16} />
                    <Text style={styles.secondaryBtnText}>Đo lại</Text>
                </TouchableOpacity>
                <ToneGenerator ref={toneGenRef} />
            </View>
        );
    }

    // Testing Stage
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Đo Thính Lực: Tai {testEar === 'right' ? 'Phải' : 'Trái'}</Text>

            {/* Progress Tracker */}
            <View style={styles.progressRow}>
                {AUDIOGRAM_FREQUENCIES.map((freq, idx) => (
                    <View
                        key={freq}
                        style={[
                            styles.progressDot,
                            idx < freqIndex && styles.progressDotDone,
                            idx === freqIndex && styles.progressDotActive
                        ]}
                    />
                ))}
            </View>

            <View style={styles.testPanel}>
                <Text style={styles.freqText}>{currentFrequency >= 1000 ? (currentFrequency / 1000) + ' kHz' : currentFrequency + ' Hz'}</Text>

                <View style={styles.controlsRow}>
                    <TouchableOpacity style={styles.volBtn} onPress={decreaseVolume}>
                        <Text style={styles.volBtnText}>Khẽ hơn</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.playBtn, isPlaying && styles.playBtnActive]}
                        onPress={togglePlay}
                    >
                        {isPlaying ? <Volume2 color="#fff" size={24} /> : <Play color="#fff" size={24} />}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.volBtn} onPress={increaseVolume}>
                        <Text style={styles.volBtnText}>To hơn</Text>
                    </TouchableOpacity>
                </View>
                <Text style={styles.volHintText}>{currentVolume} dB</Text>
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleLevelDetected}>
                <Text style={styles.primaryBtnText}>Tôi nghe thấy mức này</Text>
            </TouchableOpacity>

            <ToneGenerator ref={toneGenRef} />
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
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 13,
        color: COLORS.textMuted,
        marginBottom: 16,
    },
    primaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
        marginTop: 12,
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
        marginTop: 16,
    },
    secondaryBtnText: {
        color: COLORS.primaryLight,
        fontSize: 14,
        fontWeight: '600',
    },
    progressRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 20,
    },
    progressDot: {
        width: 24,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.border,
    },
    progressDotDone: {
        backgroundColor: COLORS.primary,
    },
    progressDotActive: {
        backgroundColor: COLORS.primaryLight,
    },
    testPanel: {
        alignItems: 'center',
        marginBottom: 24,
        backgroundColor: COLORS.background,
        padding: 20,
        borderRadius: 16,
    },
    freqText: {
        fontSize: 28,
        fontWeight: '300',
        color: COLORS.text,
        marginBottom: 20,
        fontVariant: ['tabular-nums'],
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    playBtn: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: COLORS.primaryDark,
        alignItems: 'center',
        justifyContent: 'center',
    },
    playBtnActive: {
        backgroundColor: COLORS.primaryLight,
    },
    volBtn: {
        padding: 12,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    volBtnText: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontWeight: '500',
    },
    volHintText: {
        fontSize: 12,
        color: COLORS.textMuted,
    }
});
