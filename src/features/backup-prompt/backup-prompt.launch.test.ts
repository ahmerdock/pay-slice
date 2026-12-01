import type { IPromptDecision, IPromptRecord } from "./backup-prompt.interface";

const mockSave = jest.fn();
let mockRecord: IPromptRecord;
let mockState: { email: string; lastSavedAt: string | null } | null;
let mockIncome: string;

jest.mock("@/features/backup/backup.storage", () => ({
  createLocalBackup: () => ({
    budget: { income: mockIncome, categories: [] },
    history: { lastMonth: null, months: [] },
  }),
}));
jest.mock("@/features/backup/backup.store", () => ({
  getBackupState: () => mockState,
}));
jest.mock("./backup-prompt.storage", () => ({
  loadPromptRecord: () => mockRecord,
  savePromptRecord: (record: IPromptRecord) => mockSave(record),
}));

// Each test is a fresh launch, so the modules load again.
const launch = (isBusy = () => false) => {
  jest.resetModules();

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { AppState } = require("react-native");
  const listeners = new Set<(status: string) => void>();

  AppState.currentState = "active";
  jest
    .spyOn(AppState, "addEventListener")
    .mockImplementation((...args: unknown[]) => {
      const listener = args[1] as (status: string) => void;
      listeners.add(listener);

      return { remove: () => listeners.delete(listener) };
    });

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { watchLaunch } = require("./backup-prompt.launch");
  const onShow = jest.fn<void, [IPromptDecision]>();
  const focus = (): (() => void) => watchLaunch(isBusy, onShow);

  return {
    onShow,
    focus,
    blur: focus(),
    setStatus: (status: string) => {
      AppState.currentState = status;
      [...listeners].forEach((listener) => listener(status));
    },
    listeners,
  };
};

beforeEach(() => {
  jest.useFakeTimers();
  mockSave.mockReset();
  mockRecord = { opens: 0, timesShown: 0, stopped: false };
  mockState = null;
  mockIncome = "100";
});

afterEach(() => jest.useRealTimers());

it("shows after a second, and counts it", () => {
  const { onShow } = launch();

  jest.advanceTimersByTime(999);
  expect(onShow).not.toHaveBeenCalled();

  jest.advanceTimersByTime(1);
  expect(onShow.mock.calls[0][0].variant).toBe("first");
  expect(mockSave).toHaveBeenCalledWith({
    opens: 0,
    timesShown: 1,
    stopped: false,
  });
});

it("runs once per launch", () => {
  const { onShow, focus, blur } = launch();

  jest.advanceTimersByTime(1000);
  blur();
  focus();
  jest.advanceTimersByTime(5000);

  expect(onShow).toHaveBeenCalledTimes(1);
  expect(mockSave).toHaveBeenCalledTimes(1);
});

it("never shows later when the app is left within the second", () => {
  mockRecord = { opens: 9, timesShown: 1, stopped: false };
  const { onShow, setStatus, focus, listeners } = launch();

  setStatus("background");
  setStatus("active");
  focus();
  jest.advanceTimersByTime(5000);

  expect(onShow).not.toHaveBeenCalled();
  expect(listeners.size).toBe(0);
  // The launch counted, and the prompt is still due.
  expect(mockSave.mock.calls).toEqual([
    [{ opens: 10, timesShown: 1, stopped: false }],
  ]);
});

it("never shows later when the app is left before it finished starting", () => {
  mockRecord = { opens: 9, timesShown: 1, stopped: false };
  const { onShow } = launch();

  // The timer is frozen, and no event is sent.
  jest.setSystemTime(Date.now() + 6000);
  jest.advanceTimersByTime(1000);

  expect(onShow).not.toHaveBeenCalled();
  expect(mockSave.mock.calls[0][0]).toEqual({ ...mockRecord, opens: 10 });
});

it("never shows later when the tab is left within the second", () => {
  const { onShow, blur, focus } = launch();

  blur();
  focus();
  jest.advanceTimersByTime(5000);

  expect(onShow).not.toHaveBeenCalled();
  expect(mockSave).not.toHaveBeenCalled();
});

it("asks whether it would cover something when it is about to show", () => {
  const isBusy = jest.fn(() => true);
  const { onShow } = launch(isBusy);

  expect(isBusy).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1000);

  expect(isBusy).toHaveBeenCalledTimes(1);
  expect(onShow).not.toHaveBeenCalled();
});

it("says something else when connected but not backed up", () => {
  mockState = { email: "a@b.c", lastSavedAt: null };
  const { onShow } = launch();
  jest.advanceTimersByTime(1000);

  expect(onShow.mock.calls[0][0].variant).toBe("connected");
});

it.each([
  ["there is a backup", () => (mockState = { email: "a", lastSavedAt: "x" })],
  ["there is nothing to back up", () => (mockIncome = "")],
])("does not show when %s", (_, arrange) => {
  arrange();
  const { onShow } = launch();
  jest.advanceTimersByTime(1000);

  expect(onShow).not.toHaveBeenCalled();
});
