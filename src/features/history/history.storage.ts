import { loadBudget } from "@/features/home/home.storage";
import { mmkvStorage } from "@/lib/storage/storage";
import { HISTORY_STORAGE_KEY } from "./history.data";
import type { IHistory } from "./history.interface";
import { parseStoredHistory, rollOver } from "./history.utils";

export const loadHistory = (): IHistory =>
  parseStoredHistory(mmkvStorage.getString(HISTORY_STORAGE_KEY));

// Saves the previous month when the calendar month has changed since the app
// was last open. Safe to call as often as needed.
export const runMonthRollover = (now: Date = new Date()) => {
  const history = loadHistory();
  const next = rollOver(history, loadBudget(), now);

  if (next !== history) {
    mmkvStorage.set(HISTORY_STORAGE_KEY, JSON.stringify(next));
  }
};
