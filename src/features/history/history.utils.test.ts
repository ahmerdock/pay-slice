import { MAX_HISTORY_MONTHS } from "./history.data";
import type { IHistory, IMonthSnapshot } from "./history.interface";
import {
  createSnapshot,
  formatMonthLabel,
  getMonthKey,
  getTotalPercent,
  parseStoredHistory,
  rollOver,
  toMonthCardRows,
} from "./history.utils";

const budget = {
  income: "60000",
  categories: [
    { id: "rent", label: "Rent", percent: 30, colorIndex: 0 },
    {
      id: "save",
      label: "Savings",
      percent: 20,
      colorIndex: 2,
      isSavings: true,
    },
  ],
};

const snapshot = (month: string): IMonthSnapshot => ({
  month,
  income: 100,
  allocated: 50,
  saved: null,
  categories: [],
});

const history = (
  lastMonth: string | null,
  months: IMonthSnapshot[] = [],
): IHistory => ({
  lastMonth,
  months,
});

describe("month keys", () => {
  it("uses the local year and month", () => {
    expect(getMonthKey(new Date(2026, 0, 31))).toBe("2026-01");
    expect(getMonthKey(new Date(2026, 10, 1))).toBe("2026-11");
  });

  it("formats a key as a month name and year", () => {
    expect(formatMonthLabel("2026-10")).toBe("October 2026");
    expect(formatMonthLabel("2026-01")).toBe("January 2026");
  });

  it("returns an invalid key unchanged", () => {
    expect(formatMonthLabel("nonsense")).toBe("nonsense");
    expect(formatMonthLabel("2026-13")).toBe("2026-13");
  });
});

describe("createSnapshot", () => {
  it("copies the categories with their amounts and the saved amount", () => {
    const result = createSnapshot(budget, "2026-10");

    expect(result).toEqual({
      month: "2026-10",
      income: 60000,
      allocated: 30000,
      saved: 12000,
      categories: [
        {
          id: "rent",
          label: "Rent",
          percent: 30,
          colorIndex: 0,
          amount: 18000,
          isSavings: false,
        },
        {
          id: "save",
          label: "Savings",
          percent: 20,
          colorIndex: 2,
          amount: 12000,
          isSavings: true,
        },
      ],
    });
  });

  it("has no saved amount when no category is marked as savings", () => {
    const result = createSnapshot(
      { ...budget, categories: [budget.categories[0]] },
      "2026-10",
    );

    expect(result?.saved).toBeNull();
  });

  it("falls back to the list position for a category without a colour", () => {
    const result = createSnapshot(
      { income: "100", categories: [{ id: "a", label: "A", percent: 10 }] },
      "2026-10",
    );

    expect(result?.categories[0].colorIndex).toBe(0);
  });

  it("skips a month with no income or no categories", () => {
    expect(createSnapshot({ ...budget, income: "" }, "2026-10")).toBeNull();
    expect(createSnapshot({ ...budget, income: "0" }, "2026-10")).toBeNull();
    expect(
      createSnapshot({ income: "100", categories: [] }, "2026-10"),
    ).toBeNull();
  });

  it("reports an over-100% month as allocated above income", () => {
    const result = createSnapshot(
      {
        income: "100",
        categories: [
          { id: "a", label: "A", percent: 70 },
          { id: "b", label: "B", percent: 50 },
        ],
      },
      "2026-10",
    );

    expect(result?.allocated).toBe(120);
  });
});

