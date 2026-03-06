import { COLORS, DEFAULT_LLM_CONFIG } from '@tinnitus-agent/shared';
import { useChatStore } from '@/stores/useChatStore';
import { useAppStore } from '@/stores/useAppStore';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { ChatInput } from '@/components/chat/ChatInput';
import { AIService } from '@/services/ai/ai-service';
import { TINNI_SYSTEM_PROMPT } from '@tinnitus-agent/shared'; // Fixed import for TINNI_SYSTEM_PROMPT
import { useEffect, useRef } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mock API key initialization for development
const defaultChatConfig = DEFAULT_LLM_CONFIG.chat;
const aiService = new AIService({
    provider: defaultChatConfig.provider,
    model: defaultChatConfig.model,
    temperature: defaultChatConfig.temperature,
    maxTokens: defaultChatConfig.max_tokens, // Fixed mapping for maxTokens
    apiKey: (() => {
        const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
        if (!key) console.warn('⚠️ EXPO_PUBLIC_GEMINI_API_KEY chưa được cấu hình! AI chat sẽ không hoạt động.');
        return key || '';
    })(),
});

export default function ChatScreen() {
    const { messages, isTyping, addMessage, setTyping } = useChatStore();
    const { userName, tinnitusDuration } = useAppStore();
    const flatListRef = useRef<FlatList>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages, isTyping]);

    const handleSend = async (text: string) => {
        if (!text.trim()) return;

        // Add user message
        addMessage({
            role: 'user',
            content: text,
            timestamp: new Date().toISOString()
        });

        setTyping(true);

        try {
            // Create prompt context
            const context = {
                systemPrompt: TINNI_SYSTEM_PROMPT,
                directives: [],
                activeProtocols: ['CBT', 'Sound Therapy', 'Breathing Exercises'],
                userContext: {
                    name: userName || 'Bạn',
                    // The AI service expects a number for duration. Let's map the string to a rough number of months.
                    tinnitusDurationMonths: tinnitusDuration === '< 3 tháng' ? 2 :
                        tinnitusDuration === '3-6 tháng' ? 4 :
                            tinnitusDuration === '6-12 tháng' ? 9 :
                                tinnitusDuration === '> 1 năm' ? 24 : 0,
                }
            };

            // Call AI Service
            const responseText = await aiService.chat(useChatStore.getState().messages, context);

            addMessage({
                role: 'assistant',
                content: responseText,
                timestamp: new Date().toISOString(),
            });

        } catch (error) {
            console.error("AI Service Error:", error);
            addMessage({
                role: 'assistant',
                content: 'Xin lỗi, Tinni đang gặp sự cố kết nối. Hãy thử lại sau nhé.',
                timestamp: new Date().toISOString(),
            });
        } finally {
            setTyping(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => <ChatBubble message={item} />}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
                <ChatInput onSend={handleSend} disabled={isTyping} />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    listContent: {
        padding: 16,
        paddingBottom: 24,
    },
});
