import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyCheckin } from '@tinnitus-agent/shared';

interface CheckinState {
    currentStreak: number;
    lastCheckinDate: string | null;
    checkins: Record<string, DailyCheckin>; // YYYY-MM-DD -> checkin data

    // Actions
    submitCheckin: (sleep: number, mood: number, tinnitusLevel: number, notes?: string) => void;
    hasCheckedInToday: () => boolean;
    getWeeklyData: () => DailyCheckin[];
}

export const useCheckinStore = create<CheckinState>()(
    persist(
        (set, get) => ({
            currentStreak: 0,
            lastCheckinDate: null,
            checkins: {},

            submitCheckin: (sleep, mood, tinnitusLevel, notes) => {
                const today = new Date().toISOString().split('T')[0];
                const { currentStreak, lastCheckinDate, checkins } = get();

                // Prevent duplicate check-ins
                if (checkins[today]) return;

                // Calculate streak
                let newStreak = currentStreak;
                if (lastCheckinDate) {
                    const lastDate = new Date(lastCheckinDate);
                    const currDate = new Date(today);
                    const diffTime = Math.abs(currDate.getTime() - lastDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    if (diffDays === 1) {
                        newStreak += 1;
                    } else if (diffDays > 1) {
                        newStreak = 1; // reset
                    }
                } else {
                    newStreak = 1; // first checkin
                }

                const newCheckin: DailyCheckin = {
                    date: today,
                    sleep_quality: sleep,
                    mood: mood,
                    tinnitus_level: tinnitusLevel,
                    notes
                };

                set({
                    currentStreak: newStreak,
                    lastCheckinDate: today,
                    checkins: { ...checkins, [today]: newCheckin }
                });
            },

            hasCheckedInToday: () => {
                const today = new Date().toISOString().split('T')[0];
                const { checkins } = get();
                return !!checkins[today];
            },

            getWeeklyData: () => {
                const { checkins } = get();
                return Object.values(checkins)
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .slice(-7);
            }
        }),
        {
            name: 'checkin-store',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
