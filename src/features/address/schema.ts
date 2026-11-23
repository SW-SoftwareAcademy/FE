import { z } from "zod";

export const addressSchema = z.object({
  label: z.string().trim().min(1, "배송지 이름을 입력해 주세요").max(10, "10자까지 쓸 수 있어요"),
  receiver: z.string().trim().min(1, "받는 분 이름을 입력해 주세요"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{8,}$/, "국가번호를 포함한 연락처를 입력해 주세요"),
  country: z.enum(["JP", "US", "PH"]),
  address: z.string().trim().min(5, "주소를 입력해 주세요"),
  detail: z.string().trim().max(50),
  makeDefault: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;
