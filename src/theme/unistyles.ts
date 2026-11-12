import { StyleSheet } from "react-native-unistyles";
import { createMMKV } from "react-native-mmkv";

export const mmkvStorage = createMMKV();
export const THEME_STORAGE_KEY = "app_theme";

export type ThemeMode = "system" | "light" | "dark";

const typography = {
  body: {
    regular: "DMSans_400Regular",
    medium: "DMSans_500Medium",
    bold: "DMSans_700Bold",
  },
};

const gap = (v: number) => v * 8;

const lightTheme = {
  colors: {
    primary: "#047857",
    pill: "#047857",
    pillEnd: "#065F46",
    onPill: "#FDFDFD",
    background: "#FDFDFD",
    backgroundSecondary: "#F0F0F0",
    border: "#DADADA",
    track: "#BDBDBD",
    text: "#121212",
    textSecondary: "#12121299",
    onPrimary: "#FDFDFD",
    warning: "#9A4507",
    danger: "#B91C1C",
    categoryPalette: [
      "#047857",
      "#2563EB",
      "#7C3AED",
      "#BE185D",
      "#0F766E",
      "#4D7C0F",
    ],
  },
  typography,
  gap,
};

const darkTheme = {
  colors: {
    primary: "#34D399",
    pill: "#047857",
    pillEnd: "#065F46",
    onPill: "#FDFDFD",
    background: "#0D0C0C",
    backgroundSecondary: "#1C1C1C",
    border: "#2E2E2E",
    track: "#3A3A3A",
    text: "#FDFDFD",
    textSecondary: "#FDFDFD80",
    onPrimary: "#0D0C0C",
    warning: "#F5A524",
    danger: "#F87171",
    categoryPalette: [
      "#34D399",
      "#60A5FA",
      "#A78BFA",
      "#F472B6",
      "#2DD4BF",
      "#A3E635",
    ],
  },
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

export const parseThemeMode = (value: string | undefined): ThemeMode =>
  value === "light" || value === "dark" ? value : "system";

const savedThemeMode = parseThemeMode(mmkvStorage.getString(THEME_STORAGE_KEY));

StyleSheet.configure({
  settings:
    savedThemeMode === "system"
      ? { adaptiveThemes: true }
      : { initialTheme: savedThemeMode },
  themes: appThemes,
});
