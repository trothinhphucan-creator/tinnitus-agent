import ReactNativeHapticFeedback, { HapticFeedbackTypes } from 'react-native-haptic-feedback';

export type HapticPatternType = 'heartbeat' | 'wave' | 'pulse' | 'breath';

export interface HapticPattern {
    id: HapticPatternType;
    name: string;
    description: string;
    icon: string;
}

export const AVAILABLE_HAPTICS: HapticPattern[] = [
    { id: 'heartbeat', name: 'Nhịp tim', description: 'Mô phỏng nhịp đập trái tim', icon: '💓' },
    { id: 'wave', name: 'Sóng lướt', description: 'Cảm giác sóng cuộn nhẹ nhàng', icon: '🌊' },
    { id: 'pulse', name: 'Xung nhịp', description: 'Nhịp điệu đều đặn, tập trung', icon: '📡' },
    { id: 'breath', name: 'Nhịp thở', description: 'Đồng bộ với bài tập hít thở', icon: '💨' },
];

const HAPTIC_OPTIONS = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: true,
};

export class HapticService {
    private static activeInterval: NodeJS.Timeout | null = null;
    private static currentIntensity: number = 0.5; // 0.0 to 1.0

    // Maps intensity (0-1) to an iOS Taptic Engine feedback type
    private static getImpactStyle(intensity: number): HapticFeedbackTypes {
        if (intensity < 0.3) return 'impactLight' as HapticFeedbackTypes;
        if (intensity < 0.7) return 'impactMedium' as HapticFeedbackTypes;
        return 'impactHeavy' as HapticFeedbackTypes;
    }

    static setIntensity(intensity: number) {
        this.currentIntensity = Math.max(0, Math.min(1, intensity));
    }

    static playSingle(style: HapticFeedbackTypes | string = 'impactLight') {
        ReactNativeHapticFeedback.trigger(style as HapticFeedbackTypes, HAPTIC_OPTIONS);
    }

    // Plays a predefined complex pattern by composing native triggers
    static playPattern(patternId: HapticPatternType) {
        this.stop(); // clear existing

        const impact = this.getImpactStyle(this.currentIntensity);

        switch (patternId) {
            case 'heartbeat':
                this.activeInterval = setInterval(() => {
                    ReactNativeHapticFeedback.trigger('impactHeavy', HAPTIC_OPTIONS);
                    setTimeout(() => {
                        ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS);
                    }, 200);
                }, 1000);
                break;

            case 'wave':
                // A rolling wave: light -> medium -> heavy -> medium -> light
                this.activeInterval = setInterval(() => {
                    ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactMedium', HAPTIC_OPTIONS), 150);
                    setTimeout(() => ReactNativeHapticFeedback.trigger(impact, HAPTIC_OPTIONS), 300);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactMedium', HAPTIC_OPTIONS), 450);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS), 600);
                }, 2000);
                break;

            case 'pulse':
                // Steady, rhythmic pulse
                this.activeInterval = setInterval(() => {
                    ReactNativeHapticFeedback.trigger(impact, HAPTIC_OPTIONS);
                }, 600);
                break;

            case 'breath':
                // 4-7-8 sync style (simplified to inhale 4s, exhale 6s)
                this.activeInterval = setInterval(() => {
                    // Inhale cue (rising)
                    ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactMedium', HAPTIC_OPTIONS), 1000);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactHeavy', HAPTIC_OPTIONS), 2000);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactHeavy', HAPTIC_OPTIONS), 3000);

                    // Exhale cue (falling)
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactMedium', HAPTIC_OPTIONS), 4000);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS), 6000);
                    setTimeout(() => ReactNativeHapticFeedback.trigger('impactLight', HAPTIC_OPTIONS), 8000);
                }, 10000);
                break;
        }
    }

    static stop() {
        if (this.activeInterval) {
            clearInterval(this.activeInterval);
            this.activeInterval = null;
        }
    }
}
