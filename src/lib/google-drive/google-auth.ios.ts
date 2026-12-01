// Drive backup is Android only for now, and the sign-in library is left out of
// iOS builds (see expo.autolinking in package.json).
const unavailable = async (): Promise<never> => {
  throw new Error("Drive backup is not available on iOS");
};

export const signInToGoogle = unavailable;
export const withDriveToken = unavailable;
export const signOutOfGoogle = unavailable;
