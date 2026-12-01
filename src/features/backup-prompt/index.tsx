import { PromptSheet } from "@/components";
import { PROMPT_NOTE } from "./backup-prompt.data";
import useBackupPrompt from "./use-backup-prompt";

interface IBackupPromptProps {
  // True while something on the screen should not be covered.
  isCovered: () => boolean;
}

export default function BackupPrompt({ isCovered }: IBackupPromptProps) {
  const { isVisible, copy, accept, dismiss, stop } = useBackupPrompt(isCovered);

  return (
    <PromptSheet
      visible={isVisible}
      title={copy.title}
      description={copy.description}
      note={PROMPT_NOTE}
      actionLabel={copy.action}
      onAction={accept}
      onDismiss={dismiss}
      onStop={stop}
    />
  );
}
