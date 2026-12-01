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
