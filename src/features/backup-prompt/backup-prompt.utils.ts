import { MAX_PROMPTS, OPENS_BETWEEN_PROMPTS } from "./backup-prompt.data";
import type {
  ILaunch,
  IPromptDecision,
  IPromptRecord,
} from "./backup-prompt.interface";

const NEW_RECORD: IPromptRecord = { opens: 0, timesShown: 0, stopped: false };

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0;

export const parsePromptRecord = (raw: string | undefined): IPromptRecord => {
  if (!raw) {
    return NEW_RECORD;
  }

  try {
    const { opens, timesShown, stopped } = (JSON.parse(raw) ?? {}) as Record<
      string,
      unknown
    >;

    return isCount(opens) && isCount(timesShown) && typeof stopped === "boolean"
      ? { opens, timesShown, stopped }
      : NEW_RECORD;
  } catch {
    return NEW_RECORD;
  }
};

// Decides what one fresh launch does. Returns the same record when nothing
// changes, so the caller can skip a write.
export const decidePrompt = (
  record: IPromptRecord,
  launch: ILaunch,
): IPromptDecision => {
  if (
    record.stopped ||
    record.timesShown >= MAX_PROMPTS ||
    launch.hasBackup ||
    !launch.hasData()
  ) {
    return { record, variant: null };
  }

  const isFirst = record.timesShown === 0;
  const opens = isFirst ? 0 : record.opens + 1;

  // When busy, a prompt that is due stays due for the next launch.
  if (launch.isBusy || (!isFirst && opens < OPENS_BETWEEN_PROMPTS)) {
    return {
      record: isFirst ? record : { ...record, opens },
      variant: null,
    };
  }

  // Counted when it appears, so closing the app on it cannot repeat it.
  return {
    record: { ...record, opens: 0, timesShown: record.timesShown + 1 },
    variant: launch.isConnected ? "connected" : isFirst ? "first" : "later",
  };
};
