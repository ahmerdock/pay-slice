import { formatPercent } from "@/utils/format";

// Hundredths of a percent, so sums never pick up floating point drift.
const toBasisPoints = (percent: number) => Math.round(percent * 100);

const FULL_BASIS_POINTS = 10000;

interface ILimitInput {
  percent: number;
  otherPercent: number;
  // The saved percentage, or 0 for a new category.
  originalPercent: number;
}

// The message that blocks saving, or null when it is fine. A category that does
// not grow can always be saved, so a budget that is already over 100% can still
// be renamed, reordered or brought back down.
export const getLimitMessage = (input: ILimitInput): string | null => {
  const percent = toBasisPoints(input.percent);
  const other = toBasisPoints(input.otherPercent);
  const original = toBasisPoints(input.originalPercent);
  const available = FULL_BASIS_POINTS - other;

  if (percent <= available || percent <= original) {
    return null;
  }

  // Alone, there is no other category to lower.
  if (other === 0) {
    return "A category can't be more than 100%.";
  }

  return available > 0
    ? `Only ${formatPercent(available / 100)} is available. Lower another category first.`
    : "Nothing is left to allocate. Lower another category first.";
};
