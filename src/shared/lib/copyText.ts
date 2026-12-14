import * as Clipboard from "expo-clipboard";

// 클립보드에 복사한다 (앱 · 웹 공통). 공유 창은 열지 않는다
export async function copyText(text: string): Promise<"copied" | "failed"> {
  try {
    await Clipboard.setStringAsync(text);
    return "copied";
  } catch {
    return "failed";
  }
}
