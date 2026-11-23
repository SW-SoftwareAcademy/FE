import { z } from "zod";
import {
  REVIEW_MAX_LENGTH,
  REVIEW_MIN_LENGTH,
  REVIEW_PHOTO_MAX,
} from "@/features/review/constants";

export const reviewSchema = z.object({
  goods: z.string().min(1),
  schedule: z.string().min(1),
  communication: z.string().min(1),
  content: z.string().trim().min(REVIEW_MIN_LENGTH).max(REVIEW_MAX_LENGTH),
  photos: z.array(z.string()).max(REVIEW_PHOTO_MAX),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;
