import { Alert, AppState } from "react-native";
import { stopPrompt } from "@/features/backup-prompt/backup-prompt.storage";
import {
  signInToGoogle,
  signOutOfGoogle,
} from "@/lib/google-drive/google-auth";
import { showError, showInfo } from "@/utils/toast";
import {
  backUp,
  connect,
  deleteBackup,
  disconnect,
  restore,
} from "./backup.actions";
import type { IBackup } from "./backup.interface";
import { fetchBackup, removeBackups, uploadBackup } from "./backup.service";
import { applyBackup, createLocalBackup } from "./backup.storage";
import {
  getBackupState,
  setBackupState,
  startTask,
  endTask,
} from "./backup.store";

jest.mock("@/lib/google-drive/google-auth", () => ({
  signInToGoogle: jest.fn(),
  signOutOfGoogle: jest.fn(),
}));
jest.mock("@/features/backup-prompt/backup-prompt.storage", () => ({
  stopPrompt: jest.fn(),
}));
jest.mock("@/utils/haptics", () => ({ successHaptic: jest.fn() }));
jest.mock("@/utils/toast", () => ({
  showError: jest.fn(),
  showInfo: jest.fn(),
  showSuccess: jest.fn(),
}));
jest.mock("./backup.service", () => ({
  fetchBackup: jest.fn(),
  uploadBackup: jest.fn(),
  removeBackups: jest.fn(),
}));
jest.mock("./backup.storage", () => ({
  loadBackupState: () => null,
  saveBackupState: jest.fn(),
  applyBackup: jest.fn(),
  createLocalBackup: jest.fn(),
}));

const makeBackup = (savedAt: string, income = "100"): IBackup => ({
  version: 1,
  savedAt,
  budget: { income, categories: [] },
  history: { lastMonth: "2026-12", months: [] },
});

const OLD = "2026-12-01T10:00:00.000Z";
const NEW = "2026-12-02T10:00:00.000Z";
const local = makeBackup(NEW);
const remote = (savedAt: string) => ({
  fileId: "id",
  result: { status: "ok" as const, backup: makeBackup(savedAt) },
});

const fetchMock = jest.mocked(fetchBackup);
const localMock = jest.mocked(createLocalBackup);
let alertSpy: jest.SpyInstance;

// Presses the button at this position in the next dialogs.
const answer = (button: 0 | 1) =>
  alertSpy.mockImplementation((_title, _message, buttons) =>
    buttons[button].onPress(),
  );

beforeEach(() => {
  jest.resetAllMocks();
  AppState.currentState = "active";
  alertSpy = jest.spyOn(Alert, "alert");
  setBackupState({ email: "a@b.c", lastSavedAt: OLD });
  localMock.mockReturnValue(local);
  jest.mocked(signOutOfGoogle).mockResolvedValue(undefined);
});

