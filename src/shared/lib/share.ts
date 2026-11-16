import { Share } from "react-native";

export const shareMessage = async (message: string) => {
  try {
    await Share.share({ message });
  } catch {
    return;
  }
};
