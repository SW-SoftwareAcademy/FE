import { Platform, Share } from "react-native";

export async function copyText(text: string): Promise<"copied" | "shared" | "failed"> {
  if (Platform.OS === "web") {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      return "failed";
    }
  }
  try {
    await Share.share({ message: text });
    return "shared";
  } catch {
    return "failed";
  }
}
