import { mmkvStorage } from "@/lib/storage/storage";
import { trySet } from "@/lib/storage/try-set";
import { DISMISSED_UPDATE_STORAGE_KEY } from "./app-update.data";

export const loadDismissedUpdateId = (): string | null =>
  mmkvStorage.getString(DISMISSED_UPDATE_STORAGE_KEY) ?? null;

export const saveDismissedUpdateId = (updateId: string) =>
  trySet(DISMISSED_UPDATE_STORAGE_KEY, updateId);
