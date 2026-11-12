import { AccessibilityInfo } from "react-native";
import Toast from "react-native-toast-message";

// Every toast is also announced, so screen reader users hear what sighted users see.
const show = (
  type: "error" | "success" | "info",
  message: string,
  detail?: string,
) => {
  Toast.show({ type, text1: message, text2: detail });
  AccessibilityInfo.announceForAccessibility(
    detail ? `${message}. ${detail}` : message,
  );
};

export const showError = (message: string) => show("error", message);

export const showSuccess = (message: string) => show("success", message);

export const showInfo = (message: string, detail?: string) =>
  show("info", message, detail);
