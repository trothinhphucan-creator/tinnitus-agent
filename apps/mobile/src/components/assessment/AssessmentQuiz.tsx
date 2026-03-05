import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';
import { useQuizStore } from '@/stores/useQuizStore';
import { QuizType, QUIZZES } from '@/constants/quizzes';

interface Props {
    quizType: QuizType;
}

export function AssessmentQuiz({ quizType }: Props) {
    // Local state to bridge whether the user has clicked "Start" in this bubble instance
    const [hasStarted, setHasStarted] = useState(false);

    const {
        activeQuizType,
        currentQuestionIndex,
        answers,
        isCompleted,
        totalScore,
        startQuiz,
        answerQuestion,
        prevQuestion,
        getActiveQuizDefinition,
        resetQuiz
    } = useQuizStore();

    const quizDef = QUIZZES[quizType];

    useEffect(() => {
        // If the store is currently active on a different quiz, we render nothing or reset it.
        // For simplicity, we just assume this is the active component.
    }, []);

    const handleStart = () => {
        setHasStarted(true);
        startQuiz(quizType);
    };

    if (!hasStarted) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>{quizDef.title}</Text>
                </View>
                <Text style={styles.description}>{quizDef.description}</Text>

                <View style={styles.metaInfo}>
                    <Text style={styles.metaText}>⏱ ~ {Math.ceil(quizDef.questions.length / 3)} phút</Text>
                    <Text style={styles.metaText}>💡 {quizDef.questions.length} câu hỏi</Text>
                </View>

                <TouchableOpacity style={styles.primaryBtn} onPress={handleStart}>
                    <Text style={styles.primaryBtnText}>Bắt đầu làm bài</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Double check if store is synced
    const activeDef = getActiveQuizDefinition();
    if (!activeDef || activeQuizType !== quizType) {
        return <View />;
    }

    if (isCompleted) {
        const interpretation = activeDef.interpretScore(totalScore);
        return (
            <View style={[styles.container, styles.resultsContainer]}>
                <CheckCircle2 color={interpretation.color} size={48} />
                <Text style={styles.resultsTitle}>Hoàn thành {activeDef.id.toUpperCase()}</Text>
                <Text style={styles.scoreText}>Điểm số: {totalScore}</Text>

                <View style={[styles.interpretationBadge, { backgroundColor: interpretation.color + '20' }]}>
                    <Text style={[styles.interpretationLevel, { color: interpretation.color }]}>{interpretation.level}</Text>
                </View>

                <Text style={styles.adviceText}>{interpretation.advice}</Text>

                {/* In MVP, just a close/hide button or action triggers next chat */}
                <TouchableOpacity style={styles.secondaryBtn} onPress={() => {
                    // Future: auto-send message to Tinni about the score
                    setHasStarted(false);
                    resetQuiz();
                }}>
                    <Text style={styles.secondaryBtnText}>Đóng</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const currentQ = activeDef.questions[currentQuestionIndex];
    const progressPercent = ((currentQuestionIndex) / activeDef.questions.length) * 100;

    return (
        <View style={styles.container}>
            {/* Progress Bar & Header */}
            <View style={styles.quizHeader}>
                {currentQuestionIndex > 0 ? (
                    <TouchableOpacity onPress={prevQuestion} style={styles.backBtn}>
                        <ArrowLeft color={COLORS.textMuted} size={20} />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.backBtnPlaceholder} />
                )}
                <Text style={styles.progressText}>Câu {currentQuestionIndex + 1}/{activeDef.questions.length}</Text>
                <View style={styles.backBtnPlaceholder} />
            </View>

            <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: progressPercent + '%' } as any]} />
            </View>

            {/* Question */}
            <View style={styles.questionBox}>
                <Text style={styles.questionText}>{currentQ.text}</Text>
            </View>

            {/* Options */}
            <View style={styles.optionsContainer}>
                {currentQ.options.map((option, idx) => (
                    <TouchableOpacity
                        key={idx}
                        style={styles.optionBtn}
                        onPress={() => answerQuestion(currentQ.id, option.score)}
                    >
                        <Text style={styles.optionText}>{option.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        marginTop: 12,
    },
    header: {
        marginBottom: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    description: {
        fontSize: 14,
        color: COLORS.textMuted,
        marginBottom: 16,
        lineHeight: 20,
    },
    metaInfo: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 20,
    },
    metaText: {
        fontSize: 13,
        color: COLORS.primaryDark,
        fontWeight: '500',
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    primaryBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    secondaryBtn: {
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24,
        width: '100%',
    },
    secondaryBtnText: {
        color: COLORS.text,
        fontSize: 15,
        fontWeight: '600',
    },

    // Active Quiz Styles
    quizHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    backBtn: {
        padding: 4,
    },
    backBtnPlaceholder: {
        width: 28, // match icon size + padding to keep center aligned
    },
    progressText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textMuted,
    },
    progressBarBg: {
        height: 6,
        backgroundColor: COLORS.background,
        borderRadius: 3,
        marginBottom: 20,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    questionBox: {
        minHeight: 80,
        justifyContent: 'center',
        marginBottom: 24,
    },
    questionText: {
        fontSize: 18,
        lineHeight: 26,
        color: COLORS.text,
        fontWeight: '600',
    },
    optionsContainer: {
        gap: 12,
    },
    optionBtn: {
        backgroundColor: COLORS.background,
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    optionText: {
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '500',
    },

    // Results
    resultsContainer: {
        alignItems: 'center',
        paddingVertical: 24,
    },
    resultsTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: 16,
        marginBottom: 4,
    },
    scoreText: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        fontVariant: ['tabular-nums'],
        marginBottom: 12,
    },
    interpretationBadge: {
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 12,
        marginBottom: 16,
    },
    interpretationLevel: {
        fontSize: 15,
        fontWeight: '700',
    },
    adviceText: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: 10,
    }
});
