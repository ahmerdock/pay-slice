import type { IBudget } from "@/features/home/home.interface";
import { parseStoredBudget } from "@/features/home/home.utils";
import type { IHistory } from "@/features/history/history.interface";
import { parseStoredHistory } from "@/features/history/history.utils";
import {
  NETWORK_STATUS,
  NO_GOOGLE_ACCOUNT,
  UNAUTHORIZED_STATUS,
} from "@/lib/google-drive/google-drive.utils";
import { BACKUP_VERSION } from "./backup.data";
import type {
  BackupParseResult,
  BackupPlan,
  IBackup,
  IBackupState,
} from "./backup.interface";

const DRIVE_BUSY = "Google Drive is busy. Try again later";

const INVALID: BackupParseResult = { status: "invalid" };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isDate = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));

const hasDuplicates = (values: string[]) =>
  new Set(values).size !== values.length;

export const createBackup = (
  budget: IBudget,
  history: IHistory,
  now: Date,
): IBackup => ({
  version: BACKUP_VERSION,
  savedAt: now.toISOString(),
  budget,
  history,
});

export const isEmptyData = (budget: IBudget, history: IHistory) =>
  budget.income === "" &&
  budget.categories.length === 0 &&
  history.months.length === 0;

// The stored-data parsers drop whatever they do not recognise, which is right
// at startup but would lose data here. A backup is accepted only when they
// drop and change nothing.
export const parseBackup = (raw: string): BackupParseResult => {
  let data: unknown;

  try {
    data = JSON.parse(raw);
  } catch {
    return INVALID;
  }

  if (!isRecord(data) || !Number.isInteger(data.version)) {
    return INVALID;
  }

  if ((data.version as number) > BACKUP_VERSION) {
    return { status: "newer" };
  }

  const { savedAt, budget: rawBudget, history: rawHistory } = data;

  if (
    data.version !== BACKUP_VERSION ||
    !isDate(savedAt) ||
    !isRecord(rawBudget) ||
    !Array.isArray(rawBudget.categories) ||
    !isRecord(rawHistory) ||
    !Array.isArray(rawHistory.months)
  ) {
    return INVALID;
  }

  const budget = parseStoredBudget(JSON.stringify(rawBudget));
  const history = parseStoredHistory(JSON.stringify(rawHistory));

  if (
    budget.income !== rawBudget.income ||
    budget.categories.length !== rawBudget.categories.length ||
    hasDuplicates(budget.categories.map((category) => category.id)) ||
    history.lastMonth !== rawHistory.lastMonth ||
    history.months.length !== rawHistory.months.length ||
    hasDuplicates(history.months.map((entry) => entry.month))
  ) {
    return INVALID;
  }

  return {
    status: "ok",
    backup: { version: BACKUP_VERSION, savedAt, budget, history },
  };
};

// Builds the backup from what is actually stored. The startup parsers would
// quietly drop damaged entries, and the incomplete result would then replace a
// good backup, so unreadable data is refused instead.
export const createBackupFromStored = (
  rawBudget: string | undefined,
  rawHistory: string | undefined,
  now: Date,
): IBackup | null => {
  try {
    const budget = rawBudget ? JSON.parse(rawBudget) : parseStoredBudget("");
    const history = rawHistory
      ? JSON.parse(rawHistory)
      : parseStoredHistory("");
    const result = parseBackup(
      JSON.stringify(createBackup(budget, history, now)),
    );

    return result.status === "ok" ? result.backup : null;
  } catch {
    return null;
  }
};

// What backing up should do about the backup already in Drive.
export const getBackupPlan = (
  remote: BackupParseResult | null,
  lastSavedAt: string | null,
): BackupPlan => {
  if (!remote) {
    return "upload";
  }

  if (remote.status === "newer") {
    return "refuse";
  }

  return remote.status === "ok" && remote.backup.savedAt === lastSavedAt
    ? "upload"
    : "ask";
};

export const parseBackupState = (
  raw: string | undefined,
): IBackupState | null => {
  if (!raw) {
    return null;
  }

  try {
    const data: unknown = JSON.parse(raw);

    if (!isRecord(data) || typeof data.email !== "string") {
      return null;
    }

    return {
      email: data.email,
      lastSavedAt: isDate(data.lastSavedAt) ? data.lastSavedAt : null,
    };
  } catch {
    return null;
  }
};

export const formatSavedAt = (savedAt: string) =>
  new Date(savedAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

// The message to show for a failure, or null when the user cancelled.
export const getErrorMessage = (error: unknown): string | null => {
  const { status, code, message } = isRecord(error) ? error : {};

  if (code === "SIGN_IN_CANCELLED") {
    return null;
  }

  if (code === NO_GOOGLE_ACCOUNT) {
    return "Add a Google account to this phone first";
  }

  if (code === "PLAY_SERVICES_NOT_AVAILABLE") {
    return "Google Play services is missing or out of date";
  }

  if (code === "SIGN_IN_REQUIRED" || status === UNAUTHORIZED_STATUS) {
    return "Please disconnect, then connect again";
  }

  if (status === NETWORK_STATUS) {
    return "No connection. Please try again";
  }

  if (status === 403) {
    const text = String(message);

    if (text.includes("storageQuotaExceeded")) {
      return "Your Google Drive is full";
    }

    if (/rateLimit/i.test(text)) {
      return DRIVE_BUSY;
    }

    return "Drive access wasn't allowed";
  }

  if (status === 429 || (typeof status === "number" && status >= 500)) {
    return DRIVE_BUSY;
  }

  return "Something went wrong. Please try again";
};
