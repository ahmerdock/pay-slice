import type { ILaunch, IPromptRecord } from "./backup-prompt.interface";
import { decidePrompt, parsePromptRecord } from "./backup-prompt.utils";

const fresh: IPromptRecord = { opens: 0, timesShown: 0, stopped: false };
const launch: ILaunch = {
  hasData: () => true,
  hasBackup: false,
  isConnected: false,
  isBusy: false,
};

// The launches, counted from 1, that show the prompt.
const shownOn = (count: number, change: Partial<ILaunch> = {}) => {
  let record = fresh;
  const shown: number[] = [];

  for (let index = 1; index <= count; index += 1) {
    const decision = decidePrompt(record, { ...launch, ...change });
    record = decision.record;

    if (decision.variant) {
      shown.push(index);
    }
  }

  return shown;
};

describe("decidePrompt", () => {
  it("shows at once, then every 10 launches, three times in all", () => {
    expect(shownOn(100)).toEqual([1, 11, 21]);
  });

  it("never shows without data, or once there is a backup", () => {
    expect(shownOn(50, { hasData: () => false })).toEqual([]);
    expect(shownOn(50, { hasBackup: true })).toEqual([]);
  });

  it("does not count launches before there is data", () => {
    const { record } = decidePrompt(fresh, { ...launch, hasData: () => false });

    expect(record).toBe(fresh);
  });

  it("never shows after being stopped", () => {
    const stopped = { ...fresh, stopped: true };

    expect(decidePrompt(stopped, launch)).toEqual({
      record: stopped,
      variant: null,
    });
  });

  it("waits while something else is on screen, without losing its turn", () => {
    const busy = { ...launch, isBusy: true };
    const due: IPromptRecord = { opens: 9, timesShown: 1, stopped: false };

    expect(decidePrompt(fresh, busy).variant).toBeNull();
    expect(decidePrompt(fresh, launch).variant).toBe("first");

    const { record, variant } = decidePrompt(due, busy);
    expect(variant).toBeNull();
    expect(decidePrompt(record, launch).variant).toBe("later");
  });

  it("reads no data once the prompt is done for good", () => {
    const hasData = jest.fn(() => true);
    const done = [
      { ...fresh, stopped: true },
      { ...fresh, timesShown: 3 },
    ];

    done.forEach((record) => decidePrompt(record, { ...launch, hasData }));
    decidePrompt(fresh, { ...launch, hasBackup: true, hasData });

    expect(hasData).not.toHaveBeenCalled();
  });

  it("picks the copy for the situation", () => {
    const later: IPromptRecord = { opens: 9, timesShown: 1, stopped: false };

    expect(decidePrompt(fresh, launch).variant).toBe("first");
    expect(decidePrompt(later, launch).variant).toBe("later");
    expect(decidePrompt(fresh, { ...launch, isConnected: true }).variant).toBe(
      "connected",
    );
  });

  it("counts a prompt when it appears", () => {
    expect(decidePrompt(fresh, launch).record).toEqual({
      opens: 0,
      timesShown: 1,
      stopped: false,
    });
  });
});

describe("parsePromptRecord", () => {
  it("reads a saved record", () => {
    const record = { opens: 4, timesShown: 2, stopped: true };

    expect(parsePromptRecord(JSON.stringify(record))).toEqual(record);
  });

  it.each([
    undefined,
    "",
    "{",
    "null",
    "[]",
    '{"opens":-1,"timesShown":0,"stopped":false}',
    '{"opens":0,"timesShown":1.5,"stopped":false}',
    '{"opens":0,"timesShown":0,"stopped":"no"}',
    '{"opens":0,"timesShown":0}',
  ])("starts over from %p", (raw) => {
    expect(parsePromptRecord(raw)).toEqual(fresh);
  });
});
