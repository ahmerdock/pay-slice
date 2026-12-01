import { withDriveToken } from "@/lib/google-drive/google-auth";
import {
  deleteFile,
  findFiles,
  readFile,
  saveFile,
} from "@/lib/google-drive/google-drive";
import { BACKUP_FILE_NAME } from "./backup.data";
import type { BackupParseResult } from "./backup.interface";
import { parseBackup } from "./backup.utils";

interface IRemoteBackup {
  fileId: string;
  result: BackupParseResult;
}

export const fetchBackup = () =>
  withDriveToken(async (token): Promise<IRemoteBackup | null> => {
    const [fileId] = await findFiles(token, BACKUP_FILE_NAME);

    return fileId
      ? { fileId, result: parseBackup(await readFile(token, fileId)) }
      : null;
  });

export const uploadBackup = (content: string, fileId: string | null) =>
  withDriveToken((token) => saveFile(token, BACKUP_FILE_NAME, content, fileId));

export const removeBackups = () =>
  withDriveToken(async (token) => {
    const ids = await findFiles(token, BACKUP_FILE_NAME);

    // Oldest first, so a failure part way never leaves an old backup as the
    // newest one.
    for (const id of ids.reverse()) {
      await deleteFile(token, id);
    }

    return ids.length;
  });
