import type { IBudget } from "@/features/home/home.interface";
import type { IHistory } from "@/features/history/history.interface";
import { BACKUP_VERSION } from "./backup.data";
import type { IBackup } from "./backup.interface";
import {
  createBackupFromStored,
  getBackupPlan,
  getErrorMessage,
  isEmptyData,
  parseBackup,
  parseBackupState,
} from "./backup.utils";

const budget: IBudget = {
  income: "1500.5",
  categories: [
    { id: "a", label: "Café ₨", percent: 30, colorIndex: 0 },
    { id: "b", label: "Savings", percent: 20, isSavings: true },
  ],
};

const month = (key: string) => ({
  month: key,
  income: 1000,
  allocated: 300,
  saved: null,
  categories: [
    {
      id: "a",
      label: "Rent",
      percent: 30,
      colorIndex: 0,
      amount: 300,
      isSavings: false,
    },
  ],
});

const history: IHistory = {
  lastMonth: "2026-12",
  months: [month("2026-11"), month("2026-10")],
};

const backup: IBackup = {
  version: BACKUP_VERSION,
  savedAt: "2026-12-01T10:00:00.000Z",
  budget,
  history,
};

const parse = (change: object) =>
  parseBackup(JSON.stringify({ ...backup, ...change })).status;

describe("parseBackup", () => {
  it("returns exactly what was backed up", () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual({
      status: "ok",
      backup,
    });
  });

  it("accepts an empty budget and a history that never started", () => {
    expect(
      parse({
        budget: { income: "", categories: [] },
        history: { lastMonth: null, months: [] },
      }),
    ).toBe("ok");
  });

  it.each([
    ["not JSON", "{"],
    ["empty", ""],
    ["null", "null"],
    ["a list", "[]"],
    ["an HTML page", "<html></html>"],
  ])("rejects a file that is %s", (_, raw) => {
    expect(parseBackup(raw).status).toBe("invalid");
  });

  it("asks for a newer app when the version is higher", () => {
    expect(parse({ version: 2, budget: "new shape" })).toBe("newer");
  });

  it.each([
    ["a missing version", { version: undefined }],
    ["version 0", { version: 0 }],
    ["a text version", { version: "1" }],
    ["a bad date", { savedAt: "yesterday" }],
    ["no budget", { budget: undefined }],
    ["no history", { history: undefined }],
    [
      "categories that are not a list",
      { budget: { income: "1", categories: {} } },
    ],
    ["an income that is not text", { budget: { ...budget, income: 1500 } }],
    [
      "an income that would be cleaned",
      { budget: { ...budget, income: "1x" } },
    ],
    [
      "one damaged category among good ones",
      {
        budget: { ...budget, categories: [...budget.categories, { id: "c" }] },
      },
    ],
    [
      "duplicate category ids",
      {
        budget: {
          ...budget,
          categories: [budget.categories[0], budget.categories[0]],
        },
      },
    ],
    [
      "one damaged month among good ones",
      { history: { ...history, months: [...history.months, { month: "x" }] } },
    ],
    [
      "duplicate months",
      { history: { ...history, months: [month("2026-11"), month("2026-11")] } },
    ],
    ["a bad last month", { history: { ...history, lastMonth: "2026-13" } }],
  ])("rejects %s", (_, change) => {
    expect(parse(change)).toBe("invalid");
  });
});

describe("createBackupFromStored", () => {
  const now = new Date("2026-12-01T10:00:00Z");
  const stored = JSON.stringify;

  it("backs up exactly what is stored", () => {
    expect(
      createBackupFromStored(stored(budget), stored(history), now),
    ).toEqual(backup);
  });

  it("treats nothing stored as empty", () => {
    expect(createBackupFromStored(undefined, undefined, now)).toMatchObject({
      budget: { income: "", categories: [] },
      history: { lastMonth: null, months: [] },
    });
  });

  it("includes a single category over 100%", () => {
    const over = {
      ...budget,
      categories: [{ id: "c", label: "Rent", percent: 150 }],
    };

    expect(
      createBackupFromStored(stored(over), stored(history), now)?.budget,
    ).toEqual(over);
  });

  it("refuses data it would have to leave out", () => {
    const damaged = { id: "c", label: "Rent", percent: "x" };

    expect(
      createBackupFromStored(
        stored({ ...budget, categories: [...budget.categories, damaged] }),
        stored(history),
        now,
      ),
    ).toBeNull();
    expect(createBackupFromStored(stored(budget), "{", now)).toBeNull();
    expect(createBackupFromStored("{", stored(history), now)).toBeNull();
  });
});

describe("getBackupPlan", () => {
  it("uploads only over nothing or this phone's own backup", () => {
    expect(getBackupPlan(null, null)).toBe("upload");
    expect(getBackupPlan({ status: "ok", backup }, backup.savedAt)).toBe(
      "upload",
    );
  });

  it("asks before replacing anything else", () => {
    expect(getBackupPlan({ status: "ok", backup }, null)).toBe("ask");
    expect(getBackupPlan({ status: "ok", backup }, "2020-01-01")).toBe("ask");
    expect(getBackupPlan({ status: "invalid" }, backup.savedAt)).toBe("ask");
  });

  it("never replaces a backup from a newer version", () => {
    expect(getBackupPlan({ status: "newer" }, null)).toBe("refuse");
  });
});

describe("isEmptyData", () => {
  const none: IBudget = { income: "", categories: [] };

  it("is true only when there is nothing to lose", () => {
    expect(isEmptyData(none, { lastMonth: "2026-12", months: [] })).toBe(true);
    expect(
      isEmptyData({ ...none, income: "1" }, { lastMonth: null, months: [] }),
    ).toBe(false);
    expect(isEmptyData(none, history)).toBe(false);
  });
});

describe("parseBackupState", () => {
  it("reads a saved state", () => {
    const state = { email: "a@b.c", lastSavedAt: backup.savedAt };

    expect(parseBackupState(JSON.stringify(state))).toEqual(state);
  });

  it("is disconnected when missing or damaged", () => {
    expect(parseBackupState(undefined)).toBeNull();
    expect(parseBackupState("{")).toBeNull();
    expect(parseBackupState("{}")).toBeNull();
  });
});

describe("getErrorMessage", () => {
  it.each([
    [{ status: 0 }, "No connection. Please try again"],
    [{ status: 401 }, "Please disconnect, then connect again"],
    [
      { status: 403, message: "storageQuotaExceeded" },
      "Your Google Drive is full",
    ],
    [
      { status: 403, message: "userRateLimitExceeded" },
      "Google Drive is busy. Try again later",
    ],
    [
      { status: 403, message: "insufficientPermissions" },
      "Drive access wasn't allowed",
    ],
    [{ status: 503 }, "Google Drive is busy. Try again later"],
    [{ code: "NO_GOOGLE_ACCOUNT" }, "Add a Google account to this phone first"],
    [{ status: 429 }, "Google Drive is busy. Try again later"],
    [{ code: "SIGN_IN_REQUIRED" }, "Please disconnect, then connect again"],
    [new Error("x"), "Something went wrong. Please try again"],
    [undefined, "Something went wrong. Please try again"],
  ])("explains %p", (error, message) => {
    expect(getErrorMessage(error)).toBe(message);
  });

  it("says nothing when the user cancelled", () => {
    expect(getErrorMessage({ code: "SIGN_IN_CANCELLED" })).toBeNull();
  });
});
