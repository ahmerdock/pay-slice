import { GoogleOneTapSignIn } from "react-native-nitro-google-signin";
import {
  DRIVE_APPDATA_SCOPE,
  GOOGLE_WEB_CLIENT_ID,
  UNAUTHORIZED_STATUS,
} from "./google-drive.data";
import { DriveError, NoGoogleAccountError } from "./google-drive.utils";

const configure = () =>
  GoogleOneTapSignIn.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });

// Returns the account's email, or null when the user backs out.
export const signInToGoogle = async (): Promise<string | null> => {
  configure();
  await GoogleOneTapSignIn.checkPlayServices();

  const result = await GoogleOneTapSignIn.presentExplicitSignIn();

  // Not a cancellation: the user would otherwise see nothing happen.
  if (result.type === "noSavedCredentialFound") {
    throw new NoGoogleAccountError();
  }

  return result.type === "success" ? (result.data?.user.email ?? "") : null;
};

const getDriveToken = async (): Promise<string> => {
  configure();

  const { accessToken } = await GoogleOneTapSignIn.requestScopes([
    DRIVE_APPDATA_SCOPE,
  ]);

  if (!accessToken) {
    throw new DriveError(UNAUTHORIZED_STATUS, "no token");
  }

  return accessToken;
};

// Runs a Drive call. A token Google no longer accepts is dropped and the call
// is tried once more with a new one.
export const withDriveToken = async <T>(
  call: (token: string) => Promise<T>,
): Promise<T> => {
  const token = await getDriveToken();

  try {
    return await call(token);
  } catch (error) {
    if (
      !(error instanceof DriveError) ||
      error.status !== UNAUTHORIZED_STATUS
    ) {
      throw error;
    }

    await GoogleOneTapSignIn.clearCachedAccessToken(token);

    return call(await getDriveToken());
  }
};

// Signs out only. Revoking access could make Google delete the app's hidden
// Drive folder, and the backup with it.
export const signOutOfGoogle = () => GoogleOneTapSignIn.signOut();
