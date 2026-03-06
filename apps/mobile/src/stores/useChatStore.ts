import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatMessage } from '@tinnitus-agent/shared';

interface ChatState {
    messages: ChatMessage[];
    isTyping: boolean;
    addMessage: (msg: ChatMessage) => void;
    setTyping: (isTyping: boolean) => void;
    clearMessages: () => void;
}

const WELCOME_MESSAGE: ChatMessage = {
    role: 'assistant',
    content: 'Chào bạn! Mình là Tinni, người bạn đồng hành cùng bạn vượt qua những âm thanh khó chịu này. Hôm nay bạn cảm thấy thế nào?',
    timestamp: new Date().toISOString(),
    actions: [
        { type: 'therapy', label: 'Bật tiếng mưa rơi', payload: { sound: 'rain' } },
        { type: 'test', label: 'Làm bài kiểm tra THI', payload: {} },
    ],
};

export const useChatStore = create<ChatState>()(
    persist(
        (set) => ({
            messages: [WELCOME_MESSAGE],
            isTyping: false,
            addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
            setTyping: (isTyping) => set({ isTyping }),
            clearMessages: () => set({ messages: [WELCOME_MESSAGE] }),
        }),
        {
            name: 'chat-store',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({ messages: state.messages }),
        }
    )
);
