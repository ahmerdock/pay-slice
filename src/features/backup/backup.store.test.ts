import { createLocalBackup } from "./backup.storage";
import {
  endTask,
  getBackupState,
  guardDamagedData,
  setBackupState,
  startTask,
} from "./backup.store";

jest.mock("./backup.storage", () => ({
  loadBackupState: () => null,
  saveBackupState: jest.fn(),
  createLocalBackup: jest.fn(),
}));

const state = { email: "a@b.c", lastSavedAt: "2026-12-01T10:00:00.000Z" };

describe("startTask", () => {
  it("runs one task at a time", () => {
    expect(startTask("backup")).toBe(true);
    expect(startTask("restore")).toBe(false);
    endTask();
    expect(startTask("restore")).toBe(true);
    endTask();
  });
});

describe("guardDamagedData", () => {
  beforeEach(() => setBackupState(state));

  it("forgets the last backup when stored data is damaged", () => {
    jest.mocked(createLocalBackup).mockReturnValue(null);
    guardDamagedData();

    expect(getBackupState()).toEqual({ ...state, lastSavedAt: null });
  });

  it("changes nothing when the data is readable", () => {
    jest.mocked(createLocalBackup).mockReturnValue({} as never);
    guardDamagedData();

    expect(getBackupState()).toEqual(state);
  });
});
