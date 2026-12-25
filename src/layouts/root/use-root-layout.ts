import { useEffect } from "react";
import { AppState } from "react-native";
import { useFonts } from "expo-font";
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_700Bold } from "@expo-google-fonts/dm-sans/700Bold";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useUnistyles } from "react-native-unistyles";
import { guardDamagedData } from "@/features/backup/backup.store";
import { runMonthRollover } from "@/features/history/history.storage";
import { showError } from "@/utils/toast";

// A failed splash call must not become an unhandled rejection; the app still runs.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

// A write that fails here must not keep the app from opening. The next return to
// the app tries again.
const runSafely = (task: () => void) => {
  try {
    task();
  } catch {
    showError("Couldn't save to this phone. Check its free space");
  }
};

export default function useRootLayout() {
  const { rt, theme } = useUnistyles();

  const [loaded, error] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  // Saves last month to history when the app opens in a new month, including
  // when it was left running in the background across midnight.
  useEffect(() => {
    runSafely(() => {
      guardDamagedData();
      runMonthRollover();
    });

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        runSafely(runMonthRollover);
      }
    });

    return () => subscription.remove();
  }, []);

  // Paints the native root view in the theme's background too, so there is no
  // white flash behind a screen while it slides in or the keyboard moves.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.colors.background).catch(
      () => undefined,
    );
  }, [theme.colors.background]);

  // Hidden from the root view's layout, not when the fonts load, so the splash
  // never fades out over a screen that has not been drawn yet.
  const onLayoutRootView = () => {
    SplashScreen.hideAsync().catch(() => undefined);
  };

  return {
    isReady: loaded || !!error,
    statusBarStyle: rt.themeName === "dark" ? "light" : "dark",
    backgroundColor: theme.colors.background,
    onLayoutRootView,
  } as const;
}
