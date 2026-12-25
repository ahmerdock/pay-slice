import { isRecord } from "@/utils/is-record";
import { sanitizeDecimalInput } from "@/utils/number-input";
import { FULL_BASIS_POINTS, toBasisPoints } from "@/utils/percent";
import type { IBreakdown, IBudget, ICategory } from "./home.interface";

const EMPTY_BUDGET: IBudget = { income: "", categories: [] };

// Money is computed in whole cents and percents in hundredths of a percent,
// so the totals never pick up floating point drift.
export const computeBreakdown = (
  income: number,
  categories: ICategory[],
): IBreakdown => {
  const incomeCents = Math.round(income * 100);
  let totalBasisPoints = 0;
  let allocatedCents = 0;

  const cents = categories.map((category) => {
    const basisPoints = toBasisPoints(category.percent);

    totalBasisPoints += basisPoints;

    return Math.round((incomeCents * basisPoints) / FULL_BASIS_POINTS);
  });

  // A full 100% split must add up to the income exactly. Rounding each share
  // can leave a cent over or under, so the difference goes to the savings
  // category (or the last one when there is none).
  if (totalBasisPoints === FULL_BASIS_POINTS && categories.length > 0) {
    const savingsIndex = categories.findIndex(
      (category) => category.isSavings === true,
    );
    const target = savingsIndex >= 0 ? savingsIndex : categories.length - 1;
    const others = cents.reduce(
      (total, value, index) => (index === target ? total : total + value),
      0,
    );

    cents[target] = incomeCents - others;
  }

  const rows = categories.map((category, index) => {
    allocatedCents += cents[index];

    return { ...category, amount: cents[index] / 100 };
  });

  return {
    rows,
    totalPercent: totalBasisPoints / 100,
    remainingPercent: (FULL_BASIS_POINTS - totalBasisPoints) / 100,
    remainingAmount: (incomeCents - allocatedCents) / 100,
    isOver: totalBasisPoints > FULL_BASIS_POINTS,
  };
};

const isCategory = (value: unknown): value is ICategory => {
  if (!isRecord(value)) {
    return false;
  }

  const { id, label, percent, colorIndex, isSavings } = value;

  return (
    typeof id === "string" &&
    typeof label === "string" &&
    label.length <= 40 &&
    typeof percent === "number" &&
    Number.isFinite(percent) &&
    // No upper limit: the sheet blocks going over 100%, but data saved before
    // that rule must load in full.
    percent > 0 &&
    (isSavings === undefined || typeof isSavings === "boolean") &&
    (colorIndex === undefined ||
      (Number.isInteger(colorIndex) && (colorIndex as number) >= 0))
  );
};

export const parseStoredBudget = (raw: string | undefined): IBudget => {
  if (!raw) {
    return EMPTY_BUDGET;
  }

  try {
    const data: unknown = JSON.parse(raw);

    if (!isRecord(data)) {
      return EMPTY_BUDGET;
    }

    const { income, categories } = data;

    return {
      income: typeof income === "string" ? sanitizeDecimalInput(income) : "",
      categories: Array.isArray(categories)
        ? categories.filter(isCategory)
        : [],
    };
  } catch {
    return EMPTY_BUDGET;
  }
};

export const createCategoryId = () =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const getInitialPercent = (
  editingPercent: number | undefined,
  remainingPercent: number,
) => {
  if (editingPercent !== undefined) {
    return String(editingPercent);
  }

  return remainingPercent > 0 ? String(remainingPercent) : "";
};

export const getCategoryColor = (index: number, palette: readonly string[]) =>
  palette[index % palette.length];

// A category keeps the colour it was given, so deleting another category never
// recolours it. Older saves without a colour fall back to their list position.
export const getCategoryColorIndex = (category: ICategory, position: number) =>
  category.colorIndex ?? position;

// The lowest colour number no existing category uses, so a freed colour is
// handed out again before any colour repeats.
export const getNextColorIndex = (categories: ICategory[]) => {
  const used = new Set(
    categories.map((category, position) =>
      getCategoryColorIndex(category, position),
    ),
  );
  let next = 0;

  while (used.has(next)) {
    next += 1;
  }

  return next;
};
