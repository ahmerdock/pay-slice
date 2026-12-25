export interface IPromptRecord {
  // Fresh launches since the prompt was last shown.
  opens: number;
  timesShown: number;
  // Never show it again.
  stopped: boolean;
}

export type PromptVariant = "first" | "later" | "connected";

export interface ILaunch {
  // Reads the stored data, so it is asked last.
  hasData: () => boolean;
  hasBackup: boolean;
  isConnected: boolean;
  // Something else is on screen, so wait for another launch.
  isBusy: boolean;
}

export interface IPromptDecision {
  record: IPromptRecord;
  variant: PromptVariant | null;
}

export interface IBackupPromptProps {
  // True while something on the screen should not be covered.
  isCovered: () => boolean;
}

export interface IPromptCopy {
  title: string;
  description: string;
  action: string;
}

export interface IUseBackupPromptReturn {
  isVisible: boolean;
  copy: IPromptCopy;
  accept: () => void;
  dismiss: () => void;
  // Missing on the first prompt, which has no "Don't ask again".
  stop: (() => void) | undefined;
}
