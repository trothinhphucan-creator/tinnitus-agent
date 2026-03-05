import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';
import { Volume2, VolumeX, Save, Ear, RefreshCcw } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useHearingTestStore } from '@/stores/useHearingTestStore';
import { ToneGenerator, ToneGeneratorRef } from './ToneGenerator';

export function PitchMatchingTest() {
  const {
    currentFrequency, currentVolume, testEar, isPlaying, matchedFrequency,
    setFrequency, setVolume, setTestEar, setIsPlaying, saveMatch, reset
  } = useHearingTestStore();

  const toneGenRef = useRef<ToneGeneratorRef>(null);

  // Sync state to the WebAudio API through refs whenever state changes
  useEffect(() => {
    if (isPlaying) {
      toneGenRef.current?.playTone(currentFrequency, currentVolume, testEar);
    } else {
      toneGenRef.current?.stopTone();
    }
  }, [isPlaying, currentFrequency, currentVolume, testEar]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleFormatFreq = (freq: number) => {
    return freq >= 1000 ? ((freq / 1000).toFixed(1) + " kHz") : (Math.round(freq) + " Hz");
  };

  if (matchedFrequency) {
    return (
      <View style={[styles.container, styles.successContainer]}>
        <Text style={styles.successTitle}>✅ Đã lưu cấu hình Ù Tai</Text>
        <Text style={styles.successDesc}>Tần số: <Text style={styles.highlight}>{handleFormatFreq(matchedFrequency)}</Text></Text>
        <Text style={styles.successDesc}>Âm lượng nhận diện: <Text style={styles.highlight}>{Math.round(useHearingTestStore.getState().matchedVolume! * 100)}%</Text></Text>
        <TouchableOpacity style={styles.resetBtn} onPress={reset}>
          <RefreshCcw color={COLORS.primaryLight} size={14} />
          <Text style={styles.resetBtnText}>Đo lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pitch Matching Test</Text>
      <Text style={styles.subtitle}>Hãy điều chỉnh tần số của âm thanh dải tần rộng sát với tiếng ù ở tai bạn nhất.</Text>

      {/* Ear Selector */}
      <View style={styles.earSelector}>
        {(['left', 'both', 'right'] as const).map(ear => (
          <TouchableOpacity
            key={ear}
            style={[styles.earBtn, testEar === ear && styles.earBtnActive]}
            onPress={() => setTestEar(ear)}
          >
            <Ear color={testEar === ear ? COLORS.primaryDark : COLORS.textMuted} size={16} />
            <Text style={[styles.earBtnText, testEar === ear && styles.earBtnTextActive]}>
              {ear === 'left' ? 'Tai trái' : ear === 'right' ? 'Tai phải' : 'Hai tai'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Main Play Toggle */}
      <View style={styles.previewRow}>
        <TouchableOpacity
          style={[styles.playWrapper, isPlaying && styles.playWrapperActive]}
          onPress={togglePlay}
        >
          {isPlaying ? (
            <VolumeX color={COLORS.error} size={28} />
          ) : (
            <Volume2 color={COLORS.primary} size={28} />
          )}
        </TouchableOpacity>
        <View style={styles.currentStats}>
          <Text style={styles.statLarge}>{handleFormatFreq(currentFrequency)}</Text>
          <Text style={styles.statSmall}>Vol: {Math.round(currentVolume * 100)}%</Text>
        </View>
      </View>

      {/* Frequency Control */}
      <View style={styles.controlGroup}>
        <Text style={styles.controlLabel}>Tần số (Pitch)</Text>
        <Slider
          style={styles.slider}
          minimumValue={20}
          maximumValue={12000} // Most clinical audiometers cap out at ~12kHz for tinnitus matching, mostly 8kHz
          value={currentFrequency}
          onValueChange={setFrequency}
          minimumTrackTintColor={COLORS.primaryDark}
          maximumTrackTintColor={COLORS.border}
          thumbTintColor={COLORS.primaryLight}
        />
        <View style={styles.sliderLabels}>
          <Text style={styles.sliderMinMax}>20 Hz</Text>
          <Text style={styles.sliderMinMax}>12 kHz</Text>
        </View>
      </View>

      {/* Volume Control */}
      <View style={styles.controlGroup}>
        <Text style={styles.controlLabel}>Âm lượng (Loudness)</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={1}
          value={currentVolume}
          onValueChange={setVolume}
          minimumTrackTintColor={COLORS.primaryDark}
          maximumTrackTintColor={COLORS.border}
          thumbTintColor={COLORS.primaryLight}
        />
      </View>

      <TouchableOpacity style={styles.saveBtn} onPress={saveMatch}>
        <Save color="#fff" size={18} />
        <Text style={styles.saveBtnText}>Lưu kết quả & Dừng</Text>
      </TouchableOpacity>

      {/* Hidden WebAudio Synthesis Engine */}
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
  successContainer: {
    backgroundColor: 'rgba(0, 188, 212, 0.05)',
    borderColor: 'rgba(0, 188, 212, 0.3)',
    alignItems: 'center',
    paddingVertical: 20,
  },
  successTitle: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  successDesc: {
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 4,
  },
  highlight: {
    fontWeight: '700',
    color: COLORS.primaryLight,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 188, 212, 0.1)',
  },
  resetBtnText: {
    color: COLORS.primaryLight,
    fontWeight: '600',
    fontSize: 13,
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
  earSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  earBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 6,
    gap: 6,
  },
  earBtnActive: {
    backgroundColor: 'rgba(0, 188, 212, 0.1)',
  },
  earBtnText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  earBtnTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 12,
  },
  playWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 188, 212, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  playWrapperActive: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  currentStats: {
    flex: 1,
  },
  statLarge: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.primaryLight,
    fontVariant: ['tabular-nums'],
  },
  statSmall: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  controlGroup: {
    marginBottom: 20,
  },
  controlLabel: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  sliderMinMax: {
    fontSize: 11,
    color: COLORS.border,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
