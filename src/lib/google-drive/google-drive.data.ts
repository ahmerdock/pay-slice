// Identifies the app to Google. Not a secret.
export const GOOGLE_WEB_CLIENT_ID =
  "888523599328-ka44eueshbfcv80c8qnmrltui4umvkvi.apps.googleusercontent.com";

// Access to the app's own hidden Drive folder only.
export const DRIVE_APPDATA_SCOPE =
  "https://www.googleapis.com/auth/drive.appdata";

export const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
export const DRIVE_UPLOAD_URL =
  "https://www.googleapis.com/upload/drive/v3/files";

export const DRIVE_TIMEOUT_MS = 30000;

// Separates the parts of an upload.
export const MULTIPART_BOUNDARY = "pay-slice-part-boundary";

// Not an HTTP status: the request never got an answer.
export const NETWORK_STATUS = 0;

export const UNAUTHORIZED_STATUS = 401;

export const NO_GOOGLE_ACCOUNT = "NO_GOOGLE_ACCOUNT";
