import { deleteFile, findFiles } from "@/lib/google-drive/google-drive";
import { removeBackups } from "./backup.service";

jest.mock("@/lib/google-drive/google-auth", () => ({
  withDriveToken: (call: (token: string) => unknown) => call("token"),
}));
jest.mock("@/lib/google-drive/google-drive", () => ({
  deleteFile: jest.fn(),
  findFiles: jest.fn(),
}));

it("deletes the oldest backup first", async () => {
  jest.mocked(findFiles).mockResolvedValue(["newest", "oldest"]);

  await expect(removeBackups()).resolves.toBe(2);
  expect(jest.mocked(deleteFile).mock.calls).toEqual([
    ["token", "oldest"],
    ["token", "newest"],
  ]);
});
