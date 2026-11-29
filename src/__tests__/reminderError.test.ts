import { toCooldownError } from "@/features/artistHome/lib/reminderError";
import { ApiError } from "@/shared/api/apiError";

describe("결제 다시 알리기 12시간 쿨다운", () => {
  const cooldown = (retryAfterSeconds?: number) =>
    new ApiError({ status: 429, code: "PROJECT429_50", message: "", retryAfterSeconds });

  it("남은 시간을 시간 · 분으로 안내한다", () => {
    expect((toCooldownError(cooldown(5 * 3600 + 10)) as ApiError).message).toBe(
      "결제 알림은 12시간에 한 번 보낼 수 있어요 · 6시간 뒤에 다시 보내 주세요",
    );
    expect((toCooldownError(cooldown(90)) as ApiError).message).toContain("2분 뒤");
    expect((toCooldownError(cooldown()) as ApiError).message).toContain("잠시 뒤");
  });

  it("429 가 아니면 그대로 둔다", () => {
    const other = new ApiError({ status: 409, code: "PROJECT409", message: "버전" });
    expect(toCooldownError(other)).toBe(other);
  });
});
