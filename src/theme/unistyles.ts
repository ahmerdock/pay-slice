import { StyleSheet } from "react-native-unistyles";
import { createMMKV } from "react-native-mmkv";
import { parseThemeMode, THEME_STORAGE_KEY } from "./appearance";
import { darkColors, lightColors } from "./colors";

export const mmkvStorage = createMMKV();

const typography = {
  body: {
    regular: "DMSans_400Regular",
    medium: "DMSans_500Medium",
    bold: "DMSans_700Bold",
  },
};

const gap = (v: number) => v * 8;

const lightTheme = {
  colors: lightColors,
  typography,
  gap,
};

const darkTheme = {
  colors: darkColors,
  typography,
  gap,
};

const appThemes = {
  light: lightTheme,
  dark: darkTheme,
};

type AppThemes = typeof appThemes;

declare module "react-native-unistyles" {
  // Unistyles requires an interface here to add our themes to its types.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface UnistylesThemes extends AppThemes {}
}

const savedThemeMode = parseThemeMode(mmkvStorage.getString(THEME_STORAGE_KEY));

StyleSheet.configure({
  settings:
    savedThemeMode === "system"
      ? { adaptiveThemes: true }
      : { initialTheme: savedThemeMode },
  themes: appThemes,
});
