export type ThemeMode = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "app_theme";
export const DEFAULT_THEME_MODE: ThemeMode = "system";

// An unknown or missing saved value means "system", so a bad write never
// leaves the app without a theme.
export const parseThemeMode = (value: string | undefined): ThemeMode =>
  value === "light" || value === "dark" || value === "system"
    ? value
    : DEFAULT_THEME_MODE;

export interface IThemeRuntime {
  setAdaptiveThemes: (enabled: boolean) => void;
  setTheme: (theme: "light" | "dark") => void;
}

// System follows the phone's theme; an explicit choice pins it. Setting a theme
// by hand turns adaptive themes off in Unistyles, so it is done in this order.
export const applyThemeMode = (mode: ThemeMode, runtime: IThemeRuntime) => {
  if (mode === "system") {
    runtime.setAdaptiveThemes(true);
    return;
  }

  runtime.setAdaptiveThemes(false);
  runtime.setTheme(mode);
};
