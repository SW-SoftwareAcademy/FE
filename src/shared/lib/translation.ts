// 작성 글 번역 (서버 translation 블록). 원문 필드는 그대로 오고 번역문은 fields 에 칸 이름별로 온다.
// DONE 이고 그 칸 번역문이 있으면 번역문, 아니면(PENDING · NOT_NEEDED · UNAVAILABLE · 빠진 칸) 원문을 보여 준다
import type { TranslationBlock } from "@/shared/api/generated/model";

type Block = TranslationBlock | null | undefined;

const fieldOf = (block: Block, key: string) => {
  if (block?.status !== "DONE") return undefined;
  const value = block.fields?.[key];

  return value && value.trim() ? value : undefined;
};

// 번역문이 있으면 번역문, 없으면 원문 그대로
export const translated = <T extends string | null | undefined>(
  block: Block,
  key: string,
  original: T,
): string | T => fieldOf(block, key) ?? original;

// 보여 줄 칸 중 하나라도 기계 번역문으로 바뀌었는지
export const isMachineTranslated = (block: Block, keys: readonly string[]) =>
  block?.machineTranslated !== false && keys.some((key) => fieldOf(block, key) !== undefined);

// 원문 보기용 원문. 기계 번역문으로 바뀌었을 때만 돌려준다
export const originalOf = (block: Block, key: string, original: string | null | undefined) =>
  original && isMachineTranslated(block, [key]) && fieldOf(block, key) !== original
    ? original
    : undefined;

// 일반 글: 보여 줄 글 + 원문 보기용 원문 (번역됐을 때만)
export interface TranslatableText {
  text: string;
  original?: string;
}

export const translatableText = (
  block: Block,
  key: string,
  original: string | null | undefined,
): TranslatableText => ({
  text: translated(block, key, original) ?? "",
  original: originalOf(block, key, original),
});
