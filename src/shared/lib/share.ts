import { Share } from "react-native";

// 실제로 공유했으면 true (닫기·실패는 false). Android 는 닫기를 알려 주지 않아 sharedAction 만 성공으로 본다
export const shareMessage = async (message: string) => {
  try {
    const result = await Share.share({ message });
    return result.action === Share.sharedAction;
  } catch {
    return false;
  }
};
