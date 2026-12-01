import { BUDGET_STORAGE_KEY } from "@/features/home/home.data";
import { parseStoredBudget } from "@/features/home/home.utils";
import { HISTORY_STORAGE_KEY } from "@/features/history/history.data";
import {
  loadHistory,
  runMonthRollover,
} from "@/features/history/history.storage";
import { signalRestore } from "@/lib/restore-signal/use-restore-count";
import { mmkvStorage } from "@/theme/unistyles";
import { BACKUP_STATE_STORAGE_KEY } from "./backup.data";
import type { IBackup, IBackupState } from "./backup.interface";
import { parseBackupState } from "./backup.utils";

export const loadBackupState = () =>
  parseBackupState(mmkvStorage.getString(BACKUP_STATE_STORAGE_KEY));

export const saveBackupState = (state: IBackupState | null) => {
  if (state) {
    mmkvStorage.set(BACKUP_STATE_STORAGE_KEY, JSON.stringify(state));
  } else {
    mmkvStorage.remove(BACKUP_STATE_STORAGE_KEY);
  }
};

export const loadLocalData = () => ({
  budget: parseStoredBudget(mmkvStorage.getString(BUDGET_STORAGE_KEY)),
  history: loadHistory(),
});

const write = (key: string, value: string | undefined) => {
  if (value === undefined) {
    mmkvStorage.remove(key);
  } else {
    mmkvStorage.set(key, value);
  }
};

// Replaces the budget and history together. If a write fails, both go back to
// what they were.
export const applyBackup = ({ budget, history }: IBackup) => {
  const oldBudget = mmkvStorage.getString(BUDGET_STORAGE_KEY);
  const oldHistory = mmkvStorage.getString(HISTORY_STORAGE_KEY);

  try {
    write(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    write(HISTORY_STORAGE_KEY, JSON.stringify(history));
    // An older backup's month belongs in the history, as if the app had just
    // been opened in a new month.
    runMonthRollover();
  } catch (error) {
    write(BUDGET_STORAGE_KEY, oldBudget);
    write(HISTORY_STORAGE_KEY, oldHistory);
    throw error;
  }

  signalRestore();
};
