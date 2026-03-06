// ============================================================
// AI Service — LLM Router with config-driven model selection
// ============================================================

import { LLMProvider, LLMConfig, ChatMessage, DirectorDirective, TINNI_SYSTEM_PROMPT, DIRECTOR_SYSTEM_PROMPT } from '@tinnitus-agent/shared';

interface AIServiceConfig {
    provider: LLMProvider;
    model: string;
    temperature: number;
    maxTokens: number;
    apiKey: string;
}

interface PromptContext {
    systemPrompt: string;
    directives: DirectorDirective[];
    activeProtocols: string[];
    userContext: {
        name: string;
        age?: number;
        tinnitusDurationMonths: number;
        lastTHI?: number;
        lastMood?: number;
        lastSleepQuality?: number;
        tinnitusProfile?: string;
    };
    conversationSummary?: string;
}

// Assemble the 5-layer prompt
function assemblePrompt(context: PromptContext): string {
    const layers: string[] = [];

    // Layer 1: Base System Prompt
    layers.push(context.systemPrompt);

    // Layer 2: Director Directives
    if (context.directives.length > 0) {
        const directiveBlock = context.directives
            .filter(d => d.is_active)
            .sort((a, b) => b.priority - a.priority)
            .map(d => `[DIR-${d.id.slice(0, 6)}] ${d.summary}`)
            .join('\n');
        layers.push(`\n# Chỉ Đạo Từ Giám Đốc Chuyên Môn\n${directiveBlock}`);
    }

    // Layer 3: Active Therapy Protocols
    if (context.activeProtocols.length > 0) {
        layers.push(`\n# Phương Thức Trị Liệu Đang Kích Hoạt\nCác phương thức bạn có thể gợi ý: ${context.activeProtocols.join(', ')}`);
    }

    // Layer 4: User Context
    const uc = context.userContext;
    layers.push(`\n# Thông Tin Người Dùng Hiện Tại
- Tên: ${uc.name}
- Thời gian bị ù tai: ${uc.tinnitusDurationMonths} tháng
${uc.lastTHI !== undefined ? `- THI gần nhất: ${uc.lastTHI}/100` : ''}
${uc.lastMood !== undefined ? `- Mood gần nhất: ${uc.lastMood}/5` : ''}
${uc.lastSleepQuality !== undefined ? `- Chất lượng ngủ: ${uc.lastSleepQuality}/5` : ''}
${uc.tinnitusProfile ? `- Loại ù tai: ${uc.tinnitusProfile}` : ''}
${context.conversationSummary ? `\n# Tóm Tắt Cuộc Trò Chuyện Trước\n${context.conversationSummary}` : ''}`);

    // Layer 5: Safety (always appended)
    layers.push(`\n# ⚠️ AN TOÀN (BẮT BUỘC)
- Phát hiện ý định tự hại → ĐƯA HOTLINE NGAY: 1800-599-100
- KHÔNG chẩn đoán, KHÔNG kê thuốc
- THI > 76 → khuyên gặp chuyên gia
- Luôn thêm disclaimer khi nói về y khoa`);

    return layers.join('\n\n---\n');
}

// Call Gemini API
async function callGemini(
    config: AIServiceConfig,
    systemPrompt: string,
    messages: ChatMessage[]
): Promise<string> {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': config.apiKey,
            },
            body: JSON.stringify({
                system_instruction: { parts: [{ text: systemPrompt }] },
                contents: messages.map(m => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: m.content }],
                })),
                generationConfig: {
                    temperature: config.temperature,
                    maxOutputTokens: config.maxTokens,
                },
            }),
        }
    );

    if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        console.error(`Gemini API error ${response.status}: ${errorText}`);
        if (response.status === 429) {
            return 'Tinni đang bận quá, bạn đợi chút rồi nhắn lại nhé! 💙';
        }
        return 'Xin lỗi, Tinni đang gặp sự cố kết nối. Hãy thử lại sau nhé.';
    }

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Xin lỗi, tôi gặp lỗi. Hãy thử lại nhé.';
}

// Main AI Service
export class AIService {
    private config: AIServiceConfig;

    constructor(config: AIServiceConfig) {
        this.config = config;
    }

    updateConfig(newConfig: Partial<AIServiceConfig>) {
        this.config = { ...this.config, ...newConfig };
    }

    async chat(
        messages: ChatMessage[],
        context: PromptContext
    ): Promise<string> {
        const systemPrompt = assemblePrompt(context);
        return callGemini(this.config, systemPrompt, messages);
    }

    async directorChat(
        messages: ChatMessage[]
    ): Promise<string> {
        return callGemini(this.config, DIRECTOR_SYSTEM_PROMPT, messages);
    }
}

export { assemblePrompt, type PromptContext, type AIServiceConfig };
