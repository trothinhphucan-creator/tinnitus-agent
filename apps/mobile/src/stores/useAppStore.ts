import { create } from 'zustand';

interface AppState {
    hasCompletedOnboarding: boolean;
    userName: string;
    tinnitusDuration: string;

    completeOnboarding: (name: string, duration: string) => void;
    resetOnboarding: () => void;
}

export const useAppStore = create<AppState>((set) => ({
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
}));
