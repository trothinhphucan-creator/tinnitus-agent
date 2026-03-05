// ============================================================
// Tinnitus Agent — Shared Types
// Used by both Mobile App and Admin Dashboard
// ============================================================

// --- User ---
export type UserRole = 'user' | 'admin' | 'director';
export type SubscriptionTier = 'free' | 'premium' | 'pro';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  subscription: SubscriptionTier;
  tinnitus_profile: TinnitusProfile;
  notification_prefs: NotificationPrefs;
  created_at: string;
}

// --- Tinnitus Profile ---
export type TinnitusType = 'ringing' | 'buzzing' | 'hissing' | 'clicking' | 'roaring' | 'pulsatile' | 'other';
export type TinnitusSide = 'left' | 'right' | 'both' | 'head';

export interface TinnitusProfile {
  type: TinnitusType;
  side: TinnitusSide;
  pitch_hz?: number;         // from pitch matching test
  loudness_db?: number;      // from loudness matching test
  duration_months: number;   // how long user has had tinnitus
  onset_cause?: string;
}

// --- Config (Admin-editable) ---
export type ConfigCategory = 'llm' | 'chatbot' | 'therapy' | 'safety' | 'notification' | 'general';

export interface Config {
  id: string;
  key: string;
  value: any; // JSONB flexible
  category: ConfigCategory;
  updated_by: string;
  updated_at: string;
}

// --- LLM Settings ---
export type LLMProvider = 'gemini' | 'openai' | 'anthropic' | 'ollama';

export interface LLMConfig {
  provider: LLMProvider;
  model: string;
  temperature: number;
  max_tokens: number;
  api_key_env: string; // env variable name, not the key itself
}

export interface LLMRouterConfig {
  chat: LLMConfig;
  cbt: LLMConfig;
  safety: LLMConfig;
  director: LLMConfig;
  fallback: LLMConfig;
}

// --- Director Directives ---
export interface DirectorDirective {
  id: string;
  directive_text: string;
  summary: string;
  target_condition: Record<string, string>; // e.g. {"user.months": "<3"}
  priority: number; // 1-10
  is_active: boolean;
  created_by: string;
  created_at: string;
  expires_at?: string;
}

// --- Therapy Protocols ---
export type TherapyType = 'cbt' | 'sound' | 'haptic' | 'breathing' | 'relaxation' | 'mindfulness';

export interface TherapyProtocol {
  id: string;
  name: string;
  type: TherapyType;
  is_active: boolean;
  config: Record<string, any>;
  script_template: string;
  display_order: number;
  updated_at: string;
}

// --- Conversations ---
export type ConversationType = 'user_chat' | 'director_chat';
export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: MessageRole;
  content: string;
  timestamp: string;
  actions?: ChatAction[];
}

export interface ChatAction {
  type: 'therapy' | 'haptic' | 'test' | 'breathing' | 'referral' | 'link' | 'audiogram' | 'quiz' | 'checkin';
  label: string;
  payload: Record<string, any>;
}

export interface Conversation {
  id: string;
  user_id: string;
  type: ConversationType;
  messages: ChatMessage[];
  context_summary?: string;
  updated_at: string;
}

// --- Audiogram ---
export interface Audiogram {
  id: string;
  user_id: string;
  results: Record<number, number>; // frequency(Hz) -> threshold(dB HL)
  tinnitus_pitch?: number;
  tinnitus_loudness?: number;
  is_baseline: boolean;
  tested_at: string;
}

// --- Assessments ---
export type AssessmentType = 'thi' | 'tfi' | 'phq9' | 'gad7' | 'isi';

export interface Assessment {
  id: string;
  user_id: string;
  type: AssessmentType;
  answers: Record<string, number>;
  score: number;
  interpretation: string;
  completed_at: string;
}

// --- Therapy Sessions ---
export interface TherapySession {
  id: string;
  user_id: string;
  protocol_id: string;
  duration_seconds: number;
  settings: {
    sound?: string;
    haptic_pattern?: string;
    volume?: number;
    haptic_intensity?: number;
  };
  mood_before: number; // 1-5
  mood_after?: number; // 1-5
  started_at: string;
}

// --- Notifications ---
export type NotificationType = 'checkin' | 'therapy' | 'test' | 'reengage' | 'alert';

export interface NotificationPrefs {
  enabled: boolean;
  morning_checkin: boolean;
  midday_break: boolean;
  evening_reflection: boolean;
  sleep_prep: boolean;
  quiet_hours_start: string; // "22:00"
  quiet_hours_end: string;   // "07:00"
}

// --- Daily Check-in ---
export interface DailyCheckin {
  date: string;
  sleep_quality: number;    // 1-5
  tinnitus_level: number;   // 1-10
  mood: number;             // 1-5
  notes?: string;
}

// --- Safety ---
export interface SafetyKeyword {
  keyword: string;
  action: 'alert' | 'refer' | 'block' | 'log';
  response_override?: string;
}
