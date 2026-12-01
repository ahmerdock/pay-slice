import { useSyncExternalStore } from "react";
import type { BackupTask, IBackupState } from "./backup.interface";
import {
  createLocalBackup,
  loadBackupState,
  saveBackupState,
} from "./backup.storage";

interface IBackupSnapshot {
  state: IBackupState | null;
  task: BackupTask | null;
}

// Outside React, so leaving and reopening the page still shows the running task
// and its result, and cannot start a second one.
let snapshot: IBackupSnapshot = { state: loadBackupState(), task: null };
const listeners = new Set<() => void>();

const update = (change: Partial<IBackupSnapshot>) => {
  snapshot = { ...snapshot, ...change };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getBackupState = () => snapshot.state;

export const setBackupState = (state: IBackupState | null) => {
  saveBackupState(state);
  update({ state });
};

// Call before anything writes at startup. Damaged data is loaded without the
// parts that cannot be read, and the next save makes that permanent, so the
// backup would then look complete. Forgetting it makes the next one ask first.
export const guardDamagedData = () => {
  const { state } = snapshot;

  if (state?.lastSavedAt && !createLocalBackup()) {
    setBackupState({ ...state, lastSavedAt: null });
  }
};

// Returns false when another task is still running.
export const startTask = (task: BackupTask) => {
  if (snapshot.task) {
    return false;
  }

  update({ task });

  return true;
};

export const endTask = () => update({ task: null });

export default function useBackupStore() {
  return useSyncExternalStore(subscribe, () => snapshot);
}
