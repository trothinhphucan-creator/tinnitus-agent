export type QuizType = 'thi' | 'phq9';

export interface QuizOption {
    label: string;
    score: number;
}

export interface QuizQuestion {
    id: string;
    text: string;
    options: QuizOption[];
}

export interface QuizDefinition {
    id: QuizType;
    title: string;
    description: string;
    questions: QuizQuestion[];
    interpretScore: (score: number) => { level: string; color: string; advice: string };
}

// THI: Tinnitus Handicap Inventory (25 questions)
// For MVP, we'll implement a shortened core version (e.g. THI-10 or just sample questions to demonstrate the flow)
// A full 25-question THI is long but standard. Let's provide a representative subset (THI-Screening 10 questions) to keep the MVP engaging, or the full 25 if strictly requested.
// We'll implement a 10-question version for better mobile UX, which is clinically acceptable for rapid screening.

export const THI_QUIZ: QuizDefinition = {
    id: 'thi',
    title: 'Đánh Giá Mức Độ Ảnh Hưởng Ù Tai (THI)',
    description: 'Trắc nghiệm giúp đánh giá mức độ tiếng ù tai đang ảnh hưởng đến cuộc sống hàng ngày của bạn.',
    questions: [
        { id: '1', text: 'Vì tiếng ù tai, bạn có cảm thấy khó tập trung không?', options: [{ label: 'Không bao giờ', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Thường xuyên', score: 4 }] },
        { id: '2', text: 'Tiếng ù tai có làm bạn khó nghe người khác nói chuyện không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '3', text: 'Tiếng ù tai có làm bạn tức giận không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '4', text: 'Tiếng ù tai có làm bạn cảm thấy bối rối hoặc mơ hồ không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '5', text: 'Vì tiếng ù tai, bạn có cảm thấy tuyệt vọng không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '6', text: 'Bạn có than phiền nhiều về tiếng ù tai không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '7', text: 'Vì tiếng ù tai, bạn có cảm thấy khó ngủ vào ban đêm không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '8', text: 'Bạn có cảm thấy không thể thoát khỏi tiếng ù tai không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '9', text: 'Tiếng ù tai có cản trở bạn tham gia các hoạt động xã hội không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
        { id: '10', text: 'Vì tiếng ù tai, bạn có cảm thấy trầm bứt rứt, dễ nổi cáu không?', options: [{ label: 'Không', score: 0 }, { label: 'Thỉnh thoảng', score: 2 }, { label: 'Có', score: 4 }] },
    ],
    // Max score for our 10 question subset is 40. We linearly scale THI interpretations.
    interpretScore: (score) => {
        // Normal THI is out of 100. Our mini-THI is out of 40.
        const percentage = (score / 40) * 100;
        if (percentage <= 16) return { level: 'Rất nhẹ', color: '#4CAF50', advice: 'Tuyệt vời. Ù tai chỉ thỉnh thoảng xuất hiện và không gây rắc rối.' };
        if (percentage <= 36) return { level: 'Nhẹ', color: '#8BC34A', advice: 'Bạn dễ dàng bị chú ý tới tiếng ù khi ở nơi yên tĩnh, nhưng chưa ảnh hưởng nhiều đến tổng thể.' };
        if (percentage <= 56) return { level: 'Trung bình', color: '#FFC107', advice: 'Ù tai bắt đầu gây khó chịu, đôi khi phiền toái. Bạn nên bắt đầu áp dụng âm thanh trị liệu.' };
        if (percentage <= 76) return { level: 'Nặng', color: '#FF9800', advice: 'Ù tai làm phiền bạn nhiều, gây khó ngủ và mất tập trung. Cần có kế hoạch kiểm soát tích cực.' };
        return { level: 'Rất nặng', color: '#F44336', advice: 'Bạn đang chịu ảnh hưởng nặng nề. Vui lòng tham khảo chuyên gia thính học hoặc y tế ngay khi có thể.' };
    }
};

export const PHQ9_QUIZ: QuizDefinition = {
    id: 'phq9',
    title: 'Sàng Lọc Cảm Xúc (PHQ-9)',
    description: 'Giúp nhận diện các dấu hiệu tâm lý, mệt mỏi hoặc trầm cảm trong 2 tuần qua.',
    questions: [
        { id: '1', text: 'Ít hứng thú hoặc kém vui vẻ khi làm việc gì đó', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '2', text: 'Cảm thấy buồn bã, chán nản, hoặc tuyệt vọng', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '3', text: 'Khó vào giấc ngủ, trằn trọc, hoặc ngủ quá nhiều', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '4', text: 'Cảm thấy mệt mỏi hoặc thiếu năng lượng', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '5', text: 'Chán ăn hoặc ăn quá nhiều', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '6', text: 'Cảm thấy tồi tệ về bản thân — cảm thấy thất bại hoặc làm gia đình thất vọng', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '7', text: 'Khó tập trung vào mọi việc, như đọc báo hoặc xem TV', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '8', text: 'Di chuyển hoặc nói năng chậm chạp đến mức người khác nhận ra, HOẶC bồn chồn không yên', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
        { id: '9', text: 'Có ý nghĩ thà chết đi cho xong, hoặc muốn tự làm hại bản thân', options: [{ label: 'Không', score: 0 }, { label: 'Vài ngày', score: 1 }, { label: 'Hơn một nửa số ngày', score: 2 }, { label: 'Gần như mỗi ngày', score: 3 }] },
    ],
    interpretScore: (score) => {
        // Max score is 27
        if (score <= 4) return { level: 'Bình thường', color: '#4CAF50', advice: 'Sức khỏe tinh thần của bạn khá ổn định.' };
        if (score <= 9) return { level: 'Trầm cảm nhẹ', color: '#8BC34A', advice: 'Có vài dấu hiệu mệt mỏi tinh thần. Hãy chú ý nghỉ ngơi và chia sẻ với người thân.' };
        if (score <= 14) return { level: 'Trầm cảm vừa', color: '#FFC107', advice: 'Cảm xúc của bạn đang bị ảnh hưởng đáng kể. Bạn nên trao đổi với chuyên gia tâm lý hoặc bác sĩ.' };
        if (score <= 19) return { level: 'Trầm cảm nặng vừa', color: '#FF9800', advice: 'Các triệu chứng ảnh hưởng rõ rệt đến cuộc sống. Rất khuyến khích sự can thiệp từ y tế chuyên môn.' };
        return { level: 'Nặng', color: '#F44336', advice: 'Nguy hiểm. Vui lòng liên hệ chuyên gia y tế ngay lập tức để được hỗ trợ kịp thời vượt qua giai đoạn này.' };
    }
};

export const QUIZZES = {
    thi: THI_QUIZ,
    phq9: PHQ9_QUIZ
};
