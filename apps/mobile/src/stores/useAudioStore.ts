import { create } from 'zustand';
import { AudioService, AVAILABLE_SOUNDS, SoundTrack } from '@/services/audio/audio-service';

export interface ActiveTrack extends SoundTrack {
    isPlaying: boolean;
    volume: number;
}

interface AudioState {
    isMasterPlaying: boolean;
    activeTracks: ActiveTrack[];
    timerMinutes: number | null; // null means infinite

    // Actions
    toggleMasterPlay: () => Promise<void>;
    addTrack: (trackId: string) => Promise<void>;
    removeTrack: (trackId: string) => Promise<void>;
    updateVolume: (trackId: string, volume: number) => Promise<void>;
    setTimer: (minutes: number | null) => void;
    stopAll: () => Promise<void>;
}

export const useAudioStore = create<AudioState>((set, get) => ({
    isMasterPlaying: false,
    activeTracks: [],
    timerMinutes: null,

    toggleMasterPlay: async () => {
        const { isMasterPlaying, activeTracks } = get();

        if (isMasterPlaying) {
            // Pause all active
            for (const track of activeTracks) {
                await AudioService.pause(track.id);
            }
            set({ isMasterPlaying: false });
        } else {
            // Play all active
            // Init AudioService on first play
            await AudioService.init();

            for (const track of activeTracks) {
                await AudioService.play(track.id, track.url, track.volume);
            }
            set({ isMasterPlaying: true });
        }
    },

    addTrack: async (trackId: string) => {
        const { activeTracks, isMasterPlaying } = get();
        if (activeTracks.some(t => t.id === trackId)) return; // Already added

        const soundDef = AVAILABLE_SOUNDS.find(s => s.id === trackId);
        if (!soundDef) return;

        const newTrack: ActiveTrack = {
            ...soundDef,
            isPlaying: isMasterPlaying,
            volume: soundDef.defaultVolume,
        };

        set({ activeTracks: [...activeTracks, newTrack] });

        if (isMasterPlaying) {
            await AudioService.init();
            await AudioService.play(newTrack.id, newTrack.url, newTrack.volume);
        }
    },

    removeTrack: async (trackId: string) => {
        const { activeTracks } = get();
        await AudioService.stop(trackId);
        set({
            activeTracks: activeTracks.filter(t => t.id !== trackId),
        });

        // Auto-pause master if no tracks left
        if (get().activeTracks.length === 0) {
            set({ isMasterPlaying: false });
        }
    },

    updateVolume: async (trackId: string, volume: number) => {
        const { activeTracks } = get();
        set({
            activeTracks: activeTracks.map(t =>
                t.id === trackId ? { ...t, volume } : t
            )
        });
        await AudioService.setVolume(trackId, volume);
    },

    setTimer: (minutes) => {
        set({ timerMinutes: minutes });
        // Note: Actual timer countdown logic would be implemented in a component/hook
        // that calls stopAll() when completed.
    },

    stopAll: async () => {
        await AudioService.stopAll();
        set({ isMasterPlaying: false, activeTracks: [] });
    }
}));
