import { mmkvStorage } from "@/lib/storage/storage";
import { trySet } from "@/lib/storage/try-set";
import {
  parseThemeMode,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "@/theme/appearance";

export const loadThemeMode = (): ThemeMode =>
  parseThemeMode(mmkvStorage.getString(THEME_STORAGE_KEY));

// Returns false when the choice could not be saved.
export const saveThemeMode = (mode: ThemeMode) =>
  trySet(THEME_STORAGE_KEY, mode);
