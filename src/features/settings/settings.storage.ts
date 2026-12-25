import { mmkvStorage } from "@/lib/storage/storage";
import {
  parseThemeMode,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "@/theme/appearance";

export const loadThemeMode = (): ThemeMode =>
  parseThemeMode(mmkvStorage.getString(THEME_STORAGE_KEY));

export const saveThemeMode = (mode: ThemeMode) =>
  mmkvStorage.set(THEME_STORAGE_KEY, mode);
