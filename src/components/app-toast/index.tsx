import Toast, { BaseToast } from "react-native-toast-message";
import type { ToastConfigParams } from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUnistyles } from "react-native-unistyles";
import { appToastStyles } from "./app-toast.styles";
import { getToastStripeColor } from "./app-toast.utils";
import type { ToastKind } from "./app-toast.interface";

const TOAST_LINES = 2;
// Space between the toast and the navigation bar, or the screen edge.
const TOAST_GAP = 16;

// The library's default toast is a white card, which looks wrong on a dark
// screen; this one uses the app's colors.
export default function AppToast() {
  const { theme } = useUnistyles();
  // Android draws behind its navigation buttons, so a fixed offset from the
  // screen edge would leave the toast partly under them.
  const { bottom } = useSafeAreaInsets();

  // The library calls this as a plain function, so it must not use hooks.
  const toast = (kind: ToastKind) =>
    function ThemedToast(params: ToastConfigParams<unknown>) {
      return (
        <BaseToast
          {...params}
          style={appToastStyles.toast(getToastStripeColor(kind, theme.colors))}
          text1Style={appToastStyles.text1}
          text2Style={appToastStyles.text2}
          text1NumberOfLines={TOAST_LINES}
          text2NumberOfLines={TOAST_LINES}
        />
      );
    };

  return (
    <Toast
      position="bottom"
      bottomOffset={bottom + TOAST_GAP}
      config={{
        success: toast("success"),
        error: toast("error"),
        info: toast("info"),
      }}
    />
  );
}
