import { create } from "zustand";
import type { ReviewFormValues } from "@/features/review/schema";

export interface MyReview extends ReviewFormValues {
  createdAt: string;
}

interface ReviewState {
  reviews: Record<string, MyReview>;
  addReview: (ticketId: string, review: MyReview) => void;
}

export const useReviewStore = create<ReviewState>()((set) => ({
  reviews: {},
  addReview: (ticketId, review) =>
    set((state) => ({ reviews: { ...state.reviews, [ticketId]: review } })),
}));
