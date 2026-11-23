import { create } from "zustand";
import type { ReviewFormValues } from "@/features/review/schema";
import type { ImageAsset } from "@/shared/types/image";

export interface MyReview extends ReviewFormValues {
  createdAt: string;
  artistId: string;
  goodsTitle: string;
  goodsImage: ImageAsset;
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
