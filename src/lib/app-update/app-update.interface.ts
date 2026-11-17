export interface IUpdateVisibilityInput {
  isEnabled: boolean;
  isUpdatePending: boolean;
  // Undefined for a rollback directive, which carries no update id.
  updateId: string | undefined;
  dismissedId: string | null;
}

export interface IUseAppUpdate {
  visible: boolean;
  onRestart: () => void;
  onDismiss: () => void;
}
