import { withDriveToken } from "@/lib/google-drive/google-auth";
import {
  deleteFile,
  findFiles,
  readFile,
  saveFile,
} from "@/lib/google-drive/google-drive";
import { BACKUP_FILE_NAME } from "./backup.data";
import type { BackupParseResult, IBackup } from "./backup.interface";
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

export const uploadBackup = (backup: IBackup, fileId: string | null) =>
  withDriveToken((token) =>
    saveFile(token, BACKUP_FILE_NAME, JSON.stringify(backup), fileId),
  );

export const removeBackups = () =>
  withDriveToken(async (token) => {
    const ids = await findFiles(token, BACKUP_FILE_NAME);

    for (const id of ids) {
      await deleteFile(token, id);
    }

    return ids.length;
  });
