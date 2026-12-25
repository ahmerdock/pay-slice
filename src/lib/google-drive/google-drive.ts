import { isRecord } from "@/utils/is-record";
import {
  DRIVE_FILES_URL,
  DRIVE_TIMEOUT_MS,
  DRIVE_UPLOAD_URL,
  MULTIPART_BOUNDARY,
  NETWORK_STATUS,
} from "./google-drive.data";
import {
  buildMultipartBody,
  DriveError,
  escapeQueryValue,
} from "./google-drive.utils";

// The body is read inside the timeout too, so a stalled download also ends.
const request = async (
  token: string,
  url: string,
  init: RequestInit = {},
): Promise<string> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DRIVE_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
    });
    const text = await response.text();

    if (!response.ok) {
      throw new DriveError(response.status, text);
    }

    return text;
  } catch (error) {
    // Anything without an HTTP status never got an answer from Google.
    throw error instanceof DriveError
      ? error
      : new DriveError(NETWORK_STATUS, "network");
  } finally {
    clearTimeout(timer);
  }
};

// Ids of every file with this name, newest first.
export const findFiles = async (
  token: string,
  name: string,
): Promise<string[]> => {
  const query = encodeURIComponent(`name = '${escapeQueryValue(name)}'`);
  const body: unknown = JSON.parse(
    await request(
      token,
      `${DRIVE_FILES_URL}?spaces=appDataFolder&q=${query}&orderBy=modifiedTime%20desc&fields=files(id)`,
    ),
  );
  const files = isRecord(body) ? (body.files ?? []) : null;

  // Taking an unreadable answer for "no files" would add a second backup.
  if (!Array.isArray(files)) {
    throw new Error("Unexpected answer from Drive");
  }

  return files.map((file: unknown) => {
    if (!isRecord(file) || typeof file.id !== "string") {
      throw new Error("Unexpected answer from Drive");
    }

    return file.id;
  });
};

// Creates the file, or replaces its content when an id is given.
export const saveFile = async (
  token: string,
  name: string,
  content: string,
  fileId: string | null,
): Promise<void> => {
  const metadata = fileId ? { name } : { name, parents: ["appDataFolder"] };
  const path = fileId ? `/${encodeURIComponent(fileId)}` : "";

  await request(
    token,
    `${DRIVE_UPLOAD_URL}${path}?uploadType=multipart&fields=id`,
    {
      method: fileId ? "PATCH" : "POST",
      headers: {
        "Content-Type": `multipart/related; boundary=${MULTIPART_BOUNDARY}`,
      },
      body: buildMultipartBody(metadata, content, MULTIPART_BOUNDARY),
    },
  );
};

export const readFile = (token: string, fileId: string) =>
  request(token, `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?alt=media`);

export const deleteFile = async (token: string, fileId: string) => {
  await request(token, `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}`, {
    method: "DELETE",
  });
};
