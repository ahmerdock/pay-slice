export const BACKUP_FILE_NAME = "pay-slice-backup.json";

export const BACKUP_VERSION = 1;

export const BACKUP_STATE_STORAGE_KEY = "pay_slice_backup";

export const DAMAGED_MESSAGE = "The backup is damaged and can't be restored";
export const NEWER_MESSAGE = "This backup needs a newer version of Pay Slice";

export const UNREADABLE_MESSAGE =
  "Some data couldn't be read, so nothing was backed up";
export const CHANGED_MESSAGE = "The backup just changed. Please try again";

// Gives Android time to finish resuming before a dialog is shown.
export const RESUME_DELAY_MS = 300;
