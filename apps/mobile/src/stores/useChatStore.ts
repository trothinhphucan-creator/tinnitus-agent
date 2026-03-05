import { create } from 'zustand';
import { ChatMessage } from '@tinnitus-agent/shared';

interface ChatState {
    messages: ChatMessage[];
    isTyping: boolean;
    addMessage: (msg: ChatMessage) => void;
    setTyping: (isTyping: boolean) => void;
    clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
    messages: [
        {
            role: 'assistant',
            content: 'Chào bạn! Mình là Tinni, người bạn đồng hành cùng bạn vượt qua những âm thanh khó chịu này. Hôm nay bạn cảm thấy thế nào?',
            timestamp: new Date().toISOString(),
            actions: [
                { type: 'therapy', label: 'Bật tiếng mưa rơi', payload: { sound: 'rain' } },
                { type: 'test', label: 'Làm bài kiểm tra THI', payload: {} },
            ],
        }
    ],
    isTyping: false,
    addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
    setTyping: (isTyping) => set({ isTyping }),
    clearMessages: () => set({ messages: [] }),
}));
