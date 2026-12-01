export interface IPromptSheetProps {
  visible: boolean;
  title: string;
  description: string;
  note: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
  // Shows "Don't ask again" when given.
  onStop?: () => void;
}
