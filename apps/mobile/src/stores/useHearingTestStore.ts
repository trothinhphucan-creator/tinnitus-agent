import { create } from 'zustand';
import { AudiogramDataPoint } from '@/components/hearing-test/AudiogramChart';

interface HearingTestState {
    currentFrequency: number; // Hz
    currentVolume: number; // 0 to 1
    testEar: 'left' | 'right' | 'both';
    isPlaying: boolean;

    // Results
    matchedFrequency: number | null;
    matchedVolume: number | null;

    // Audiogram Data points
    latestLeftEarData: AudiogramDataPoint[] | null;
    latestRightEarData: AudiogramDataPoint[] | null;

    setFrequency: (freq: number) => void;
    setVolume: (vol: number) => void;
    setTestEar: (ear: 'left' | 'right' | 'both') => void;
    setIsPlaying: (playing: boolean) => void;
    saveMatch: () => void;
    saveAudiogramData: (leftData: AudiogramDataPoint[], rightData: AudiogramDataPoint[]) => void;
    reset: () => void;
}

export const useHearingTestStore = create<HearingTestState>((set, get) => ({
    currentFrequency: 4000, // Common starting tinnitus freq
    currentVolume: 0.2, // Safe starting volume
    testEar: 'both',
    isPlaying: false,

    matchedFrequency: null,
    matchedVolume: null,
    latestLeftEarData: null,
    latestRightEarData: null,

    setFrequency: (freq) => set({ currentFrequency: Math.max(20, Math.min(20000, freq)) }),
    setVolume: (vol) => set({ currentVolume: Math.max(0, Math.min(1, vol)) }),
    setTestEar: (ear) => set({ testEar: ear }),
    setIsPlaying: (playing) => set({ isPlaying: playing }),

    saveMatch: () => {
        const { currentFrequency, currentVolume } = get();
        set({
            matchedFrequency: currentFrequency,
            matchedVolume: currentVolume,
            isPlaying: false, // auto stop tone
        });
    },

    saveAudiogramData: (leftData, rightData) => {
        set({
            latestLeftEarData: leftData,
            latestRightEarData: rightData
        });
    },

    reset: () => set({
        currentFrequency: 4000,
        currentVolume: 0.2,
        isPlaying: false,
        matchedFrequency: null,
        matchedVolume: null,
    })
}));