describe("rollOver", () => {
  const november = new Date(2026, 10, 12);

  it("records the first open without saving anything", () => {
    const result = rollOver(history(null), budget, november);

    expect(result).toEqual({ lastMonth: "2026-11", months: [] });
  });

  it("changes nothing within the same month", () => {
    const current = history("2026-11");

    expect(rollOver(current, budget, november)).toBe(current);
  });

  it("saves the previous month when a new month starts", () => {
    const result = rollOver(history("2026-10"), budget, november);

    expect(result.lastMonth).toBe("2026-11");
    expect(result.months.map((entry) => entry.month)).toEqual(["2026-10"]);
  });

  it("saves only the last active month after skipped months", () => {
    const result = rollOver(history("2026-07"), budget, november);

    expect(result.months.map((entry) => entry.month)).toEqual(["2026-07"]);
    expect(result.lastMonth).toBe("2026-11");
  });

  it("moves on without saving when the month had no income", () => {
    const result = rollOver(
      history("2026-10"),
      { ...budget, income: "" },
      november,
    );

    expect(result.months).toEqual([]);
    expect(result.lastMonth).toBe("2026-11");
  });

  it("ignores a clock that moved backwards", () => {
    const current = history("2027-01");

    expect(rollOver(current, budget, november)).toBe(current);
  });

  it("keeps history newest first and replaces a repeated month", () => {
    const result = rollOver(
      history("2026-10", [snapshot("2026-10"), snapshot("2026-09")]),
      budget,
      november,
    );

    expect(result.months.map((entry) => entry.month)).toEqual([
      "2026-10",
      "2026-09",
    ]);
    expect(result.months[0].income).toBe(60000);
  });

  it("keeps only the most recent months", () => {
    const months = Array.from({ length: MAX_HISTORY_MONTHS }, (_, index) =>
      snapshot(
        `${2020 + Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, "0")}`,
      ),
    );
    const result = rollOver(history("2026-10", months), budget, november);

    expect(result.months).toHaveLength(MAX_HISTORY_MONTHS);
    expect(result.months[0].month).toBe("2026-10");
    expect(result.months.some((entry) => entry.month === "2020-01")).toBe(
      false,
    );
  });
});

describe("getTotalPercent", () => {
  it("adds percentages without floating point drift", () => {
    const categories = [0.1, 0.2].map((percent, index) => ({
      id: String(index),
      label: "x",
      percent,
      colorIndex: index,
      amount: 0,
      isSavings: false,
    }));

    expect(getTotalPercent(categories)).toBe(0.3);
  });
});

describe("parseStoredHistory", () => {
  it("falls back to empty history for missing or broken data", () => {
    const empty = { lastMonth: null, months: [] };

    expect(parseStoredHistory(undefined)).toEqual(empty);
    expect(parseStoredHistory("not json")).toEqual(empty);
    expect(parseStoredHistory("42")).toEqual(empty);
  });

  it("keeps valid months, drops broken ones and sorts newest first", () => {
    const raw = JSON.stringify({
      lastMonth: "2026-11",
      months: [snapshot("2026-08"), { month: "bad" }, snapshot("2026-10")],
    });
    const result = parseStoredHistory(raw);

    expect(result.lastMonth).toBe("2026-11");
    expect(result.months.map((entry) => entry.month)).toEqual([
      "2026-10",
      "2026-08",
    ]);
  });

  it("ignores an invalid last month", () => {
    expect(
      parseStoredHistory(JSON.stringify({ lastMonth: "soon", months: [] }))
        .lastMonth,
    ).toBeNull();
  });
});

describe("toMonthCardRows", () => {
  const colors = { palette: ["#a", "#b", "#c"], neutral: "#n" };

  it("lists each category, then what was left unallocated", () => {
    const entry = createSnapshot(budget, "2026-10") as IMonthSnapshot;
    const rows = toMonthCardRows(entry, colors);

    expect(rows.map((row) => row.label)).toEqual([
      "Rent",
      "Savings",
      "Unallocated",
    ]);
    expect(rows[1]).toMatchObject({
      isSavings: true,
      color: "#c",
      amountText: "12,000",
    });
    expect(rows[2]).toMatchObject({
      tone: "muted",
      percentText: "50%",
      amountText: "30,000",
      color: "#n",
    });
  });

  it("adds no extra line when the plan adds up to exactly 100%", () => {
    const entry = createSnapshot(
      { income: "100", categories: [{ id: "a", label: "A", percent: 100 }] },
      "2026-10",
    ) as IMonthSnapshot;

    expect(toMonthCardRows(entry, colors)).toHaveLength(1);
  });

  it("flags a plan over 100% as a warning line", () => {
    const entry = createSnapshot(
      {
        income: "100",
        categories: [
          { id: "a", label: "A", percent: 70 },
          { id: "b", label: "B", percent: 50 },
        ],
      },
      "2026-10",
    ) as IMonthSnapshot;
    const last = toMonthCardRows(entry, colors).at(-1);

    expect(last).toMatchObject({
      label: "Over by",
      tone: "warning",
      percentText: "20%",
      amountText: "20",
    });
  });
});
