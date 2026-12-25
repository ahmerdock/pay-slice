import { mmkvStorage } from "@/lib/storage/storage";
import { trySet } from "@/lib/storage/try-set";
import { PROMPT_STORAGE_KEY } from "./backup-prompt.data";
import type { IPromptRecord } from "./backup-prompt.interface";
import { parsePromptRecord } from "./backup-prompt.utils";

export const loadPromptRecord = () =>
  parsePromptRecord(mmkvStorage.getString(PROMPT_STORAGE_KEY));

export const savePromptRecord = (record: IPromptRecord) =>
  trySet(PROMPT_STORAGE_KEY, JSON.stringify(record));

// For good: disconnecting or deleting the backup later does not bring it back.
export const stopPrompt = () =>
  savePromptRecord({ ...loadPromptRecord(), stopped: true });
