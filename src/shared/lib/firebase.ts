import Constants from "expo-constants";

export const isFirebaseEnabled = Boolean(Constants.expoConfig?.extra?.hasFirebaseFiles);
