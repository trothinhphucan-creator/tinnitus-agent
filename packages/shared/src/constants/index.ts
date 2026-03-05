// ============================================================
// Tinnitus Agent — Shared Constants
// ============================================================

// THI Score Interpretation
export const THI_THRESHOLDS = {
    NONE: { min: 0, max: 0, label: 'Không ảnh hưởng', color: '#4CAF50' },
    MILD: { min: 1, max: 36, label: 'Nhẹ', color: '#8BC34A' },
    MODERATE: { min: 37, max: 56, label: 'Trung bình', color: '#FFC107' },
    SEVERE: { min: 57, max: 76, label: 'Nghiêm trọng', color: '#FF9800' },
    CATASTROPHIC: { min: 77, max: 100, label: 'Rất nghiêm trọng', color: '#F44336' },
} as const;

// TFI Score Interpretation
export const TFI_THRESHOLDS = {
    NOT_A_PROBLEM: { min: 0, max: 17, label: 'Không đáng kể' },
    SMALL_PROBLEM: { min: 18, max: 31, label: 'Vấn đề nhỏ' },
    MODERATE_PROBLEM: { min: 32, max: 53, label: 'Vấn đề trung bình' },
    BIG_PROBLEM: { min: 54, max: 72, label: 'Vấn đề lớn' },
    VERY_BIG_PROBLEM: { min: 73, max: 100, label: 'Vấn đề rất lớn' },
} as const;

// PHQ-9 Score Interpretation
export const PHQ9_THRESHOLDS = {
    NONE: { min: 0, max: 4, label: 'Bình thường' },
    MILD: { min: 5, max: 9, label: 'Trầm cảm nhẹ' },
    MODERATE: { min: 10, max: 14, label: 'Trầm cảm trung bình' },
    MODERATELY_SEVERE: { min: 15, max: 19, label: 'Trầm cảm khá nặng' },
    SEVERE: { min: 20, max: 27, label: 'Trầm cảm nặng' },
} as const;

// Hearing Test Frequencies (Hz)
export const AUDIOMETRY_FREQUENCIES = [250, 500, 1000, 2000, 3000, 4000, 6000, 8000] as const;

// Hearing Loss Classification (WHO)
export const HEARING_LOSS_GRADES = {
    NORMAL: { min: -10, max: 25, label: 'Bình thường' },
    MILD: { min: 26, max: 40, label: 'Giảm nhẹ' },
    MODERATE: { min: 41, max: 60, label: 'Giảm trung bình' },
    SEVERE: { min: 61, max: 80, label: 'Giảm nặng' },
    PROFOUND: { min: 81, max: 120, label: 'Điếc sâu' },
} as const;

// Hearing Loss Detection: alert if any frequency drops by this much
export const HEARING_CHANGE_ALERT_DB = 10;

// Tinnitus types (for profile)
export const TINNITUS_TYPES = [
    { value: 'ringing', label: 'Reo reng', emoji: '🔔' },
    { value: 'buzzing', label: 'Vo ve', emoji: '🐝' },
    { value: 'hissing', label: 'Rít xì', emoji: '🐍' },
    { value: 'clicking', label: 'Lách cách', emoji: '🔧' },
    { value: 'roaring', label: 'Ầm ầm', emoji: '🌊' },
    { value: 'pulsatile', label: 'Theo nhịp tim', emoji: '💓' },
    { value: 'other', label: 'Khác', emoji: '❓' },
] as const;

// Mood emojis
export const MOOD_OPTIONS = [
    { value: 1, emoji: '😢', label: 'Rất buồn' },
    { value: 2, emoji: '😟', label: 'Lo lắng' },
    { value: 3, emoji: '😐', label: 'Bình thường' },
    { value: 4, emoji: '😌', label: 'Thư giãn' },
    { value: 5, emoji: '😊', label: 'Vui vẻ' },
] as const;

// App theme colors
export const COLORS = {
    background: '#0F1419',
    surface: '#1A2332',
    surfaceLight: '#243447',
    primary: '#00BCD4',
    primaryDark: '#0097A7',
    primaryLight: '#4DD0E1',
    accent: '#26C6DA',
    success: '#4CAF50',
    warning: '#FFC107',
    error: '#F44336',
    text: '#FFFFFF',
    textSecondary: '#8899A6',
    textMuted: '#536471',
    border: '#2F3E50',
} as const;

// Default LLM configs
export const DEFAULT_LLM_CONFIG = {
    chat: { provider: 'gemini', model: 'gemini-2.5-flash', temperature: 0.7, max_tokens: 1024 },
    cbt: { provider: 'gemini', model: 'gemini-2.5-pro', temperature: 0.6, max_tokens: 2048 },
    safety: { provider: 'gemini', model: 'gemini-2.5-flash', temperature: 0.1, max_tokens: 256 },
    director: { provider: 'gemini', model: 'gemini-2.5-pro', temperature: 0.5, max_tokens: 2048 },
} as const;

// Notification limits
export const NOTIFICATION_LIMITS = {
    MAX_PER_DAY: 3,
    MIN_INTERVAL_HOURS: 2,
    REENGAGE_AFTER_DAYS: 3,
} as const;
