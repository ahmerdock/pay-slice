import { Alert, AppState } from "react-native";
import {
  signInToGoogle,
  signOutOfGoogle,
} from "@/lib/google-drive/google-auth";
import { stopPrompt } from "@/features/backup-prompt/backup-prompt.storage";
import { successHaptic } from "@/utils/haptics";
import { showError, showInfo, showSuccess } from "@/utils/toast";
import type { BackupTask } from "./backup.interface";
import { fetchBackup, removeBackups, uploadBackup } from "./backup.service";
import { applyBackup, createLocalBackup } from "./backup.storage";
import {
  endTask,
  getBackupState,
  setBackupState,
  startTask,
} from "./backup.store";
import {
  formatSavedAt,
  getBackupPlan,
  getErrorMessage,
  isEmptyData,
} from "./backup.utils";

const DAMAGED = "The backup is damaged and can't be restored";
const NEWER = "This backup needs a newer version of Pay Slice";

const UNREADABLE = "Some data couldn't be read, so nothing was backed up";
const CHANGED = "The backup just changed. Please try again";

// Gives Android time to finish resuming before a dialog is shown.
const RESUME_DELAY_MS = 300;

// Android drops a dialog requested while the app is in the background, without
// any callback, and the task would then wait forever.
const waitUntilActive = async () => {
  while (AppState.currentState !== "active") {
    await new Promise<void>((resolve) => {
      const subscription = AppState.addEventListener("change", (status) => {
        if (status === "active") {
          subscription.remove();
          setTimeout(resolve, RESUME_DELAY_MS);
        }
      });
    });
  }
};

const confirm = async (title: string, message: string, action: string) => {
  await waitUntilActive();

  return new Promise<boolean>((resolve) => {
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
};

const rememberBackup = (lastSavedAt: string | null) => {
  const state = getBackupState();

  if (state) {
    setBackupState({ ...state, lastSavedAt });
  }

  if (lastSavedAt) {
    stopPrompt();
  }
};

const run = async (name: BackupTask, work: () => Promise<void>) => {
  if (!startTask(name)) {
    return;
  }

  try {
    await work();
  } catch (error) {
    const message = getErrorMessage(error);

    if (message) {
      showError(message);
    }
  } finally {
    endTask();
  }
};

export const connect = () =>
  run("connect", async () => {
    const email = await signInToGoogle();

    if (email === null) {
      return;
    }

    // Reading Drive proves access was granted before the phone counts as
    // connected.
    try {
      const remote = await fetchBackup();

      setBackupState({ email, lastSavedAt: null });

      // The prompt would say nothing is saved, and steer the user into
      // replacing the backup they came back for.
      if (remote && remote.result.status !== "invalid") {
        stopPrompt();
      }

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

export const backUp = () =>
  run("backup", async () => {
    const before = createLocalBackup();

    if (!before) {
      showError(UNREADABLE);
      return;
    }

    // Also stops a fresh install from replacing a good backup with nothing.
    if (isEmptyData(before.budget, before.history)) {
      showInfo("Nothing to back up yet");
      return;
    }

    const remote = await fetchBackup();
    const plan = getBackupPlan(
      remote?.result ?? null,
      getBackupState()?.lastSavedAt ?? null,
    );

    if (plan === "refuse") {
      showError(NEWER);
      return;
    }

    if (plan === "ask" && remote) {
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

      // Another phone may have backed up while the question was open, and the
      // user only agreed to replace the one they were shown.
      const latest = await fetchBackup();

      if (JSON.stringify(latest) !== JSON.stringify(remote)) {
        showError(CHANGED);
        return;
      }
    }

    // Read again: the budget can be edited while Drive is being read.
    const backup = createLocalBackup();

    if (!backup || isEmptyData(backup.budget, backup.history)) {
      showError(UNREADABLE);
      return;
    }

    await uploadBackup(JSON.stringify(backup), remote?.fileId ?? null);
    rememberBackup(backup.savedAt);
    successHaptic();
    showSuccess("Backed up to Google Drive");
  });

export const restore = () =>
  run("restore", async () => {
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

    if (!replace) {
      return;
    }

    applyBackup(backup);
    rememberBackup(backup.savedAt);
    successHaptic();
    showSuccess("Backup restored");
  });

export const deleteBackup = () =>
  run("delete", async () => {
    const remove = await confirm(
      "Delete backup?",
      "The backup in your Google Drive will be deleted for good. The data on this phone stays.",
      "Delete",
    );

    if (!remove) {
      return;
    }

    const removed = await removeBackups();

    rememberBackup(null);
    showInfo(removed > 0 ? "Backup deleted" : "No backup found");
  });

export const disconnect = () =>
  run("disconnect", async () => {
    const leave = await confirm(
      "Disconnect Google Drive?",
      "Your backup stays in your Google Drive. Connect again with the same account to use it.",
      "Disconnect",
    );

    if (!leave) {
      return;
    }

    // The library forgets the account before this can fail, so the phone is
    // signed out either way.
    await signOutOfGoogle().catch(() => undefined);
    setBackupState(null);
    showInfo("Google Drive disconnected");
  });
