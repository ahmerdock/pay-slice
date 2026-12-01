import type { PromptVariant } from "./backup-prompt.interface";

export const PROMPT_STORAGE_KEY = "pay_slice_backup_prompt";

export const OPENS_BETWEEN_PROMPTS = 10;

export const MAX_PROMPTS = 3;

// Lets the Budget screen settle before anything covers it.
export const PROMPT_DELAY_MS = 1000;

// A timer later than this was frozen while the app was away.
export const PROMPT_LATEST_MS = 3000;

export const PROMPT_NOTE =
  "Optional. It's saved in your own Drive, and we never see it.";

export const PROMPT_COPY: Record<
  PromptVariant,
  { title: string; description: string; action: string }
> = {
  first: {
    title: "Keep your budget safe",
    description:
      "You can now back up your categories and past months to your own Google Drive, and restore them if you switch phones.",
    action: "Show me",
  },
  later: {
    title: "Your budget is only on this phone",
    description:
      "If you lose or reset it, your categories and past months go with it. Back them up to your Google Drive in a few taps.",
    action: "Back up my data",
  },
  connected: {
    title: "One step left",
    description:
      "Google Drive is connected, but nothing is saved yet. Back up now to keep your categories and past months safe.",
    action: "Back up now",
  },
};
