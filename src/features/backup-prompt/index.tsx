import { PromptSheet } from "@/components";
import { PROMPT_NOTE } from "./backup-prompt.data";
import type { IBackupPromptProps } from "./backup-prompt.interface";
import useBackupPrompt from "./use-backup-prompt";

export default function BackupPrompt(props: IBackupPromptProps) {
  const { isCovered } = props;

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
