import { z } from "zod";
import { parseExpiry } from "@/features/paymentMethod/lib/cardFormat";

const isFutureExpiry = (value: string) => {
  const { month, year } = parseExpiry(value);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

export const cardSchema = z.object({
  number: z.string().regex(/^\d{4} \d{4} \d{4} \d{4}$/, "카드 번호 16자리를 입력해 주세요"),
  expiry: z
    .string()
    .regex(/^\d{2} \/ \d{2}$/, "MM / YY 형식으로 입력해 주세요")
    .refine(isFutureExpiry, "유효기간을 다시 확인해 주세요"),
  cvc: z.string().regex(/^\d{3}$/, "카드 뒷면 3자리를 입력해 주세요"),
  holder: z
    .string()
    .trim()
    .min(2, "카드에 적힌 영문 이름을 입력해 주세요")
    .regex(/^[A-Z ]+$/, "영문으로 입력해 주세요"),
  country: z.enum(["JP", "US", "PH"]),
  postalCode: z.string().trim().min(3, "우편번호를 입력해 주세요"),
});

export type CardFormValues = z.infer<typeof cardSchema>;
