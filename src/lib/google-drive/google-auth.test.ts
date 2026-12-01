import { GoogleOneTapSignIn } from "react-native-nitro-google-signin";
import { signInToGoogle, withDriveToken } from "./google-auth";
import { DriveError } from "./google-drive.utils";

// The iOS file is a stub, and Jest would pick it.
jest.mock("./google-auth", () => jest.requireActual("./google-auth.ts"));
jest.mock("react-native-nitro-google-signin", () => ({
  GoogleOneTapSignIn: {
    configure: jest.fn(),
    checkPlayServices: jest.fn(),
    presentExplicitSignIn: jest.fn(),
    requestScopes: jest.fn(),
    clearCachedAccessToken: jest.fn(),
  },
}));

const google = jest.mocked(GoogleOneTapSignIn);
const expired = new DriveError(401, "expired");

beforeEach(() => {
  jest.clearAllMocks();
  google.requestScopes
    .mockResolvedValueOnce({ accessToken: "old", serverAuthCode: null })
    .mockResolvedValueOnce({ accessToken: "new", serverAuthCode: null });
});

afterEach(() => google.requestScopes.mockReset());

describe("withDriveToken", () => {
  it("drops an expired token and tries once more", async () => {
    const call = jest
      .fn()
      .mockRejectedValueOnce(expired)
      .mockResolvedValueOnce("ok");

    await expect(withDriveToken(call)).resolves.toBe("ok");
    expect(google.clearCachedAccessToken).toHaveBeenCalledWith("old");
    expect(call.mock.calls).toEqual([["old"], ["new"]]);
  });

  it("gives up after the second refusal", async () => {
    const call = jest.fn().mockRejectedValue(expired);

    await expect(withDriveToken(call)).rejects.toBe(expired);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("does not retry other errors", async () => {
    const call = jest.fn().mockRejectedValue(new DriveError(0, "network"));

    await expect(withDriveToken(call)).rejects.toMatchObject({ status: 0 });
    expect(call).toHaveBeenCalledTimes(1);
  });
});

describe("signInToGoogle", () => {
  it("tells a missing account apart from a cancellation", async () => {
    google.presentExplicitSignIn.mockResolvedValueOnce({
      type: "cancelled",
      data: null,
    });
    await expect(signInToGoogle()).resolves.toBeNull();

    google.presentExplicitSignIn.mockResolvedValueOnce({
      type: "noSavedCredentialFound",
      data: null,
    });
    await expect(signInToGoogle()).rejects.toMatchObject({
      code: "NO_GOOGLE_ACCOUNT",
    });
  });
});
