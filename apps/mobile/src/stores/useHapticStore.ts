import { create } from 'zustand';
import { HapticService, HapticPatternType, AVAILABLE_HAPTICS } from '@/services/haptic/haptic-service';

interface HapticState {
    activePattern: HapticPatternType | null;
    intensity: number; // 0 to 1
    isSyncingWithAudio: boolean;

    setPattern: (patternId: HapticPatternType | null) => void;
    setIntensity: (intensity: number) => void;
    toggleAudioSync: () => void;
    stop: () => void;
}

export const useHapticStore = create<HapticState>((set, get) => ({
    activePattern: null,
    intensity: 0.5,
    isSyncingWithAudio: false,

    setPattern: (patternId) => {
        set({ activePattern: patternId });
        if (patternId) {
            HapticService.setIntensity(get().intensity);
            HapticService.playPattern(patternId);
        } else {
            HapticService.stop();
        }
    },

    setIntensity: (intensity) => {
        set({ intensity });
        HapticService.setIntensity(intensity);

        // Restart pattern with new intensity if active
        const { activePattern } = get();
        if (activePattern) {
            HapticService.playPattern(activePattern);
        }
    },

    toggleAudioSync: () => {
        // In a real implementation, this would subscribe to audio frequency data
        // to dynamically trigger haptics matching the beat. For MVP, we toggle boolean.
        set((state) => ({ isSyncingWithAudio: !state.isSyncingWithAudio }));
    },

    stop: () => {
        HapticService.stop();
        set({ activePattern: null });
    }
}));
