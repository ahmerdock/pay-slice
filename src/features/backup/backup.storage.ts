import { BUDGET_STORAGE_KEY } from "@/features/home/home.data";
import { HISTORY_STORAGE_KEY } from "@/features/history/history.data";
import { runMonthRollover } from "@/features/history/history.storage";
import { signalRestore } from "@/lib/restore-signal/use-restore-count";
import { mmkvStorage } from "@/lib/storage/storage";
import { BACKUP_STATE_STORAGE_KEY } from "./backup.data";
import type { IBackup, IBackupState } from "./backup.interface";
import { createBackupFromStored, parseBackupState } from "./backup.utils";

export const loadBackupState = () =>
  parseBackupState(mmkvStorage.getString(BACKUP_STATE_STORAGE_KEY));

const write = (key: string, value: string | undefined) => {
  if (value === undefined) {
    mmkvStorage.remove(key);
  } else {
    mmkvStorage.set(key, value);
  }
};

export const saveBackupState = (state: IBackupState | null) =>
  write(BACKUP_STATE_STORAGE_KEY, state ? JSON.stringify(state) : undefined);

// Null when the stored data could not be read in full.
export const createLocalBackup = () =>
  createBackupFromStored(
    mmkvStorage.getString(BUDGET_STORAGE_KEY),
    mmkvStorage.getString(HISTORY_STORAGE_KEY),
    new Date(),
  );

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