describe("backUp", () => {
  it("replaces this phone's own backup without asking", async () => {
    fetchMock.mockResolvedValue(remote(OLD));
    await backUp();

    expect(alertSpy).not.toHaveBeenCalled();
    expect(uploadBackup).toHaveBeenCalledWith(JSON.stringify(local), "id");
    expect(getBackupState()?.lastSavedAt).toBe(NEW);
  });

  it("uploads what is stored at the end, not at the start", async () => {
    const edited = makeBackup(NEW, "999");
    localMock.mockReturnValueOnce(local).mockReturnValueOnce(edited);
    fetchMock.mockResolvedValue(null);
    await backUp();

    expect(uploadBackup).toHaveBeenCalledWith(JSON.stringify(edited), null);
  });

  it.each([
    ["unreadable data", null],
    ["nothing to save", makeBackup(NEW, "")],
  ])("uploads nothing with %s", async (_, stored) => {
    localMock.mockReturnValue(stored);
    await backUp();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(uploadBackup).not.toHaveBeenCalled();
  });

  it.each([
    ["turned unreadable", null],
    ["became empty", makeBackup(NEW, "")],
  ])("uploads nothing when the data %s meanwhile", async (_, stored) => {
    localMock.mockReturnValueOnce(local).mockReturnValueOnce(stored);
    fetchMock.mockResolvedValue(null);
    await backUp();

    expect(uploadBackup).not.toHaveBeenCalled();
  });

  it("never replaces a backup from a newer version", async () => {
    fetchMock.mockResolvedValue({ fileId: "id", result: { status: "newer" } });
    await backUp();

    expect(alertSpy).not.toHaveBeenCalled();
    expect(uploadBackup).not.toHaveBeenCalled();
  });

  it("keeps another phone's backup when the user cancels", async () => {
    fetchMock.mockResolvedValue(remote(NEW));
    answer(0);
    await backUp();

    expect(alertSpy).toHaveBeenCalledTimes(1);
    expect(uploadBackup).not.toHaveBeenCalled();
  });

  it("replaces it when the user agrees and it has not changed", async () => {
    fetchMock.mockImplementation(async () => remote(NEW));
    answer(1);
    await backUp();

    expect(uploadBackup).toHaveBeenCalledTimes(1);
  });

  it("stops when the backup changed while the question was open", async () => {
    fetchMock
      .mockResolvedValueOnce(remote(NEW))
      .mockResolvedValueOnce(remote("2026-12-03T10:00:00.000Z"));
    answer(1);
    await backUp();

    expect(uploadBackup).not.toHaveBeenCalled();
    expect(showError).toHaveBeenCalledWith(
      "The backup just changed. Please try again",
    );
  });

  it("asks only once the app is back on screen", async () => {
    let onChange: (status: string) => void = () => undefined;
    jest.spyOn(AppState, "addEventListener").mockImplementation(((
      _: string,
      listener: (status: string) => void,
    ) => {
      onChange = listener;

      return { remove: jest.fn() };
    }) as never);
    AppState.currentState = "background";
    fetchMock.mockResolvedValue(remote(NEW));
    answer(0);

    const done = backUp();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(alertSpy).not.toHaveBeenCalled();

    AppState.currentState = "active";
    onChange("active");
    await done;
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });

  it("frees the page after a failure and keeps the last backup", async () => {
    fetchMock.mockRejectedValue({ status: 0 });
    await backUp();

    expect(showError).toHaveBeenCalledWith("No connection. Please try again");
    expect(getBackupState()?.lastSavedAt).toBe(OLD);
    expect(startTask("backup")).toBe(true);
    endTask();
  });
});

describe("restore", () => {
  it("changes nothing until the user agrees", async () => {
    fetchMock.mockResolvedValue(remote(NEW));
    answer(0);
    await restore();
    expect(applyBackup).not.toHaveBeenCalled();

    answer(1);
    await restore();
    expect(applyBackup).toHaveBeenCalledWith(makeBackup(NEW));
    expect(getBackupState()?.lastSavedAt).toBe(NEW);
  });

  it.each(["invalid", "newer"] as const)(
    "refuses a backup that is %s",
    async (status) => {
      fetchMock.mockResolvedValue({ fileId: "id", result: { status } });
      await restore();

      expect(alertSpy).not.toHaveBeenCalled();
      expect(applyBackup).not.toHaveBeenCalled();
    },
  );
});

describe("deleteBackup and disconnect", () => {
  it("do nothing when cancelled", async () => {
    answer(0);
    await deleteBackup();
    await disconnect();

    expect(removeBackups).not.toHaveBeenCalled();
    expect(signOutOfGoogle).not.toHaveBeenCalled();
    expect(getBackupState()?.lastSavedAt).toBe(OLD);
  });

  it("disconnects even when signing out fails", async () => {
    jest.mocked(signOutOfGoogle).mockRejectedValue(new Error("failed"));
    answer(1);
    await disconnect();

    expect(getBackupState()).toBeNull();
    expect(showInfo).toHaveBeenCalledWith("Google Drive disconnected");
  });
});

describe("the backup prompt", () => {
  it("stops for good after a backup or a restore", async () => {
    fetchMock.mockResolvedValue(remote(OLD));
    await backUp();
    expect(stopPrompt).toHaveBeenCalledTimes(1);

    answer(1);
    await restore();
    expect(stopPrompt).toHaveBeenCalledTimes(2);
  });

  it("is not stopped by a failure, a cancel or a deletion", async () => {
    fetchMock.mockRejectedValueOnce({ status: 0 });
    await backUp();

    fetchMock.mockResolvedValue(remote(NEW));
    answer(0);
    await restore();

    answer(1);
    await deleteBackup();

    expect(stopPrompt).not.toHaveBeenCalled();
  });

  it("stops when connecting finds a backup", async () => {
    jest.mocked(signInToGoogle).mockResolvedValue("a@b.c");
    fetchMock.mockResolvedValue(remote(OLD));
    await connect();
    expect(stopPrompt).toHaveBeenCalledTimes(1);
    expect(getBackupState()?.lastSavedAt).toBeNull();

    fetchMock.mockResolvedValue(null);
    await connect();
    expect(stopPrompt).toHaveBeenCalledTimes(1);
  });
});
