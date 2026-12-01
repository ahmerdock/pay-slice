import { AppState } from "react-native";
import { createLocalBackup } from "@/features/backup/backup.storage";
import { getBackupState } from "@/features/backup/backup.store";
import { isEmptyData } from "@/features/backup/backup.utils";
import { PROMPT_DELAY_MS, PROMPT_LATEST_MS } from "./backup-prompt.data";
import type { IPromptDecision } from "./backup-prompt.interface";
import { loadPromptRecord, savePromptRecord } from "./backup-prompt.storage";
import { decidePrompt } from "./backup-prompt.utils";

// Once per launch: coming back from the background is not a new one.
let isLaunchHandled = false;

const hasData = () => {
  const local = createLocalBackup();

  return local !== null && !isEmptyData(local.budget, local.history);
};

const decideForLaunch = (isBusy: boolean) => {
  const record = loadPromptRecord();
  const backupState = getBackupState();

  const decision = decidePrompt(record, {
    hasData,
    hasBackup: !!backupState?.lastSavedAt,
    isConnected: backupState !== null,
    isBusy,
  });

  if (decision.record !== record) {
    savePromptRecord(decision.record);
  }

  return decision;
};

// Waits a moment, then decides. Leaving the screen or the app before that ends
// the launch without a prompt, so it can never appear later in the session: a
// timer frozen in the background would otherwise fire on the way back.
export const watchLaunch = (
  isBusy: () => boolean,
  onShow: (decision: IPromptDecision) => void,
) => {
  if (isLaunchHandled) {
    return () => undefined;
  }

  const startedAt = Date.now();

  const finish = (wasLeft: boolean) => {
    clearTimeout(timer);
    subscription.remove();

    if (isLaunchHandled) {
      return;
    }

    isLaunchHandled = true;

    const decision = decideForLaunch(wasLeft || isBusy());

    if (decision.variant) {
      onShow(decision);
    }
  };

  const timer = setTimeout(
    () =>
      finish(
        AppState.currentState !== "active" ||
          // Leaving before the app finished starting sends no event.
          Date.now() - startedAt > PROMPT_LATEST_MS,
      ),
    PROMPT_DELAY_MS,
  );
  const subscription = AppState.addEventListener("change", (status) => {
    if (status !== "active") {
      finish(true);
    }
  });

  return () => finish(true);
};
