import {
  backUp,
  connect,
  deleteBackup,
  disconnect,
  restore,
} from "./backup.actions";
import type { IUseBackupReturn } from "./backup.interface";
import useBackupStore from "./backup.store";

export default function useBackup(): IUseBackupReturn {
  const { state, task } = useBackupStore();

  return { state, task, connect, backUp, restore, deleteBackup, disconnect };
}
