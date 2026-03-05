import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChatMessage, COLORS } from '@tinnitus-agent/shared';
import { SoundMixer } from '../therapy/SoundMixer';
import { HapticMixer } from '../therapy/HapticMixer';
import { PitchMatchingTest } from '../hearing-test/PitchMatchingTest';
import { HearingTest } from '../hearing-test/HearingTest';
import { AssessmentQuiz } from '../assessment/AssessmentQuiz';
import { MorningCheckin } from '../reminders/MorningCheckin';
import { useAudioStore } from '@/stores/useAudioStore';
import { QuizType } from '@/constants/quizzes';

interface Props {
    message: ChatMessage;
}

export function ChatBubble({ message }: Props) {
    const isUser = message.role === 'user';

    return (
        <View style={[styles.container, isUser ? styles.userContainer : styles.assistantContainer]}>
            {!isUser && (
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>🦻</Text>
                </View>
            )}

            <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
                <Text style={[styles.text, isUser ? styles.userText : styles.assistantText]}>
                    {message.content}
                </Text>

                {/* Render quick actions if available */}
                {message.actions && message.actions.length > 0 && (
                    <View style={styles.actionsContainer}>
                        {message.actions.map((action, idx) => {
                            if (action.type === 'therapy') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <Text style={styles.therapyHint}>🎧 {action.label}</Text>
                                        <SoundMixer />
                                    </View>
                                );
                            }
                            if (action.type === 'haptic') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <HapticMixer />
                                    </View>
                                );
                            }
                            if (action.type === 'test') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <PitchMatchingTest />
                                    </View>
                                );
                            }
                            if (action.type === 'audiogram') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <HearingTest />
                                    </View>
                                );
                            }
                            if (action.type === 'quiz') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <AssessmentQuiz quizType={action.payload.quizType as QuizType} />
                                    </View>
                                );
                            }
                            if (action.type === 'checkin') {
                                return (
                                    <View key={idx} style={styles.therapyActionContainer}>
                                        <MorningCheckin />
                                    </View>
                                );
                            }
                            return (
                                <TouchableOpacity key={idx} style={styles.actionButton}>
                                    <Text style={styles.actionText}>{action.label}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: 16,
        maxWidth: '100%',
    },
    userContainer: {
        justifyContent: 'flex-end',
    },
    assistantContainer: {
        justifyContent: 'flex-start',
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
        alignSelf: 'flex-end',
    },
    avatarText: {
        fontSize: 16,
    },
    bubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 16,
    },
    userBubble: {
        backgroundColor: COLORS.primaryDark,
        borderBottomRightRadius: 4,
    },
    assistantBubble: {
        backgroundColor: COLORS.surfaceLight,
        borderBottomLeftRadius: 4,
    },
    text: {
        fontSize: 16,
        lineHeight: 22,
    },
    userText: {
        color: '#FFF',
    },
    assistantText: {
        color: COLORS.text,
    },
    actionsContainer: {
        marginTop: 12,
        gap: 8,
    },
    actionButton: {
        backgroundColor: COLORS.surface,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    actionText: {
        color: COLORS.primaryLight,
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    therapyActionContainer: {
        marginTop: 8,
        width: '100%',
    },
    therapyHint: {
        color: COLORS.primaryLight,
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
});
