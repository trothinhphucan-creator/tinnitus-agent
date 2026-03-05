import { create } from 'zustand';
import { QuizType, QUIZZES, QuizDefinition } from '@/constants/quizzes';

interface QuizState {
    activeQuizType: QuizType | null;
    currentQuestionIndex: number;
    answers: Record<string, number>; // questionId -> score
    isCompleted: boolean;
    totalScore: number;

    startQuiz: (type: QuizType) => void;
    answerQuestion: (questionId: string, score: number) => void;
    prevQuestion: () => void;
    resetQuiz: () => void;
    getActiveQuizDefinition: () => QuizDefinition | null;
}

export const useQuizStore = create<QuizState>((set, get) => ({
    activeQuizType: null,
    currentQuestionIndex: 0,
    answers: {},
    isCompleted: false,
    totalScore: 0,

    startQuiz: (type) => set({
        activeQuizType: type,
        currentQuestionIndex: 0,
        answers: {},
        isCompleted: false,
        totalScore: 0
    }),

    answerQuestion: (questionId, score) => {
        const { activeQuizType, currentQuestionIndex, answers } = get();
        if (!activeQuizType) return;

        const quizDef = QUIZZES[activeQuizType];
        const newAnswers = { ...answers, [questionId]: score };

        const isLastQuestion = currentQuestionIndex >= quizDef.questions.length - 1;

        if (isLastQuestion) {
            // Calculate total score
            const total = Object.values(newAnswers).reduce((acc, curr) => acc + curr, 0);
            set({
                answers: newAnswers,
                isCompleted: true,
                totalScore: total
            });
        } else {
            // Progress to next
            set({
                answers: newAnswers,
                currentQuestionIndex: currentQuestionIndex + 1
            });
        }
    },

    prevQuestion: () => {
        const { currentQuestionIndex } = get();
        if (currentQuestionIndex > 0) {
            set({ currentQuestionIndex: currentQuestionIndex - 1, isCompleted: false });
        }
    },

    resetQuiz: () => set({
        activeQuizType: null,
        currentQuestionIndex: 0,
        answers: {},
        isCompleted: false,
        totalScore: 0
    }),

    getActiveQuizDefinition: () => {
        const { activeQuizType } = get();
        return activeQuizType ? QUIZZES[activeQuizType] : null;
    }
}));
