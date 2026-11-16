import { useState } from "react";
import * as Updates from "expo-updates";
import { tapHaptic } from "@/utils/haptics";
import type { IUseAppUpdate } from "./app-update.interface";
import {
  loadDismissedUpdateId,
  saveDismissedUpdateId,
} from "./app-update.storage";
import { shouldShowUpdateBanner } from "./app-update.utils";

// The native layer checks for and downloads updates once, on cold launch.
// This hook only reads that state, so there is no check or fetch to fail.
export default function useAppUpdate(): IUseAppUpdate {
  const { isUpdatePending, downloadedUpdate } = Updates.useUpdates();

  const updateId = downloadedUpdate?.updateId;

  const [dismissedId, setDismissedId] = useState(loadDismissedUpdateId);
  // An update with no id cannot be remembered, so its dismissal lasts one session.
  const [dismissedWithoutId, setDismissedWithoutId] = useState(false);

  const visible =
    shouldShowUpdateBanner({
      isEnabled: Updates.isEnabled,
      isUpdatePending,
      updateId,
      dismissedId,
    }) &&
    !(updateId === undefined && dismissedWithoutId);

  const onRestart = () => {
    tapHaptic();
    // A failed restart leaves the banner up; the update still applies next launch.
    Updates.reloadAsync().catch(() => undefined);
  };

  const onDismiss = () => {
    tapHaptic();

    if (updateId === undefined) {
      setDismissedWithoutId(true);
      return;
    }

    saveDismissedUpdateId(updateId);
    setDismissedId(updateId);
  };

  return { visible, onRestart, onDismiss };
}
