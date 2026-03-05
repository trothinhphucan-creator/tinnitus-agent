import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import Slider from '@react-native-community/slider';
import { Play, Pause, X, Plus } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useAudioStore } from '@/stores/useAudioStore';
import { AVAILABLE_SOUNDS } from '@/services/audio/audio-service';

export function SoundMixer() {
    const { isMasterPlaying, activeTracks, toggleMasterPlay, updateVolume, removeTrack, addTrack } = useAudioStore();

    const handleAddTrack = (trackId: string) => {
        addTrack(trackId);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.titleRow}>
                    <Text style={styles.title}>🎧 Sound Therapy</Text>
                    <TouchableOpacity style={styles.playButton} onPress={toggleMasterPlay}>
                        {isMasterPlaying ? (
                            <Pause color={COLORS.background} size={20} fill={COLORS.background} />
                        ) : (
                            <Play color={COLORS.background} size={20} fill={COLORS.background} />
                        )}
                        <Text style={styles.playButtonText}>{isMasterPlaying ? 'Tạm dừng' : 'Phát tất cả'}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView style={styles.tracksContainer} showsVerticalScrollIndicator={false}>
                {/* Active Tracks */}
                {activeTracks.length > 0 ? (
                    <View style={styles.activeSection}>
                        <Text style={styles.sectionLabel}>Âm thanh đang bật</Text>
                        {activeTracks.map((track) => (
                            <View key={track.id} style={styles.trackContent}>
                                <View style={styles.trackInfo}>
                                    <Text style={styles.trackIcon}>{track.icon}</Text>
                                    <Text style={styles.trackName}>{track.name}</Text>
                                    <TouchableOpacity onPress={() => removeTrack(track.id)} style={styles.removeBtn}>
                                        <X color={COLORS.textMuted} size={18} />
                                    </TouchableOpacity>
                                </View>
                                <Slider
                                    style={styles.slider}
                                    minimumValue={0}
                                    maximumValue={1}
                                    value={track.volume}
                                    onSlidingComplete={(value) => updateVolume(track.id, value)}
                                    minimumTrackTintColor={COLORS.primary}
                                    maximumTrackTintColor={COLORS.border}
                                    thumbTintColor={COLORS.primaryLight}
                                />
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={styles.emptyText}>Chưa có âm thanh nào. Hãy chọn bên dưới để bắt đầu trị liệu.</Text>
                )}

                {/* Available Library */}
                <View style={styles.librarySection}>
                    <Text style={styles.sectionLabel}>Thư viện âm thanh</Text>
                    <View style={styles.libraryGrid}>
                        {AVAILABLE_SOUNDS.filter(s => !activeTracks.find(t => t.id === s.id)).map((sound) => (
                            <TouchableOpacity
                                key={sound.id}
                                style={styles.libraryItem}
                                onPress={() => handleAddTrack(sound.id)}
                            >
                                <View style={styles.libraryIconWrap}>
                                    <Text style={styles.libraryIcon}>{sound.icon}</Text>
                                </View>
                                <Text style={styles.libraryName}>{sound.name}</Text>
                                <Plus color={COLORS.primaryLight} size={16} style={styles.plusIcon} />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </ScrollView>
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
        maxHeight: 400,
        marginTop: 12,
    },
    header: {
        marginBottom: 16,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.text,
    },
    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    playButtonText: {
        color: COLORS.background,
        fontWeight: '700',
        fontSize: 14,
    },
    tracksContainer: {
        flexGrow: 0,
    },
    activeSection: {
        marginBottom: 20,
    },
    sectionLabel: {
        color: COLORS.textMuted,
        fontSize: 12,
        textTransform: 'uppercase',
        fontWeight: '700',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    trackContent: {
        backgroundColor: COLORS.surfaceLight,
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
    },
    trackInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    trackIcon: {
        fontSize: 20,
        marginRight: 10,
    },
    trackName: {
        flex: 1,
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '500',
    },
    removeBtn: {
        padding: 4,
    },
    slider: {
        width: '100%',
        height: 30,
    },
    emptyText: {
        color: COLORS.textMuted,
        fontStyle: 'italic',
        marginBottom: 16,
    },
    librarySection: {
        marginTop: 4,
    },
    libraryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    libraryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 8,
        paddingRight: 12,
        borderRadius: 24,
    },
    libraryIconWrap: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: COLORS.surfaceLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    libraryIcon: {
        fontSize: 14,
    },
    libraryName: {
        color: COLORS.textSecondary,
        fontSize: 14,
    },
    plusIcon: {
        marginLeft: 6,
    },
});
