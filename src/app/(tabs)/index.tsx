import { useCallback, useRef } from "react";
import BackupPrompt from "@/features/backup-prompt";
import Home from "@/features/home";
import useRestoreCount from "@/lib/restore-signal/use-restore-count";

export default function HomeScreen() {
  const restoreCount = useRestoreCount();
  const isSheetOpen = useRef(false);

  const isCovered = useCallback(() => isSheetOpen.current, []);
  const handleSheetChange = useCallback((visible: boolean) => {
    isSheetOpen.current = visible;
  }, []);

  // Home keeps the budget in state, so a restore has to remount it. Otherwise
  // its next edit would save the old budget over the restored one.
  return (
    <>
      <Home key={restoreCount} onSheetChange={handleSheetChange} />
      <BackupPrompt isCovered={isCovered} />
    </>
  );
}
