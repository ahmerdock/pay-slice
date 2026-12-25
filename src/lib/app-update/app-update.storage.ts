import { mmkvStorage } from "@/lib/storage/storage";
import { DISMISSED_UPDATE_STORAGE_KEY } from "./app-update.data";

export const loadDismissedUpdateId = (): string | null =>
  mmkvStorage.getString(DISMISSED_UPDATE_STORAGE_KEY) ?? null;

export const saveDismissedUpdateId = (updateId: string) =>
  mmkvStorage.set(DISMISSED_UPDATE_STORAGE_KEY, updateId);
