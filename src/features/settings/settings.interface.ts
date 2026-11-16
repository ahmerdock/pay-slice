import type { ThemeMode } from "@/theme/appearance";

export type HelpRowKey = "feedback" | "rate" | "share";

export interface IUseSettingsReturn {
  themeMode: ThemeMode;
  appVersion: string;
  changeThemeMode: (mode: ThemeMode) => void;
  openLink: (url: string) => Promise<void>;
  pressHelpRow: (key: HelpRowKey) => void;
}
