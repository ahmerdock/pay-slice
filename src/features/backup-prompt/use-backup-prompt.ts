import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Platform } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Updates from "expo-updates";
import { ROUTE_PATHS } from "@/constants/routes";
import { tapHaptic } from "@/utils/haptics";
import { PROMPT_COPY } from "./backup-prompt.data";
import type {
  IUseBackupPromptReturn,
  PromptVariant,
} from "./backup-prompt.interface";
import { watchLaunch } from "./backup-prompt.launch";
import { stopPrompt } from "./backup-prompt.storage";

export default function useBackupPrompt(
  isCovered: () => boolean,
): IUseBackupPromptReturn {
  const { isUpdatePending } = Updates.useUpdates();

  const [isVisible, setIsVisible] = useState(false);
  const [canStop, setCanStop] = useState(false);
  // Kept while the sheet slides away, so its text does not change.
  const [variant, setVariant] = useState<PromptVariant>("first");

  // A ref, so a change does not look like leaving the screen below.
  const updatePending = useRef(isUpdatePending);

  useEffect(() => {
    updatePending.current = isUpdatePending;
  }, [isUpdatePending]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") {
        return;
      }

      return watchLaunch(
        () => updatePending.current || isCovered() || Keyboard.isVisible(),
        (decision) => {
          setVariant(decision.variant ?? "first");
          setCanStop(decision.record.timesShown > 1);
          setIsVisible(true);
        },
      );
    }, [isCovered]),
  );

  const dismiss = () => setIsVisible(false);

  const accept = () => {
    tapHaptic();
    dismiss();
    router.push(ROUTE_PATHS.BACKUP);
  };

  const stop = () => {
    stopPrompt();
    dismiss();
  };

  return {
    isVisible,
    copy: PROMPT_COPY[variant],
    accept,
    dismiss,
    stop: canStop ? stop : undefined,
  };
}
