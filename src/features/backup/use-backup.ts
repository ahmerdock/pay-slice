import { useState } from "react";
import { Alert } from "react-native";
import {
  signInToGoogle,
  signOutOfGoogle,
} from "@/lib/google-drive/google-auth";
import { successHaptic } from "@/utils/haptics";
import { showError, showInfo, showSuccess } from "@/utils/toast";
import type {
  BackupTask,
  IBackupState,
  IUseBackupReturn,
} from "./backup.interface";
import { fetchBackup, removeBackups, uploadBackup } from "./backup.service";
import {
  applyBackup,
  loadBackupState,
  loadLocalData,
  saveBackupState,
} from "./backup.storage";
import {
  createBackup,
  formatSavedAt,
  getErrorMessage,
  isEmptyData,
  parseBackup,
} from "./backup.utils";

const DAMAGED = "The backup is damaged and can't be restored";
const NEWER = "This backup needs a newer version of Pay Slice";

// Outside the hook, so leaving and reopening the page cannot start a second
// task while one is still running.
let isRunning = false;

const confirm = (title: string, message: string, action: string) =>
  new Promise<boolean>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: action, style: "destructive", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });

export default function useBackup(): IUseBackupReturn {
  const [state, setState] = useState(loadBackupState);
  const [task, setTask] = useState<BackupTask | null>(null);

  const updateState = (next: IBackupState | null) => {
    saveBackupState(next);
    setState(next);
  };

  const run = async (name: BackupTask, work: () => Promise<void>) => {
    if (isRunning) {
      return;
    }

    isRunning = true;
    setTask(name);

    try {
      await work();
    } catch (error) {
      const message = getErrorMessage(error);

      if (message) {
        showError(message);
      }
    }

    isRunning = false;
    setTask(null);
  };

  const connect = () =>
    void run("connect", async () => {
      const email = await signInToGoogle();

      if (email === null) {
        return;
      }

      // Reading Drive proves access was granted before the phone counts as
      // connected.
      try {
        const remote = await fetchBackup();

        updateState({ email, lastSavedAt: null });
        successHaptic();

        if (remote?.result.status === "ok") {
          showInfo(
            "Backup found",
            `From ${formatSavedAt(remote.result.backup.savedAt)}`,
          );
        } else {
          showSuccess("Google Drive connected");
        }
      } catch (error) {
        await signOutOfGoogle().catch(() => undefined);
        throw error;
      }
    });

  const backUp = () =>
    void run("backup", async () => {
      const local = loadLocalData();

      if (!state) {
        return;
      }

      // Also stops a fresh install from replacing a good backup with nothing.
      if (isEmptyData(local.budget, local.history)) {
        showInfo("Nothing to back up yet");
        return;
      }

      const remote = await fetchBackup();

      if (remote?.result.status === "newer") {
        showError(NEWER);
        return;
      }

      const isOurs =
        remote?.result.status === "ok" &&
        remote.result.backup.savedAt === state.lastSavedAt;

      if (remote && !isOurs) {
        const replace = await confirm(
          "Replace backup?",
          remote.result.status === "ok"
            ? `Google Drive has a backup from ${formatSavedAt(remote.result.backup.savedAt)} that isn't this phone's latest. It will be replaced.`
            : "The backup in Google Drive is damaged. It will be replaced.",
          "Replace",
        );

        if (!replace) {
          return;
        }
      }

      const backup = createBackup(local.budget, local.history, new Date());

      // Never store something that could not be restored later.
      if (parseBackup(JSON.stringify(backup)).status !== "ok") {
        throw new Error("backup failed its own check");
      }

      await uploadBackup(backup, remote?.fileId ?? null);
      updateState({ ...state, lastSavedAt: backup.savedAt });
      successHaptic();
      showSuccess("Backed up to Google Drive");
    });

  const restore = () =>
    void run("restore", async () => {
      const remote = await fetchBackup();

      if (!remote) {
        showInfo("No backup found");
        return;
      }

      if (remote.result.status !== "ok") {
        showError(remote.result.status === "newer" ? NEWER : DAMAGED);
        return;
      }

      const { backup } = remote.result;
      const replace = await confirm(
        "Restore backup?",
        `The backup from ${formatSavedAt(backup.savedAt)} will replace the budget and past months on this phone.`,
        "Restore",
      );

      if (!replace || !state) {
        return;
      }

      applyBackup(backup);
      updateState({ ...state, lastSavedAt: backup.savedAt });
      successHaptic();
      showSuccess("Backup restored");
    });

  const deleteBackup = () =>
    void run("delete", async () => {
      const remove = await confirm(
        "Delete backup?",
        "The backup in your Google Drive will be deleted for good. The data on this phone stays.",
        "Delete",
      );

      if (!remove || !state) {
        return;
      }

      const removed = await removeBackups();

      updateState({ ...state, lastSavedAt: null });
      showInfo(removed > 0 ? "Backup deleted" : "No backup found");
    });

  const disconnect = () =>
    void run("disconnect", async () => {
      const leave = await confirm(
        "Disconnect Google Drive?",
        "Your backup stays in your Google Drive. Connect again with the same account to use it.",
        "Disconnect",
      );

      if (!leave) {
        return;
      }

      await signOutOfGoogle();
      updateState(null);
      showInfo("Google Drive disconnected");
    });

  return { state, task, connect, backUp, restore, deleteBackup, disconnect };
}
