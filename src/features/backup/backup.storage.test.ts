import { runMonthRollover } from "@/features/history/history.storage";
import { signalRestore } from "@/lib/restore-signal/use-restore-count";
import { mmkvStorage } from "@/lib/storage/storage";
import { applyBackup, createLocalBackup } from "./backup.storage";

jest.mock("@/lib/storage/storage", () => {
  const data = new Map<string, string>();

  return {
    mmkvStorage: {
      getString: (key: string) => data.get(key),
      set: jest.fn((key: string, value: string) => void data.set(key, value)),
      remove: (key: string) => data.delete(key),
      clearAll: () => data.clear(),
    },
  };
});
jest.mock("@/features/history/history.storage", () => ({
  runMonthRollover: jest.fn(),
}));
jest.mock("@/lib/restore-signal/use-restore-count", () => ({
  signalRestore: jest.fn(),
}));

const BUDGET = "pay_slice_budget";
const HISTORY = "pay_slice_history";
const backup = {
  version: 1,
  savedAt: "2026-12-01T10:00:00.000Z",
  budget: { income: "5", categories: [] },
  history: { lastMonth: "2026-11", months: [] },
};

beforeEach(() => {
  mmkvStorage.clearAll();
  jest.mocked(runMonthRollover).mockReset();
  jest.mocked(signalRestore).mockReset();
});

describe("applyBackup", () => {
  it("replaces both, rolls the month over, then signals once", () => {
    applyBackup(backup);

    expect(mmkvStorage.getString(BUDGET)).toBe(JSON.stringify(backup.budget));
    expect(mmkvStorage.getString(HISTORY)).toBe(JSON.stringify(backup.history));
    expect(runMonthRollover).toHaveBeenCalledTimes(1);
    expect(signalRestore).toHaveBeenCalledTimes(1);
  });

  it("puts the old data back when the rollover fails", () => {
    mmkvStorage.set(BUDGET, "old budget");
    mmkvStorage.set(HISTORY, "old history");
    jest.mocked(runMonthRollover).mockImplementation(() => {
      throw new Error("failed");
    });

    expect(() => applyBackup(backup)).toThrow("failed");
    expect(mmkvStorage.getString(BUDGET)).toBe("old budget");
    expect(mmkvStorage.getString(HISTORY)).toBe("old history");
    expect(signalRestore).not.toHaveBeenCalled();
  });

  it("puts the old budget back when the history write fails", () => {
    mmkvStorage.set(BUDGET, "old budget");
    jest
      .mocked(mmkvStorage.set)
      .mockImplementationOnce(() => undefined)
      .mockImplementationOnce(() => {
        throw new Error("full");
      });

    expect(() => applyBackup(backup)).toThrow("full");
    expect(mmkvStorage.getString(BUDGET)).toBe("old budget");
    expect(mmkvStorage.getString(HISTORY)).toBeUndefined();
  });
});

describe("createLocalBackup", () => {
  it("refuses to leave a category out", () => {
    mmkvStorage.set(
      BUDGET,
      JSON.stringify({
        income: "5",
        categories: [{ id: "a", label: "Rent", percent: "x" }],
      }),
    );

    expect(createLocalBackup()).toBeNull();
  });
});
