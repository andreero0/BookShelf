import Constants from "expo-constants";

// Get API URL from environment variables with fallback
export const API_URL =
  Constants.expoConfig?.extra?.apiUrl ||
  process.env.EXPO_PUBLIC_API_URL ||
  "http://localhost:3000/api";

