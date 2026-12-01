import {
  computeBreakdown,
  getCategoryColor,
  getCategoryColorIndex,
  getNextColorIndex,
  getInitialPercent,
  parseStoredBudget,
} from "./home.utils";

const category = (id: string, percent: number) => ({
  id,
  label: id,
  percent,
});

describe("computeBreakdown", () => {
  it("splits income by percent and reports what is left", () => {
    const result = computeBreakdown(5000, [
      category("savings", 14),
      category("rent", 35),
    ]);

    expect(result.rows.map((row) => row.amount)).toEqual([700, 1750]);
    expect(result.totalPercent).toBe(49);
    expect(result.remainingPercent).toBe(51);
    expect(result.remainingAmount).toBe(2550);
    expect(result.isOver).toBe(false);
  });

  it("flags totals over 100 and reports a negative remainder", () => {
    const result = computeBreakdown(1000, [
      category("a", 60),
      category("b", 50),
    ]);

    expect(result.isOver).toBe(true);
    expect(result.remainingPercent).toBe(-10);
    expect(result.remainingAmount).toBe(-100);
  });

  it("makes the rows and the remainder add up to the income", () => {
    const result = computeBreakdown(100, [
      category("a", 33.33),
      category("b", 33.33),
    ]);
    const sum =
      result.rows.reduce((total, row) => total + row.amount, 0) +
      result.remainingAmount;

    expect(Math.round(sum * 100)).toBe(10000);
  });

  it("gives the rounding leftover to savings on a full 100% split", () => {
    const result = computeBreakdown(100.01, [
      category("rent", 50),
      { ...category("savings", 50), isSavings: true },
    ]);

    expect(result.rows.map((row) => row.amount)).toEqual([50.01, 50]);
    expect(result.remainingAmount).toBe(0);
  });

  it("gives the leftover to the last category when there is no savings", () => {
    const result = computeBreakdown(100.01, [
      category("a", 50),
      category("b", 50),
    ]);

    expect(result.rows.map((row) => row.amount)).toEqual([50.01, 50]);
    expect(result.remainingAmount).toBe(0);
  });

  it("leaves the remainder alone when the split is under 100%", () => {
    const result = computeBreakdown(100.01, [category("a", 50)]);

    expect(result.remainingAmount).toBe(50);
  });

  it("handles zero income and no categories", () => {
    expect(computeBreakdown(0, [category("a", 10)]).rows[0].amount).toBe(0);

    const empty = computeBreakdown(500, []);
    expect(empty.rows).toEqual([]);
    expect(empty.remainingPercent).toBe(100);
    expect(empty.remainingAmount).toBe(500);
  });

  it("avoids floating point drift in the percent total", () => {
    const result = computeBreakdown(100, [
      category("a", 0.1),
      category("b", 0.2),
    ]);

    expect(result.totalPercent).toBe(0.3);
  });
});

describe("parseStoredBudget", () => {
  it("falls back to an empty budget for missing or broken data", () => {
    const empty = { income: "", categories: [] };

    expect(parseStoredBudget(undefined)).toEqual(empty);
    expect(parseStoredBudget("not json")).toEqual(empty);
    expect(parseStoredBudget('"text"')).toEqual(empty);
  });

  it("keeps valid data and drops invalid categories", () => {
    const stored = JSON.stringify({
      income: "5000",
      categories: [
        { id: "1", label: "Savings", percent: 14 },
        { id: "2", label: "Bad", percent: "x" },
        { label: "No id", percent: 5 },
      ],
    });

    expect(parseStoredBudget(stored)).toEqual({
      income: "5000",
      categories: [{ id: "1", label: "Savings", percent: 14 }],
    });
  });

  it("drops categories beyond the input limits", () => {
    const stored = JSON.stringify({
      income: "",
      categories: [
        { id: "1", label: "x".repeat(41), percent: 10 },
        { id: "2", label: "Zero", percent: 0 },
        { id: "3", label: "Negative", percent: -5 },
        { id: "4", label: "Edge", percent: 100 },
      ],
    });

    expect(parseStoredBudget(stored).categories).toEqual([
      { id: "4", label: "Edge", percent: 100 },
    ]);
  });

  it("keeps a single category over 100% and still counts it as over", () => {
    const categories = [{ id: "1", label: "Rent", percent: 150 }];
    const stored = JSON.stringify({ income: "1000", categories });

    const budget = parseStoredBudget(stored);

    expect(budget.categories).toEqual(categories);
    expect(computeBreakdown(1000, budget.categories)).toMatchObject({
      isOver: true,
      remainingPercent: -50,
      remainingAmount: -500,
    });
  });
});

describe("getInitialPercent", () => {
  it("uses the percent of the category being edited", () => {
    expect(getInitialPercent(25, 40)).toBe("25");
  });

  it("suggests what is left for a new category", () => {
    expect(getInitialPercent(undefined, 40)).toBe("40");
  });

  it("suggests nothing when nothing is left or the budget is over", () => {
    expect(getInitialPercent(undefined, 0)).toBe("");
    expect(getInitialPercent(undefined, -10)).toBe("");
  });
});

describe("getCategoryColor", () => {
  const palette = ["a", "b", "c"];

  it("picks by index and wraps around", () => {
    expect(getCategoryColor(0, palette)).toBe("a");
    expect(getCategoryColor(2, palette)).toBe("c");
    expect(getCategoryColor(3, palette)).toBe("a");
    expect(getCategoryColor(7, palette)).toBe("b");
  });
});

describe("category colour index", () => {
  it("keeps a stored colour and falls back to the position", () => {
    expect(
      getCategoryColorIndex({ ...category("a", 10), colorIndex: 4 }, 0),
    ).toBe(4);
    expect(getCategoryColorIndex(category("a", 10), 2)).toBe(2);
  });

  it("hands out the lowest unused colour", () => {
    expect(getNextColorIndex([])).toBe(0);
    expect(
      getNextColorIndex([
        { ...category("a", 10), colorIndex: 0 },
        { ...category("c", 10), colorIndex: 2 },
      ]),
    ).toBe(1);
  });

  it("accepts saved categories with or without a colour", () => {
    const raw = JSON.stringify({
      income: "100",
      categories: [
        { id: "a", label: "A", percent: 10, colorIndex: 3 },
        { id: "b", label: "B", percent: 10 },
        { id: "c", label: "C", percent: 10, colorIndex: -1 },
      ],
    });

    expect(parseStoredBudget(raw).categories.map((c) => c.id)).toEqual([
      "a",
      "b",
    ]);
  });
});

describe("savings flag", () => {
  it("accepts saved categories with a boolean flag or none, and drops other values", () => {
    const raw = JSON.stringify({
      income: "100",
      categories: [
        { id: "a", label: "A", percent: 10, isSavings: true },
        { id: "b", label: "B", percent: 10 },
        { id: "c", label: "C", percent: 10, isSavings: "yes" },
      ],
    });

    expect(parseStoredBudget(raw).categories.map((c) => c.id)).toEqual([
      "a",
      "b",
    ]);
  });
});
