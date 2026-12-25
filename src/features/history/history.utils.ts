import {
  computeBreakdown,
  getCategoryColor,
  getCategoryColorIndex,
} from "@/features/home/home.utils";
import type { IBudget } from "@/features/home/home.interface";
import type { IMonthCardRow } from "@/components/month-card/month-card.interface";
import { formatAmount, formatPercent } from "@/utils/format";
import { isRecord } from "@/utils/is-record";
import { parsePositiveNumber } from "@/utils/number-input";
import { getRemainingPercent } from "@/utils/percent";
import { MAX_HISTORY_MONTHS, MONTH_NAMES } from "./history.data";
import type {
  IHistory,
  IMonthCategory,
  IMonthSnapshot,
  IRowColors,
} from "./history.interface";

const EMPTY_HISTORY: IHistory = { lastMonth: null, months: [] };

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const getMonthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

export const formatMonthLabel = (monthKey: string) => {
  if (!MONTH_KEY_PATTERN.test(monthKey)) {
    return monthKey;
  }

  const [year, month] = monthKey.split("-");

  return `${MONTH_NAMES[Number(month) - 1]} ${year}`;
};

// Returns null when the month has nothing worth keeping: no income entered, or
// no categories to split it into.
export const createSnapshot = (
  budget: IBudget,
  month: string,
): IMonthSnapshot | null => {
  const income = parsePositiveNumber(budget.income);

  if (income <= 0 || budget.categories.length === 0) {
    return null;
  }

  const breakdown = computeBreakdown(income, budget.categories);
  const categories: IMonthCategory[] = breakdown.rows.map((row, position) => ({
    id: row.id,
    label: row.label,
    percent: row.percent,
    colorIndex: getCategoryColorIndex(row, position),
    amount: row.amount,
    isSavings: row.isSavings === true,
  }));

  const allocatedCents =
    Math.round(income * 100) - Math.round(breakdown.remainingAmount * 100);

  return {
    month,
    income,
    allocated: allocatedCents / 100,
    saved: categories.find((category) => category.isSavings)?.amount ?? null,
    categories,
  };
};

// Newest first, on a copy, so the list passed in keeps its order.
const keepRecentMonths = (months: IMonthSnapshot[]) =>
  [...months]
    .sort((a, b) => b.month.localeCompare(a.month))
    .slice(0, MAX_HISTORY_MONTHS);

// Decides what to do when the app opens. Returns the same object when nothing
// changes, so the caller can skip a write.
export const rollOver = (
  history: IHistory,
  budget: IBudget,
  now: Date,
): IHistory => {
  const currentMonth = getMonthKey(now);

  if (history.lastMonth === null) {
    // First open since history existed: nothing earlier to save.
    return { ...history, lastMonth: currentMonth };
  }

  // Same month, or the phone's clock went backwards: leave everything alone.
  if (history.lastMonth >= currentMonth) {
    return history;
  }

  // One or more months passed. The budget still holds the last month the app
  // was used in, so that is the only month worth saving.
  const snapshot = createSnapshot(budget, history.lastMonth);
  const kept = snapshot
    ? [
        snapshot,
        ...history.months.filter((entry) => entry.month !== snapshot.month),
      ]
    : history.months;

  return {
    lastMonth: currentMonth,
    months: keepRecentMonths(kept),
  };
};

export const getTotalPercent = (categories: IMonthCategory[]) =>
  Math.round(
    categories.reduce((total, category) => total + category.percent * 100, 0),
  ) / 100;

// The lines shown when a month is opened: each category, then what was left
// over or how far the plan went over 100%.
export const toMonthCardRows = (
  entry: IMonthSnapshot,
  colors: IRowColors,
): IMonthCardRow[] => {
  const rows: IMonthCardRow[] = entry.categories.map((category) => ({
    id: category.id,
    label: category.label,
    percentText: formatPercent(category.percent),
    amountText: formatAmount(category.amount),
    color: getCategoryColor(category.colorIndex, colors.palette),
    isSavings: category.isSavings,
  }));

  const remainingPercent = getRemainingPercent(
    getTotalPercent(entry.categories),
  );
  const remainingAmount =
    Math.round((entry.income - entry.allocated) * 100) / 100;

  if (remainingPercent === 0) {
    return rows;
  }

  const isOver = remainingPercent < 0;

  return [
    ...rows,
    {
      id: "remaining",
      label: isOver ? "Over by" : "Unallocated",
      percentText: formatPercent(Math.abs(remainingPercent)),
      amountText: formatAmount(Math.abs(remainingAmount)),
      color: colors.neutral,
      tone: isOver ? "warning" : "muted",
    },
  ];
};

const isMonthCategory = (value: unknown): value is IMonthCategory => {
  if (!isRecord(value)) {
    return false;
  }

  const { id, label, percent, colorIndex, amount, isSavings } = value;

  return (
    typeof id === "string" &&
    typeof label === "string" &&
    typeof percent === "number" &&
    Number.isFinite(percent) &&
    Number.isInteger(colorIndex) &&
    (colorIndex as number) >= 0 &&
    typeof amount === "number" &&
    Number.isFinite(amount) &&
    typeof isSavings === "boolean"
  );
};

const isMonthSnapshot = (value: unknown): value is IMonthSnapshot => {
  if (!isRecord(value)) {
    return false;
  }

  const { month, income, allocated, saved, categories } = value;

  return (
    typeof month === "string" &&
    MONTH_KEY_PATTERN.test(month) &&
    typeof income === "number" &&
    Number.isFinite(income) &&
    typeof allocated === "number" &&
    Number.isFinite(allocated) &&
    (saved === null || (typeof saved === "number" && Number.isFinite(saved))) &&
    Array.isArray(categories) &&
    categories.every(isMonthCategory)
  );
};

export const parseStoredHistory = (raw: string | undefined): IHistory => {
  if (!raw) {
    return EMPTY_HISTORY;
  }

  try {
    const data: unknown = JSON.parse(raw);

    if (!isRecord(data)) {
      return EMPTY_HISTORY;
    }

    const { lastMonth, months } = data;

    return {
      lastMonth:
        typeof lastMonth === "string" && MONTH_KEY_PATTERN.test(lastMonth)
          ? lastMonth
          : null,
      months: Array.isArray(months)
        ? keepRecentMonths(months.filter(isMonthSnapshot))
        : [],
    };
  } catch {
    return EMPTY_HISTORY;
  }
};
