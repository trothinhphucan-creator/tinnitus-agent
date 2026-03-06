import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
    hasCompletedOnboarding: boolean;
    userName: string;
    tinnitusDuration: string;

    completeOnboarding: (name: string, duration: string) => void;
    resetOnboarding: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            hasCompletedOnboarding: false,
            userName: '',
            tinnitusDuration: '',

            completeOnboarding: (name, duration) => set({
                hasCompletedOnboarding: true,
                userName: name,
                tinnitusDuration: duration
            }),

            resetOnboarding: () => set({
                hasCompletedOnboarding: false,
                userName: '',
                tinnitusDuration: ''
            })
        }),
        {
            name: 'app-store',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
