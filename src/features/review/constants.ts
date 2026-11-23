export const REVIEW_MIN_LENGTH = 10;
export const REVIEW_MAX_LENGTH = 500;
export const REVIEW_PHOTO_MAX = 5;

export const REVIEW_QUESTIONS = [
  {
    key: "goods",
    label: "굿즈",
    question: "받은 굿즈는 어땠나요?",
    options: ["만족해요", "보통이에요", "아쉬워요"],
  },
  {
    key: "schedule",
    label: "일정 준수",
    question: "약속한 일정을 지켰나요?",
    options: ["잘 지켰어요", "조금 늦었어요", "많이 늦었어요"],
  },
  {
    key: "communication",
    label: "소통",
    question: "작가님과의 소통은요?",
    options: ["친절했어요", "보통이에요", "아쉬워요"],
  },
] as const;
