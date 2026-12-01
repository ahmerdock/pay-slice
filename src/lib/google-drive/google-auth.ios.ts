import type * as GoogleAuth from "./google-auth";

// Drive backup is Android only for now, and the sign-in library is left out of
// iOS builds (see expo.autolinking in package.json).
const unavailable = async (): Promise<never> => {
  throw new Error("Drive backup is not available on iOS");
};

export const signInToGoogle: typeof GoogleAuth.signInToGoogle = unavailable;
export const withDriveToken: typeof GoogleAuth.withDriveToken = unavailable;
export const signOutOfGoogle: typeof GoogleAuth.signOutOfGoogle = unavailable;
