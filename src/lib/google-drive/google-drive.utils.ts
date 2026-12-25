import { NO_GOOGLE_ACCOUNT } from "./google-drive.data";

export class NoGoogleAccountError extends Error {
  readonly code = NO_GOOGLE_ACCOUNT;
}

export class DriveError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "DriveError";
    this.status = status;
  }
}

// Escapes a value for use inside a Drive search query string.
export const escapeQueryValue = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

export const buildMultipartBody = (
  metadata: object,
  content: string,
  boundary: string,
) =>
  [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(metadata),
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    content,
    `--${boundary}--`,
    "",
  ].join("\r\n");
