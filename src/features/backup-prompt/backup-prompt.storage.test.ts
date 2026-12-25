import { mmkvStorage } from "@/lib/storage/storage";
import {
  loadPromptRecord,
  savePromptRecord,
  stopPrompt,
} from "./backup-prompt.storage";
import { decidePrompt } from "./backup-prompt.utils";

jest.mock("@/lib/storage/storage", () => {
  const data = new Map<string, string>();

  return {
    mmkvStorage: {
      getString: (key: string) => data.get(key),
      set: (key: string, value: string) => void data.set(key, value),
      clearAll: () => data.clear(),
    },
  };
});

beforeEach(() => mmkvStorage.clearAll());

it("stops for good, keeping the counters", () => {
  savePromptRecord({ opens: 9, timesShown: 1, stopped: false });
  stopPrompt();

  const record = loadPromptRecord();
  expect(record).toEqual({ opens: 9, timesShown: 1, stopped: true });
  expect(
    decidePrompt(record, {
      hasData: () => true,
      hasBackup: false,
      isConnected: false,
      isBusy: false,
    }).variant,
  ).toBeNull();
});

it("stops before anything was ever saved", () => {
  stopPrompt();

  expect(loadPromptRecord().stopped).toBe(true);
});
