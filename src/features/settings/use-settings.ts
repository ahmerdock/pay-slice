import { useState } from "react";
import { Alert, Linking, Platform, Share } from "react-native";
import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import { UnistylesRuntime } from "react-native-unistyles";
import { tapHaptic } from "@/utils/haptics";
import { showError, showInfo } from "@/utils/toast";
import {
  mmkvStorage,
  parseThemeMode,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "@/theme/unistyles";
import {
  FEEDBACK_EMAIL,
  FEEDBACK_FORM_URL,
  PLAY_STORE_APP_URL,
  PLAY_STORE_WEB_URL,
  SHARE_MESSAGE,
} from "./settings.data";
import type { HelpRowKey, IUseSettingsReturn } from "./settings.interface";
import { getPhoneModel } from "./settings.utils";

export default function useSettings(): IUseSettingsReturn {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() =>
    parseThemeMode(mmkvStorage.getString(THEME_STORAGE_KEY)),
  );

  const appVersion = Constants.expoConfig?.version ?? "";

  const changeThemeMode = (mode: ThemeMode) => {
    if (mode === themeMode) {
      return;
    }

    if (mode === "system") {
      UnistylesRuntime.setAdaptiveThemes(true);
    } else {
      UnistylesRuntime.setAdaptiveThemes(false);
      UnistylesRuntime.setTheme(mode);
    }

    mmkvStorage.set(THEME_STORAGE_KEY, mode);
    setThemeMode(mode);
    tapHaptic();
  };

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showError("Couldn't open the link");
    }
  };

  // Phones without an email app cannot open mailto: links, so the address is
  // copied instead and the user can paste it anywhere.
  const sendEmail = async () => {
    const subject = encodeURIComponent(`Pay Slice feedback (v${appVersion})`);
    const body = encodeURIComponent(
      `Hi Ahmer,\n\n\n\n---\nApp ${appVersion}, ${Platform.OS} ${Platform.Version}, ${getPhoneModel()}`,
    );

    try {
      await Linking.openURL(
        `mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`,
      );
    } catch {
      await Clipboard.setStringAsync(FEEDBACK_EMAIL);
      showInfo("No email app found", `${FEEDBACK_EMAIL} copied`);
    }
  };

  const sendFeedback = () => {
    Alert.alert(
      "Send feedback",
      "How would you like to reach me?",
      [
        { text: "Email me", onPress: () => void sendEmail() },
        {
          text: "Fill a short form",
          onPress: () => void openLink(FEEDBACK_FORM_URL),
        },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  const rateApp = async () => {
    try {
      await Linking.openURL(PLAY_STORE_APP_URL);
    } catch {
      await openLink(PLAY_STORE_WEB_URL);
    }
  };

  const shareApp = async () => {
    try {
      await Share.share({ message: `${SHARE_MESSAGE} ${PLAY_STORE_WEB_URL}` });
    } catch {
      showError("Couldn't open sharing");
    }
  };

  const pressHelpRow = (key: HelpRowKey) => {
    if (key === "feedback") {
      sendFeedback();
    } else if (key === "rate") {
      void rateApp();
    } else {
      void shareApp();
    }
  };

  return { themeMode, appVersion, changeThemeMode, openLink, pressHelpRow };
}
