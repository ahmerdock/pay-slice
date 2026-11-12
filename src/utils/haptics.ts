import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

// Haptics are a nicety: a device without a vibration motor must never throw.
const fire = (android: Haptics.AndroidHaptics, ios: () => Promise<void>) => {
  const task =
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(android)
      : ios();

  task.catch(() => undefined);
};

export const tapHaptic = () =>
  fire(Haptics.AndroidHaptics.Context_Click, () => Haptics.selectionAsync());

export const successHaptic = () =>
  fire(Haptics.AndroidHaptics.Confirm, () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  );

export const warningHaptic = () =>
  fire(Haptics.AndroidHaptics.Reject, () =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  );
