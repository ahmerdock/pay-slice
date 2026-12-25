import type { IBudget } from "@/features/home/home.interface";
import type { IHistory } from "@/features/history/history.interface";

export interface IBackup {
  version: number;
  // ISO date. Also identifies the backup.
  savedAt: string;
  budget: IBudget;
  history: IHistory;
}

export type BackupParseResult =
  | { status: "ok"; backup: IBackup }
  | { status: "newer" }
  | { status: "invalid" };

export type BackupPlan = "upload" | "ask" | "refuse";

// What this phone remembers about its connection.
export interface IBackupState {
  email: string;
  // The backup this phone last made or restored.
  lastSavedAt: string | null;
}

export type BackupTask =
  "connect" | "backup" | "restore" | "delete" | "disconnect";

export interface IUseBackupReturn {
  state: IBackupState | null;
  task: BackupTask | null;
  connect: () => void;
  backUp: () => void;
  restore: () => void;
  deleteBackup: () => void;
  disconnect: () => void;
}

// The newest backup file in Drive, and what reading it gave.
export interface IRemoteBackup {
  fileId: string;
  result: BackupParseResult;
}

export interface IBackupSnapshot {
  state: IBackupState | null;
  task: BackupTask | null;
}
