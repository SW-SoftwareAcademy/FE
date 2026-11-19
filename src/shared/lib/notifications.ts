import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export const setupForegroundNotification = () => {
  if (Platform.OS === "web") return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
};

export const requestNotificationPermission = async () => {
  if (Platform.OS === "web") return true;

  const { granted } = await Notifications.requestPermissionsAsync();

  return granted;
};
